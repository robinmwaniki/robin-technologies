# Issue #10: Complete hosting-dependent performance work

## Linked issue
Tracks remaining work for #10.

## Current state
Font dependency removal, system font stack, compressed bundle budgets and mobile/desktop Lighthouse lab collection are already implemented and documented in issue #10.

## Blocker
Hosting provider and production domain have not been selected. Production cache/compression settings cannot be configured or measured accurately before that choice.

## Acceptance criteria
- [ ] Owner selects hosting provider.
- [ ] Configure appropriate static asset caching and compression at that host.
- [ ] Verify response headers and compressed transfer sizes on the approved deployment.
- [ ] After explicit launch approval, collect real-user Core Web Vitals when sufficient traffic exists.
- [ ] Keep lab Lighthouse results clearly distinguished from field data.

This is a documentation-only tracking PR. No provider-specific settings are guessed and no deployment is included.
