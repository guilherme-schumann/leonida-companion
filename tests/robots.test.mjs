import test from 'node:test';
import assert from 'node:assert/strict';
import { isAllowed, parseRobots } from '../tools/fetcher.mjs';

const g = parseRobots(`User-agent: *\nDisallow: /*api.php\nDisallow: /private\nAllow: /private/open\n\nUser-agent: GPTBot\nUser-agent: ClaudeBot\nDisallow: /blog\n`);
test('wildcards block the API', () => assert.equal(isAllowed(g, '/api.php?action=query'), false));
test('the longest rule wins', () => { assert.equal(isAllowed(g, '/private/x'), false); assert.equal(isAllowed(g, '/private/open/1'), true); });
test('rules for AI crawlers apply to us', () => assert.equal(isAllowed(g, '/blog/post'), false));
test('everything else is allowed', () => assert.equal(isAllowed(g, '/wiki/Page'), true));
test('a site closed to AI crawlers is closed', () => assert.equal(isAllowed(parseRobots('User-agent: *\nAllow: /\n\nUser-agent: ClaudeBot\nDisallow: /'), '/'), false));
test('$ anchors the end', () => { const r = parseRobots('User-agent: *\nDisallow: /a$'); assert.equal(isAllowed(r, '/a'), false); assert.equal(isAllowed(r, '/ab'), true); });
