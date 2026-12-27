# Muhammad Usman — Amazon Product Researcher Portfolio (Next.js)

A portfolio website for **Muhammad Usman**, an Amazon product researcher from
Sargodha, Pakistan (4+ years of experience). Built with **Next.js (App Router)**,
**React**, and **GSAP** hover/tilt animations. This is a 1:1 port of the
approved HTML version — same design, text, sections, and effects.

## Run it on your computer

You need [Node.js](https://nodejs.org) (version 18 or newer) installed.

```bash
npm install
npm run dev
```

Then open <http://localhost:3000> in your browser.

To build the production version:

```bash
npm run build
npm start
```

## Contact form — queries arrive by email

The contact form has a single **Send Message** button. When a visitor submits
it, the query is emailed to **hmuhammadosman@gmail.com** through
[FormSubmit](https://formsubmit.co) (free, no account or API key needed).
The email contains the visitor's name, email, phone, subject/service, and
message, and **Reply-To is set to the visitor's email**, so Muhammad can just
hit Reply in Gmail to answer.

### ⚠️ One-time activation (important)

The **first** form submission ever sent triggers an activation email from
FormSubmit to **hmuhammadosman@gmail.com**. Muhammad must open that email and
click **"Activate Form"** once — **check the Spam/Junk folder** if it doesn't
appear in the inbox. The submission that triggered activation is held, so
**submit the form again after activating**; from then on, every query is
delivered straight to his inbox. If the site is later moved to a new domain,
submit once from the live site and activate again if FormSubmit asks.

### Troubleshooting: form says sent but no email arrives

- **Activation not done yet** — this is the most common cause. Look for the
  FormSubmit activation email (inbox + Spam), click **"Activate Form"**, then
  submit the form again.
- **Check Spam/Junk and the Promotions tab** in Gmail for both the activation
  email and delivered queries (sender is FormSubmit).
- The API route forwards the visitor's `Referer`/`Origin` headers to
  FormSubmit — FormSubmit rejects submissions without them. If the site is
  behind a proxy that strips those headers, set `NEXT_PUBLIC_SITE_URL` to the
  live site URL (e.g. `https://your-site.vercel.app`) so the route can
  identify the site.
- FormSubmit failures are logged on the server (`FormSubmit rejected
  submission: ...` in the terminal / Vercel function logs) and the visitor
  sees an honest error message — the form never reports fake success.

### Change the recipient email

Set an environment variable (locally in `.env.local`, or in Vercel project
settings):

```bash
CONTACT_RECIPIENT_EMAIL=your-new-email@example.com
```

Note: a new recipient address needs its own one-time FormSubmit activation.

### Backup copy of submissions

Submissions are also appended to `data/submissions.json` when the filesystem
allows it (e.g. running locally). On Vercel the filesystem is temporary, so
the email is the permanent record there.

### Production alternatives

If you later want full control, the `/api/contact` route can be switched to a
transactional email service (Resend, SendGrid, Amazon SES) or a database
(Neon/Supabase) — only `app/api/contact/route.js` needs to change.

## Deploy on Vercel

1. Push this project to a GitHub repository (or use the Vercel CLI: `npx vercel`).
2. Import the repository at <https://vercel.com/new> — Next.js is detected
   automatically, no extra settings needed.
3. Deploy. Then submit the contact form once on the live site and click
   **"Activate Form"** in the email FormSubmit sends to
   hmuhammadosman@gmail.com.

## Project structure

```
app/
  layout.js          Page title, fonts (Poppins)
  page.js            Whole portfolio page (sections + animations)
  globals.css        All styles (same as the HTML version)
  api/contact/route.js   Contact form endpoint (emails via FormSubmit)
public/
  muhammad-usman.jpg Profile photo
data/
  submissions.json   Local backup of form submissions (created at runtime)
```
