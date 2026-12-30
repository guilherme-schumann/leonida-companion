// Polite HTTP fetcher shared by every collector.
// - reads the WHOLE robots.txt of a host and enforces it (wildcards included)
// - one request at a time per host, with a fixed delay
// - caches to .cache/ so re-runs do not hit the site again
// - stops on 401/403/429: a refusal is an answer, not an obstacle
import { mkdir, readFile, writeFile, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';

export const USER_AGENT = 'fan-map-research/0.1 (non-commercial fan project)';
// Groups we obey. Being generic does not exempt us from rules aimed at AI crawlers.
const AGENTS = ['*', 'claudebot', 'claude-user', 'fan-map-research'];
const CACHE = path.resolve(import.meta.dirname, '../.cache/http');
const DELAY_MS = 2500;
const MAX_AGE_MS = 7 * 864e5;

const robots = new Map();
const lastHit = new Map();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function parseRobots(text) {
  const groups = [];
  let current = null;
  let readingAgents = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, '').trim();
    const m = /^([a-z-]+)\s*:\s*(.*)$/i.exec(line);
    if (!m) continue;
    const key = m[1].toLowerCase();
    if (key === 'user-agent') {
      if (!readingAgents) groups.push((current = { agents: [], rules: [] }));
      current.agents.push(m[2].toLowerCase());
      readingAgents = true;
    } else {
      readingAgents = false;
      if (current && (key === 'allow' || key === 'disallow') && m[2]) {
        current.rules.push({ allow: key === 'allow', pattern: m[2] });
      }
    }
  }
  return groups;
}

const toRegex = (p) =>
  new RegExp('^' + p.replace(/[.+?^{}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\$(?!$)/g, '\\$'));

export function isAllowed(groups, pathAndQuery, agents = AGENTS) {
  return agents.every((agent) => {
    const rules = groups.filter((g) => g.agents.includes(agent)).flatMap((g) => g.rules);
    let best = null;
    for (const r of rules) {
      if (!toRegex(r.pattern).test(pathAndQuery)) continue;
      if (!best || r.pattern.length > best.pattern.length || (r.pattern.length === best.pattern.length && r.allow)) best = r;
    }
    return !best || best.allow;
  });
}

async function robotsFor(origin) {
  if (!robots.has(origin)) {
    const res = await fetch(origin + '/robots.txt', { headers: { 'user-agent': USER_AGENT } });
    if (!res.ok && res.status !== 404) throw new Error(`robots.txt of ${origin} answered ${res.status}: treating the site as closed`);
    robots.set(origin, res.ok ? parseRobots(await res.text()) : []);
  }
  return robots.get(origin);
}

export async function get(url) {
  const u = new URL(url);
  if (!isAllowed(await robotsFor(u.origin), u.pathname + u.search)) throw new Error(`Blocked by robots.txt: ${url}`);
  const file = path.join(CACHE, u.hostname, createHash('sha1').update(url).digest('hex') + '.txt');
  try {
    if (Date.now() - (await stat(file)).mtimeMs < MAX_AGE_MS) return await readFile(file, 'utf8');
  } catch {}
  const wait = (lastHit.get(u.origin) ?? 0) + DELAY_MS - Date.now();
  if (wait > 0) await sleep(wait);
  lastHit.set(u.origin, Date.now());
  const res = await fetch(url, { headers: { 'user-agent': USER_AGENT }, signal: AbortSignal.timeout(30000) });
  if ([401, 403, 429].includes(res.status)) throw Object.assign(new Error(`${res.status} at ${url}: stopping`), { fatal: true });
  if (!res.ok) throw new Error(`${res.status} at ${url}`);
  const body = await res.text();
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, body);
  return body;
}
