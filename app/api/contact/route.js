import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

/*
 * Contact form endpoint.
 *
 * Every valid submission is emailed to Muhammad via FormSubmit's AJAX
 * endpoint (no account/API key needed). The FIRST submission ever sent
 * triggers a one-time activation email from FormSubmit to the recipient
 * inbox — Muhammad must click "Activate Form" in that email; after that,
 * every query arrives directly in his inbox with reply-to set to the
 * visitor's email.
 *
 * Submissions are also appended to data/submissions.json as a backup
 * (best-effort: on Vercel the filesystem is ephemeral/read-only, so this
 * silently no-ops there — email delivery is the primary path).
 *
 * Change the recipient with the CONTACT_RECIPIENT_EMAIL env var.
 */

const RECIPIENT = process.env.CONTACT_RECIPIENT_EMAIL || 'hmuhammadosman@gmail.com';
const FORMSUBMIT_ENDPOINT =
  process.env.FORMSUBMIT_ENDPOINT || `https://formsubmit.co/ajax/${RECIPIENT}`;

const SUBJECTS = [
  'Product Hunting',
  'Competitor Analysis',
  'Keyword Research',
  'Supplier Sourcing',
  'Listing Optimization',
  'Complete Launch Research',
  'Other / General Inquiry',
];

// Basic in-memory rate limit: 5 submissions per IP per 10 minutes.
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const list = (hits.get(ip) || []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(ip, list);
  return list.length > 5;
}

function validate(d) {
  const errors = {};
  if (!d.name) errors.name = 'Please enter your name.';
  if (!d.email) errors.email = 'Please enter your email address.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email))
    errors.email = 'Please enter a valid email address (e.g. name@example.com).';
  if (d.phone && d.phone.replace(/\D/g, '').length < 7)
    errors.phone = 'Please enter a valid phone number, or leave this field empty.';
  if (!d.subject || !SUBJECTS.includes(d.subject))
    errors.subject = 'Please select a subject / service.';
  if (!d.message) errors.message = 'Please write a short message about your product or project.';
  else if (d.message.length < 10)
    errors.message = 'Please add a little more detail (at least 10 characters).';
  return errors;
}

async function saveBackup(entry) {
  try {
    const dir = path.join(process.cwd(), 'data');
    await fs.mkdir(dir, { recursive: true });
    const file = path.join(dir, 'submissions.json');
    let list = [];
    try {
      list = JSON.parse(await fs.readFile(file, 'utf8'));
      if (!Array.isArray(list)) list = [];
    } catch {}
    list.push(entry);
    await fs.writeFile(file, JSON.stringify(list, null, 2));
  } catch {
    // Read-only/ephemeral filesystem (e.g. Vercel) — email is the record.
  }
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request.' }, { status: 400 });
  }

  // Honeypot: bots fill the hidden "company" field — pretend success.
  if (body.company) return NextResponse.json({ ok: true });

  const d = {
    name: String(body.name || '').trim().slice(0, 120),
    email: String(body.email || '').trim().slice(0, 160),
    phone: String(body.phone || '').trim().slice(0, 40),
    subject: String(body.subject || '').trim(),
    message: String(body.message || '').trim().slice(0, 5000),
  };

  const errors = validate(d);
  if (Object.keys(errors).length) {
    return NextResponse.json({ ok: false, errors }, { status: 422 });
  }

  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (rateLimited(ip)) {
    return NextResponse.json(
      { ok: false, error: 'Too many messages sent. Please wait a few minutes and try again.' },
      { status: 429 }
    );
  }

  await saveBackup({ ...d, receivedAt: new Date().toISOString() });

  // FormSubmit rejects AJAX submissions that arrive without a Referer
  // header (it replies HTTP 200 with success:"false" and a message about
  // opening the page through a web server). A server-side fetch sends no
  // Referer/Origin by default, so forward the visitor's headers — that
  // is what tells FormSubmit which website the form lives on.
  const referer =
    request.headers.get('referer') || request.headers.get('referrer') || '';
  const originHeader = request.headers.get('origin') || '';
  let origin = originHeader;
  if (!origin && referer) {
    try {
      origin = new URL(referer).origin;
    } catch {}
  }
  if (!origin && process.env.NEXT_PUBLIC_SITE_URL) {
    origin = process.env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, '');
  }
  const pageUrl = referer || (origin ? `${origin}/` : '');

  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
      '(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  };
  if (pageUrl) headers.Referer = pageUrl;
  if (origin) headers.Origin = origin;

  let res;
  try {
    res = await fetch(FORMSUBMIT_ENDPOINT, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        name: d.name,
        email: d.email,
        phone: d.phone || 'Not provided',
        subject: d.subject,
        message: d.message,
        _subject: `Amazon Product Research Inquiry — ${d.subject}`,
        _template: 'table',
        _replyto: d.email,
        _captcha: 'false',
        ...(pageUrl ? { _url: pageUrl } : {}),
      }),
    });
  } catch (err) {
    console.error('FormSubmit request failed:', err);
    return NextResponse.json(
      {
        ok: false,
        error:
          'Your message could not be sent right now. Please try again, or email hmuhammadosman@gmail.com directly.',
      },
      { status: 502 }
    );
  }

  const data = await res.json().catch(() => ({}));
  // FormSubmit reports success as the STRING "true"/"false" and can
  // return HTTP 200 even when it rejected the submission — never treat
  // res.ok alone as success.
  const succeeded =
    data.success === true || String(data.success).toLowerCase() === 'true';
  const message = String(data.message || '');
  const text = message.toLowerCase();
  const activationRequired =
    text.includes('activat') ||
    text.includes('confirm your email') ||
    text.includes('verify your email');

  if (activationRequired) {
    // Submission is held until Muhammad clicks "Activate Form" in the
    // one-time activation email — tell the visitor honestly.
    return NextResponse.json({ ok: true, activationRequired: true });
  }

  if (!res.ok || !succeeded) {
    console.error(
      `FormSubmit rejected submission: HTTP ${res.status}, ` +
        `success=${JSON.stringify(data.success)}, message=${JSON.stringify(message)}`
    );
    return NextResponse.json(
      {
        ok: false,
        error:
          'Your message could not be sent right now. Please try again, or email hmuhammadosman@gmail.com directly.',
      },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true, activationRequired: false });
}
