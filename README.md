# The Daily Brew
Portfolio demo website for a fictional cafe in Koregaon Park, Pune.

## Stack
HTML5, CSS3 and plain JavaScript. No build step, no dependencies, no API keys.

## Structure
    index.html        page, SEO tags, structured data
    css/style.css     styles and responsive rules
    js/main.js        menu data, filters, gallery, form, navigation
    assets/           favicon / logo mark

## Run
Open index.html, or run `python3 -m http.server 8000` and visit http://localhost:8000

## Features
Sticky and mobile navigation, 24-item filterable menu, 8-image gallery lightbox, contact form, validated demo reservation form, scroll reveal, back to top.

## Deploy
- Netlify: drag this folder onto https://app.netlify.com/drop
- Vercel / GitHub: push the folder to a repository, import it, choose "Other", leave the build command empty.

## Before using for a real client
- Replace the sample address, phone, email, social links and testimonials.
- Photos load from Unsplash. Check each one, then download it into assets/ or use the client's own.
- Set og:image and add the live URL to the structured data.
- Connect the form to a form service or backend; it currently sends nothing.

## Online ordering and payments (replaces the earlier run and deploy notes)
Needs Node 22.13 or newer. No packages to install. `npm start`, then open http://localhost:3000. Tests: `npm test`. Paid orders: `npm run orders`.

Architecture: static pages, `server.js` (API), SQLite in `data/`. Prices come from `js/menu.js`, read by both browser and server. Delivery is ₹50, free from ₹800.

### Razorpay test mode
1. In the Razorpay dashboard, switch to Test Mode and generate API keys.
2. Copy `.env.example` to `.env` and fill in the key ID and secret. Never commit `.env`.
3. Webhook (needs a public HTTPS URL): add `https://YOUR-DOMAIN/api/webhook`, events `payment.captured`, `order.paid`, `payment.failed`, and put the same secret in `.env`.

### Hosting
GitHub Pages and Netlify Drop cannot run payments. Use a Node host with a persistent disk (set `DB_FILE` to a path on it), with HTTPS, and add the variables in the host's settings.

### Before going live
Completed Razorpay KYC, live keys and live webhook, `RAZORPAY_ALLOW_LIVE=true`, a real small payment and refund, correct GST treatment, privacy/refund/terms/contact pages, rate limiting, database backups, and a way for staff to be notified of new orders.
