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
  assert.equal(headerFor('Permissions-Policy', '/(.*)'), 'camera=(), microphone=(), geolocation=()');
  assert.equal(headerFor('X-Permitted-Cross-Domain-Policies', '/(.*)'), 'none');
  assert.equal(headerFor('Cross-Origin-Opener-Policy', '/(.*)'), 'same-origin');
});

test('Vercel does not rewrite unknown paths to the SPA entry document', () => {
  assert.deepEqual(config.rewrites ?? [], []);
});

test('the branded static 404 document is included in the production output', async () => {
  const source404 = await readFile(new URL('../public/404.html', import.meta.url), 'utf8');
  const built404 = await readFile(new URL('../dist/404.html', import.meta.url), 'utf8');

  for (const html of [source404, built404]) {
    assert.match(html, /<html lang="en">/);
    assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
    assert.match(html, /<h1\b[^>]*>This page doesn’t exist\.<\/h1>/);
    assert.match(html, /href="mailto:robintechnologies254@gmail\.com\?subject=Website%20enquiry"/);
    assert.match(html, /href="https:\/\/wa\.me\/254110628542"/);
    assert.match(html, /href="\/">Back to homepage/);
    assert.match(html, /robin-technologies-logo\.webp/);
  }
});
