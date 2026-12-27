interface RateLimitBinding {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

interface Env {
  RESEND_API_KEY?: string;
  CONTACT_TO_EMAIL?: string;
  CONTACT_FROM_EMAIL?: string;
  ALLOWED_ORIGIN?: string;
  CONTACT_RATE_LIMITER?: RateLimitBinding;
}

interface ContactPayload {
  name?: unknown;
  email?: unknown;
  subject?: unknown;
  message?: unknown;
  website?: unknown;
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const allowedSubjects = new Set([
  'Software engineering',
  'Artificial intelligence',
  'Cybersecurity',
  'Cloud and infrastructure',
  'IT consulting',
  'Web or mobile application',
  'Digital product or innovation',
  'Business automation',
  'Careers or partnership',
  'Other enquiry',
]);

async function readBodyWithinLimit(request: Request, limit: number): Promise<string | null> {
  if (!request.body) return '';
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > limit) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const body = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(body);
}

function json(data: Record<string, unknown>, status: number, origin: string | null) {
  const headers = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Vary': 'Origin',
  });
  if (origin) {
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
    headers.set('Access-Control-Allow-Headers', 'Content-Type');
  }
  return new Response(JSON.stringify(data), { status, headers });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin');
    const allowedOrigin = env.ALLOWED_ORIGIN?.replace(/\/$/, '');
    if (request.method === 'OPTIONS') {
      if (!origin || !allowedOrigin || origin !== allowedOrigin) return new Response(null, { status: 403 });
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': allowedOrigin,
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Max-Age': '86400',
          'Vary': 'Origin',
        },
      });
    }
    if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405, null);
    const contentType = request.headers.get('Content-Type')?.split(';', 1)[0].trim().toLowerCase();
    if (contentType !== 'application/json') return json({ error: 'Content-Type must be application/json.' }, 415, allowedOrigin);
    if (!origin || !allowedOrigin || origin !== allowedOrigin) return json({ error: 'Request origin is not allowed.' }, 403, null);

    // Fail closed if Cloudflare's rate-limit binding or trusted client IP is unavailable.
    const clientIp = request.headers.get('CF-Connecting-IP')?.trim();
    if (!env.CONTACT_RATE_LIMITER || !clientIp) {
      return json({ code: 'service_unavailable', error: 'The enquiry service is temporarily unavailable. Please try again later.' }, 503, allowedOrigin);
    }
    try {
      const { success } = await env.CONTACT_RATE_LIMITER.limit({ key: clientIp });
      if (!success) return json({ code: 'rate_limited', error: 'Too many enquiries from this network. Please wait a minute and try again.' }, 429, allowedOrigin);
    } catch {
      return json({ code: 'service_unavailable', error: 'The enquiry service is temporarily unavailable. Please try again later.' }, 503, allowedOrigin);
    }

    let body: ContactPayload;
    try {
      const rawBody = await readBodyWithinLimit(request, 12_000);
      if (rawBody === null) return json({ error: 'The request is too large.' }, 413, allowedOrigin);
      const parsed: unknown = JSON.parse(rawBody);
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
        return json({ error: 'A JSON object is required.' }, 400, allowedOrigin);
      }
      body = parsed as ContactPayload;
    } catch {
      return json({ error: 'A valid JSON request is required.' }, 400, allowedOrigin);
    }

    // Silently accept honeypot submissions without sending email.
    if (typeof body.website === 'string' && body.website.trim()) {
      return json({ ok: true }, 200, allowedOrigin);
    }

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (name.length < 2 || name.length > 100) return json({ error: 'Enter a name between 2 and 100 characters.' }, 400, allowedOrigin);
    if (email.length > 254 || !emailPattern.test(email)) return json({ error: 'Enter a valid email address.' }, 400, allowedOrigin);
    if (!allowedSubjects.has(subject)) return json({ error: 'Choose a valid enquiry subject.' }, 400, allowedOrigin);
    if (message.length < 10 || message.length > 5000) return json({ error: 'Your message must be between 10 and 5,000 characters.' }, 400, allowedOrigin);

    if (!env.RESEND_API_KEY || !env.CONTACT_TO_EMAIL || !env.CONTACT_FROM_EMAIL) {
      return json({ code: 'email_not_configured', error: 'Email delivery is not configured yet.' }, 503, allowedOrigin);
    }

    const headers = {
      'Authorization': `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    };
    const safeSubject = subject.replace(/[\r\n]/g, ' ').slice(0, 120);
    let ownerEmail: Response;
    try {
      ownerEmail = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers,
        signal: AbortSignal.timeout(10_000),
        body: JSON.stringify({
          from: env.CONTACT_FROM_EMAIL,
          to: [env.CONTACT_TO_EMAIL],
          reply_to: email,
          subject: `Website enquiry: ${safeSubject}`,
          text: `Name: ${name}\nEmail: ${email}\nSubject: ${safeSubject}\n\nMessage:\n${message}`,
        }),
      });
    } catch {
      return json({ code: 'email_delivery_failed', error: 'The email provider could not accept your enquiry. Please try again later.' }, 502, allowedOrigin);
    }
    if (!ownerEmail.ok) {
      return json({ code: 'email_delivery_failed', error: 'The email provider could not accept your enquiry. Please try again later.' }, 502, allowedOrigin);
    }

    let acknowledgement: Response;
    try {
      acknowledgement = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers,
        signal: AbortSignal.timeout(10_000),
        body: JSON.stringify({
          from: env.CONTACT_FROM_EMAIL,
          to: [email],
          subject: 'We received your message | Robin Technologies',
          text: `Hello ${name},\n\nThank you for contacting Robin Technologies. We have received your enquiry about: ${safeSubject}.\n\nI will review your message and get back to you if a response is needed.\n\nRobin Technologies\nNairobi, Kenya · Remote worldwide`,
        }),
      });
    } catch {
      return json({ ok: true, acknowledgement: 'not-sent' }, 200, allowedOrigin);
    }
    if (!acknowledgement.ok) {
      return json({ ok: true, acknowledgement: 'not-sent' }, 200, allowedOrigin);
    }
    return json({ ok: true, acknowledgement: 'sent' }, 200, allowedOrigin);
  },
};
