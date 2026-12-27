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

The website uses the approved dark-background brand treatment and the supplied high-resolution horizontal logo asset at `public/robin-technologies-logo.webp`. The standalone symbol in `public/robin-mark.svg` is used for compact brand applications.

## Development workflow

Pull requests targeting `develop` and `main` are verified with GitHub Actions. Push-triggered CI is limited to `main`; Vercel preview deployments are disabled to avoid Vercel build usage during development. Run the same core checks locally before opening a pull request:

```bash
npm install
npm run typecheck
npm run test:worker
npm run build
npm run check:bundle-size
```

The browser and Lighthouse checks run in CI after the browser engines are installed.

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

The contact form UI is included, and its API runs separately as a Cloudflare Worker. The Worker has not yet been deployed or configured for production. No email credentials are stored in the browser or repository.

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

The React/Vite frontend is connected to the Vercel project `robin-technologies` in the owner's Vercel account. The project uses:

- Framework preset: Vite
- Production branch: `main`
- Build command: `npm run build` (`tsc -b && vite build`)
- Output directory: `dist`
- Install command: `npm install`

A production-target deployment was created from `main` on 2026-12-26 and completed successfully. The Vercel default alias is `https://robin-technologies.vercel.app`. **The website is not publicly launched:** Vercel Authentication (SSO) is enabled for all deployments, no custom domain is configured, and the page-level `noindex, nofollow` directive remains in place pending owner review and explicit launch approval.

To avoid Vercel build usage and preview-related checks while developing, preview deployments are disabled at the Vercel project level and preview feedback is turned off. Development verification is handled by GitHub Actions; its workflow runs on pull requests targeting `develop` and `main`, while push-triggered CI is limited to `main`. Do not re-enable preview deployments or remove SSO protection without the owner's explicit approval.

The root `vercel.json` supplies immutable caching for fingerprinted `/assets/*` files and baseline security headers. Unknown paths are served from the branded static `public/404.html` document, allowing Vercel to return an actual HTTP 404 response; the configuration intentionally does not use a catch-all SPA rewrite. Vercel hosts only the frontend. The contact API remains a separate Cloudflare Worker and still requires its own Resend and Cloudflare production configuration. Set `VITE_CONTACT_API_URL` to the deployed Worker endpoint ending in `/api/contact` before a production frontend build that should use the live contact service.
