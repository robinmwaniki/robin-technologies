# Robin Technologies

Corporate website for Robin Technologies, a multidisciplinary technology company.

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

The website uses the dark-background logo treatment as the preferred brand presentation.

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
