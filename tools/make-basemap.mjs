// Builds data/basemap.json: coast, water, parks, built-up ground, roads and railways as compact vectors.
// Source: Open GTA 6 Map (CC BY 4.0), pinned to a commit. Changed here: simplified, quantised and restyled.
import { writeFile } from 'node:fs/promises';
import { get } from './fetcher.mjs';

const COMMIT = '79416f554b6412a4438cdbde24302a6b7cd28945';
const load = async (f) => JSON.parse(await get(`https://raw.githubusercontent.com/fbritoferreira/gta6/${COMMIT}/public/data/${f}.json`));
const STEP = 2; // metres per stored unit
const metres = ([x, y]) => [x * 32 - 16384, y * 32 - 16384]; // y grows south, like a screen

/** Douglas-Peucker, iterative so that long coasts do not overflow the stack. */
function simplify(p, tol) {
  if (p.length < 3) return p;
  const keep = new Uint8Array(p.length); keep[0] = keep[p.length - 1] = 1;
  const stack = [[0, p.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop(), [ax, ay] = p[a], dx = p[b][0] - ax, dy = p[b][1] - ay, len = dx * dx + dy * dy;
    let far = 0, at = 0;
    for (let i = a + 1; i < b; i++) {
      const k = len ? Math.max(0, Math.min(1, ((p[i][0] - ax) * dx + (p[i][1] - ay) * dy) / len)) : 0;
      const d = Math.hypot(p[i][0] - ax - k * dx, p[i][1] - ay - k * dy);
      if (d > far) { far = d; at = i; }
    }
    if (far > tol) { keep[at] = 1; stack.push([a, at], [at, b]); }
  }
  return p.filter((_, i) => keep[i]);
}
/** [x0, y0, dx, dy, dx, dy, ...] in STEP metres. */
function pack(line, tol) {
  const out = []; let px = 0, py = 0;
  for (const [x, y] of simplify(line.map(metres), tol)) {
    const qx = Math.round(x / STEP), qy = Math.round(y / STEP);
    if (out.length && qx === px && qy === py) continue;
    out.push(qx - px, qy - py); px = qx; py = qy;
  }
  return out;
}
const poly = (rings, tol) => rings.map((r) => pack(r, tol)).filter((r) => r.length >= 6);
const [land, surface, roads, rails, routes] = await Promise.all(['land', 'surface', 'roads', 'rails', 'routes'].map(load));
const areas = (layer, tol) => surface.features.filter((f) => f.properties.layer === layer).map((f) => poly(f.geometry.coordinates, tol)).filter((p) => p.length);
const lines = (kind, tol) => roads.features.filter((f) => f.properties.kind === kind).map((f) => pack(f.geometry.coordinates, tol)).filter((l) => l.length >= 4);
const out = {
  note: 'Coast, surface, roads and railways from Open GTA 6 Map (fbritoferreira), CC BY 4.0. Simplified, quantised and restyled.',
  commit: COMMIT, step: STEP,
  land: land.map((p) => poly(p, 3)).filter((p) => p.length),
  shallow: areas('shallow', 8), park: areas('park', 5), urban: areas('urban', 6), sand: areas('sand', 4), paved: areas('paved', 3), building: areas('building', 2),
  street: lines('street', 3), minor: lines('minor', 4), main: lines('main', 3), highway: lines('highway', 3),
  rail: rails.features.map((f) => pack(f.geometry.coordinates, 4)).filter((l) => l.length >= 4),
  routes: routes.map((r) => ({ ref: r.ref, x: Math.round(r.x * 32 - 16384), y: Math.round(r.y * 32 - 16384) })),
};
const text = JSON.stringify(out);
await writeFile(new URL('../data/basemap.json', import.meta.url), text);
console.log(`basemap.json ${(text.length / 1024).toFixed(0)} KB`, Object.fromEntries(Object.entries(out).filter(([, v]) => Array.isArray(v)).map(([k, v]) => [k, v.length])));
