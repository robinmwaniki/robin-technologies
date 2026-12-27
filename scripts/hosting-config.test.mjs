import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
const allHeaders = config.headers.flatMap((rule) => rule.headers.map((header) => ({ source: rule.source, ...header })));

function headerFor(name, source) {
  return allHeaders.find((header) => header.key.toLowerCase() === name.toLowerCase() && header.source === source)?.value;
}

test('fingerprinted assets receive immutable one-year caching', () => {
  assert.equal(headerFor('Cache-Control', '/assets/(.*)'), 'public, max-age=31536000, immutable');
});

test('all routes receive baseline browser security headers', () => {
  assert.equal(headerFor('X-Content-Type-Options', '/(.*)'), 'nosniff');
  assert.equal(headerFor('Referrer-Policy', '/(.*)'), 'strict-origin-when-cross-origin');
  assert.equal(headerFor('X-Frame-Options', '/(.*)'), 'DENY');
});

test('single-page application routes fall back to the entry document', () => {
  assert.deepEqual(config.rewrites, [{ source: '/(.*)', destination: '/index.html' }]);
});
