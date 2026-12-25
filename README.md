# Robin Technologies

Website for Robin Technologies, an independent technology business operating under its owner's own name in Kenya. It is not represented as a registered company.

## Technology stack

- React
- TypeScript
- Vite
- Tailwind CSS

## Brand direction

- Charcoal: `#1F1B18`
- Warm copper: `#DA7A0C`
- Sand: `#F0EDE6`
- White: `#FFFFFF`

The website uses the dark-background logo treatment as the preferred brand presentation. The current supplied mark is a low-resolution image reference; replace it with a clean standalone source before final launch.

## Browser and accessibility tests

Run the repeatable browser smoke tests with:

```bash
npm install
npx playwright install chromium firefox webkit msedge
npm run test:e2e
```

The Playwright projects cover Chromium, Firefox, WebKit and Microsoft Edge at the configured viewport sizes. Automated checks include keyboard navigation, mobile menu behavior, responsive overflow, accessibility and primary touch target dimensions. WebKit provides useful Safari-engine coverage, but it is not a substitute for testing the site in Apple's Safari browser on supported Apple devices. Real-device checks remain part of the manual release QA.

## Compressed bundle budgets

The CI build checks the total gzip-compressed production assets against these initial budgets:

- JavaScript: 100 KiB
- CSS: 20 KiB

After `npm run build`, run `npm run check:bundle-size` to perform the same check locally.

## Contact form (Cloudflare Worker + Resend)

The contact form UI is included, and its API is intended to run separately as a Cloudflare Worker. The Worker has not been deployed or configured for production yet. No email credentials are stored in the browser or repository.

### Configure the Worker

1. Create a Resend account and verify a domain you control. Resend production sending requires a verified sender domain; do not use a personal Gmail address as the sender.
2. Install Wrangler with `npm install --save-dev wrangler` (or use an existing Wrangler installation).
3. Set the Worker secrets:
   - `RESEND_API_KEY`: Resend API key.
   - `CONTACT_TO_EMAIL`: `robintechnologies254@gmail.com`.
   - `CONTACT_FROM_EMAIL`: a sender address on the verified domain, for example `website@your-verified-domain.example`.
   - `ALLOWED_ORIGIN`: the exact HTTPS origin serving the website.
4. Deploy with `npx wrangler deploy`.
5. Set `VITE_CONTACT_API_URL` in the website build environment to the deployed Worker URL plus `/api/contact`, then rebuild and deploy the website.

The Worker configuration includes a Cloudflare rate-limit binding set to five requests per 60 seconds per source IP. It is checked before the request body is read or email is sent. Requests are rejected with HTTP 429 after the threshold, and the Worker fails closed with HTTP 503 if the binding is unavailable. The namespace identifier in `wrangler.toml` must be unique within the Cloudflare account; verify it does not collide with another Worker rate-limit namespace before the first deployment.

Cloudflare documents these limits as approximate and local to each Cloudflare location, not a strict global cap. IP-based limits can also affect people sharing a public or mobile-network IP address. This is an abuse-reduction layer, not a substitute for CAPTCHA/Turnstile or a strict global rate limiter. Keep the contact Worker unpublished until the account binding and launch controls are verified.

Until the sender domain and Worker secrets are configured, the API intentionally returns a clear not-configured response and does not claim that an enquiry was emailed. The form reports this state to visitors. The Worker validates all fields, checks the request origin, enforces a streamed 12 KB request-body limit, and uses a honeypot field as an additional basic spam trap.

The Worker sends the enquiry to the business inbox and then requests a visitor acknowledgement. Provider acceptance is not a guarantee of inbox placement.

## Privacy and website terms

The site includes plain-language privacy and website-terms sections linked from the footer. The privacy notice identifies Robin Technologies as the operating business name and clearly states that it is not a separately registered company and operates under its owner's own name. It describes the contact-form fields, processing purposes, Resend as the email delivery provider, possible processing outside Kenya, the Cloudflare IP-based rate-limit protection, and the owner's 12-month enquiry-retention policy, subject to ongoing business needs and legal record-keeping obligations. Before enabling the live contact service, verify actual mailbox/provider retention and deletion practices against this notice. If analytics, non-essential cookies, or additional processors are introduced, update the notice and implement any required consent controls. The notices are plain-language information, not a substitute for Kenyan legal advice.


## Pre-launch search indexing policy

The site is intentionally marked `noindex, nofollow` while the owner reviews the website. `robots.txt` allows crawlers to read that page-level directive; blocking crawlers in robots.txt would prevent them from seeing the noindex instruction. Do not remove this protection until the owner explicitly approves launch and the canonical production domain is configured. At launch, remove the page-level noindex directive only after owner approval, add the canonical URL and sitemap, and verify the production search metadata. Keep `robots.txt` open unless a specific crawl exclusion is intentionally required. A robots.txt rule is not access control; protect any private preview at the hosting platform.

## Vercel frontend hosting

The React/Vite frontend is compatible with Vercel as a static site. Import this repository into Vercel with:

- Framework preset: Vite
- Production branch: `main` (only after the owner approves production hosting)
- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm install`
- Environment variable: `VITE_CONTACT_API_URL` set to the deployed Cloudflare Worker contact endpoint, ending in `/api/contact`

The root `vercel.json` supplies SPA fallback routing and conservative response headers. Vercel hosts only the frontend; the contact API remains a separate Cloudflare Worker and still requires its own Resend and Cloudflare configuration. Do not connect the repository to a production Vercel project or trigger the first deployment until the owner has approved hosting. Vercel creates production deployments from the configured production branch and preview deployments from other branches.

A Vercel project was not found in the currently connected Vercel account when this configuration was added. The repository is prepared for import, but it has not been imported or deployed.
