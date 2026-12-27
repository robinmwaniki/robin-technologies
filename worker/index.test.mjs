import { afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import worker from './index.ts';

const origin = 'https://site.example';
const env = {
  ALLOWED_ORIGIN: origin,
  RESEND_API_KEY: 'test-key',
  CONTACT_TO_EMAIL: 'owner@example.com',
  CONTACT_FROM_EMAIL: 'website@example.com',
  CONTACT_RATE_LIMITER: { limit: async () => ({ success: true }) },
};
const validPayload = {
  name: 'Robin Mwaniki',
  email: 'visitor@example.com',
  subject: 'Software engineering',
  message: 'I would like to discuss a website project.',
  website: '',
};

const originalFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = originalFetch;
});

function request(payload = validPayload, options = {}) {
  const headers = new Headers({
    Origin: origin,
    'Content-Type': 'application/json',
    'CF-Connecting-IP': '203.0.113.10',
    ...options.headers,
  });
  return new Request('https://worker.example/api/contact', {
    method: options.method ?? 'POST',
    headers,
    ...(options.method === 'GET' ? {} : { body: options.rawBody ?? JSON.stringify(payload) }),
  });
}

describe('contact Worker request validation', () => {
  it('rejects requests from an unapproved origin', async () => {
    const response = await worker.fetch(request(validPayload, { headers: { Origin: 'https://attacker.example' } }), env);
    assert.equal(response.status, 403);
  });

  it('rejects unsupported content types before parsing the body', async () => {
    const response = await worker.fetch(request(validPayload, { headers: { 'Content-Type': 'text/plain' } }), env);
    assert.equal(response.status, 415);
  });

  it('answers approved CORS preflight requests without contacting the email provider', async () => {
    let providerCalls = 0;
    globalThis.fetch = async () => {
      providerCalls += 1;
      return new Response('{}', { status: 200 });
    };
    const response = await worker.fetch(request(undefined, { method: 'OPTIONS' }), env);
    assert.equal(response.status, 204);
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), origin);
    assert.equal(response.headers.get('Access-Control-Allow-Methods'), 'POST, OPTIONS');
    assert.equal(providerCalls, 0);
  });

  it('rejects unapproved CORS preflight requests', async () => {
    const response = await worker.fetch(request(undefined, { method: 'OPTIONS', headers: { Origin: 'https://attacker.example' } }), env);
    assert.equal(response.status, 403);
  });

  it('rejects unsupported methods', async () => {
    const response = await worker.fetch(request(undefined, { method: 'GET' }), env);
    assert.equal(response.status, 405);
  });

  it('rejects media types that merely contain application/json as a substring', async () => {
    const invalidTypes = ['application/jsonp', 'text/application/json'];
    for (const contentType of invalidTypes) {
      const response = await worker.fetch(request(validPayload, { headers: { 'Content-Type': contentType } }), env);
      assert.equal(response.status, 415, contentType);
    }
  });

  it('accepts application/json with a charset parameter', async () => {
    let providerCalls = 0;
    globalThis.fetch = async () => {
      providerCalls += 1;
      return new Response('{}', { status: 200 });
    };
    const response = await worker.fetch(request(validPayload, { headers: { 'Content-Type': 'Application/JSON; charset=utf-8' } }), env);
    assert.equal(response.status, 200);
    assert.equal(providerCalls, 2);
  });

  it('rejects valid JSON values that are not contact objects', async () => {
    for (const rawBody of ['null', '[]', '"hello"', '42', 'true']) {
      const response = await worker.fetch(request(undefined, { rawBody }), env);
      assert.equal(response.status, 400, rawBody);
      assert.deepEqual(await response.json(), { error: 'A JSON object is required.' });
    }
  });

  it('rejects malformed JSON', async () => {
    const response = await worker.fetch(request(undefined, { rawBody: '{invalid' }), env);
    assert.equal(response.status, 400);
  });

  it('rejects oversized request bodies before parsing', async () => {
    const response = await worker.fetch(request(undefined, { rawBody: 'x'.repeat(12_001) }), env);
    assert.equal(response.status, 413);
  });

  it('bounds streamed request bodies even when Content-Length is absent', async () => {
    const oversizedChunk = new TextEncoder().encode('x'.repeat(12_001));
    const streamedRequest = new Request('https://worker.example/api/contact', {
      method: 'POST',
      headers: { Origin: origin, 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.10' },
      body: new ReadableStream({
        start(controller) {
          controller.enqueue(oversizedChunk);
          controller.close();
        },
      }),
      duplex: 'half',
    });
    const response = await worker.fetch(streamedRequest, env);
    assert.equal(response.status, 413);
  });

  it('returns 429 and skips email delivery when the rate limit is exceeded', async () => {
    let providerCalls = 0;
    globalThis.fetch = async () => {
      providerCalls += 1;
      return new Response('{}', { status: 200 });
    };
    const limitedEnv = { ...env, CONTACT_RATE_LIMITER: { limit: async () => ({ success: false }) } };
    const response = await worker.fetch(request(), limitedEnv);
    assert.equal(response.status, 429);
    assert.deepEqual(await response.json(), { code: 'rate_limited', error: 'Too many enquiries from this network. Please wait a minute and try again.' });
    assert.equal(providerCalls, 0);
  });

  it('fails closed when the rate-limit service is unavailable', async () => {
    let providerCalls = 0;
    globalThis.fetch = async () => {
      providerCalls += 1;
      return new Response('{}', { status: 200 });
    };
    const unavailableEnv = { ...env, CONTACT_RATE_LIMITER: { limit: async () => { throw new Error('rate limiter unavailable'); } } };
    const response = await worker.fetch(request(), unavailableEnv);
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { code: 'service_unavailable', error: 'The enquiry service is temporarily unavailable. Please try again later.' });
    assert.equal(providerCalls, 0);
  });

  it('fails closed when the rate-limit binding is missing', async () => {
    let providerCalls = 0;
    globalThis.fetch = async () => {
      providerCalls += 1;
      return new Response('{}', { status: 200 });
    };
    const response = await worker.fetch(request(), { ...env, CONTACT_RATE_LIMITER: undefined });
    assert.equal(response.status, 503);
    assert.equal(providerCalls, 0);
  });

  it('fails closed when the trusted client IP header is missing', async () => {
    let providerCalls = 0;
    globalThis.fetch = async () => {
      providerCalls += 1;
      return new Response('{}', { status: 200 });
    };
    const response = await worker.fetch(request(validPayload, { headers: { 'CF-Connecting-IP': '' } }), env);
    assert.equal(response.status, 503);
    assert.equal(providerCalls, 0);
  });

  it('rejects invalid field lengths without contacting the email provider', async () => {
    let providerCalls = 0;
    globalThis.fetch = async () => {
      providerCalls += 1;
      return new Response('{}', { status: 200 });
    };
    const response = await worker.fetch(request({ ...validPayload, message: 'short' }), env);
    assert.equal(response.status, 400);
    assert.equal(providerCalls, 0);
  });

  it('rejects subjects that are not offered by the contact form', async () => {
    let providerCalls = 0;
    globalThis.fetch = async () => {
      providerCalls += 1;
      return new Response('{}', { status: 200 });
    };
    const response = await worker.fetch(request({ ...validPayload, subject: 'Arbitrary subject with extra text' }), env);
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { error: 'Choose a valid enquiry subject.' });
    assert.equal(providerCalls, 0);
  });

  it('silently accepts honeypot submissions without sending email', async () => {
    let providerCalls = 0;
    globalThis.fetch = async () => {
      providerCalls += 1;
      return new Response('{}', { status: 200 });
    };
    const response = await worker.fetch(request({ ...validPayload, website: 'spam' }), env);
    assert.equal(response.status, 200);
    assert.equal(providerCalls, 0);
  });

  it('reports unconfigured email delivery without attempting a provider request', async () => {
    let providerCalls = 0;
    globalThis.fetch = async () => {
      providerCalls += 1;
      return new Response('{}', { status: 200 });
    };
    const unconfiguredEnv = { ...env, RESEND_API_KEY: undefined, CONTACT_TO_EMAIL: undefined, CONTACT_FROM_EMAIL: undefined };
    const response = await worker.fetch(request(), unconfiguredEnv);
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { code: 'email_not_configured', error: 'Email delivery is not configured yet.' });
    assert.equal(providerCalls, 0);
  });
});

describe('contact Worker email delivery', () => {
  it('does not acknowledge delivery when the owner email is rejected', async () => {
    let providerCalls = 0;
    globalThis.fetch = async () => {
      providerCalls += 1;
      return new Response('provider error', { status: 422 });
    };
    const response = await worker.fetch(request(), env);
    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), { code: 'email_delivery_failed', error: 'The email provider could not accept your enquiry. Please try again later.' });
    assert.equal(providerCalls, 1);
  });

  it('fails safely when the owner notification request throws or times out', async () => {
    globalThis.fetch = async () => {
      throw new Error('provider request timed out');
    };
    const response = await worker.fetch(request(), env);
    assert.equal(response.status, 502);
    const result = await response.json();
    assert.equal(result.code, 'email_delivery_failed');
    assert.match(result.error, /email provider/i);
  });

  it('keeps the enquiry accepted when the visitor acknowledgement request throws', async () => {
    let providerCalls = 0;
    globalThis.fetch = async () => {
      providerCalls += 1;
      if (providerCalls === 1) return new Response('{}', { status: 200 });
      throw new Error('provider request timed out');
    };
    const response = await worker.fetch(request(), env);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true, acknowledgement: 'not-sent' });
    assert.equal(providerCalls, 2);
  });

  it('reports an accepted enquiry when the visitor acknowledgement fails', async () => {
    let providerCalls = 0;
    globalThis.fetch = async () => {
      providerCalls += 1;
      return new Response('{}', { status: providerCalls === 1 ? 200 : 503 });
    };
    const response = await worker.fetch(request(), env);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true, acknowledgement: 'not-sent' });
    assert.equal(providerCalls, 2);
  });

  it('sends the visitor acknowledgement only after the owner email is accepted', async () => {
    const sentRequests = [];
    globalThis.fetch = async (_url, options) => {
      sentRequests.push(JSON.parse(options.body));
      return new Response('{}', { status: 200 });
    };
    const response = await worker.fetch(request(), env);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true, acknowledgement: 'sent' });
    assert.equal(sentRequests.length, 2);
    assert.deepEqual(sentRequests[0].to, ['owner@example.com']);
    assert.deepEqual(sentRequests[1].to, ['visitor@example.com']);
  });
});
