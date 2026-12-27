import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

/*
 * Contact form BACKUP endpoint (best-effort only).
 *
 * Email delivery does NOT happen here: the browser posts directly to
 * FormSubmit's AJAX endpoint (see the submit handler in app/page.js),
 * which emails the query to hmuhammadosman@gmail.com. Sending from the
 * browser means the request carries the live site's real Referer/Origin
 * and cannot be blocked the way serverless server-side requests can
 * (that is what broke delivery on Netlify).
 *
 * This route only validates the payload and appends a backup copy to
 * data/submissions.json when the filesystem allows it (local runs).
 * On Netlify/Vercel the filesystem is ephemeral, so this silently
 * no-ops there — the email is the permanent record. It must never send
 * email itself, or visitors would trigger duplicate emails.
 */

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
    // Read-only/ephemeral filesystem (e.g. Netlify/Vercel) — email is the record.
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

  return NextResponse.json({ ok: true });
}