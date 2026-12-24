# Issue #13: Track production launch prerequisites

## Linked issue
Tracks remaining work for #13.

## Confirmed state
Robin Technologies operates under the owner's own name and is not a separately registered company. Public contact details and service coverage are recorded in issue #13. The owner has not chosen a domain or hosting provider and requires the site to remain private/unpublished until final review and explicit approval.

## Blockers and acceptance criteria
- [ ] Owner chooses and controls a domain.
- [ ] Owner chooses hosting provider.
- [ ] Obtain/approve clean high-resolution logo master, or explicitly accept interim artwork for launch.
- [ ] Verify sending domain with Resend and configure production Worker secrets outside source control.
- [ ] Configure origin restrictions and abuse controls (rate limiting and/or Turnstile) before public contact-form exposure.
- [ ] Verify contact submission and automatic confirmation email end-to-end; report success only when provider accepts delivery request.
- [ ] Owner reviews all pages, legal notices, contact flow and mobile/desktop presentation.
- [ ] Obtain explicit owner approval before any public deployment, DNS change or launch.

This is a documentation-only tracking PR. It does not configure secrets, select providers, deploy, or make the site public.
