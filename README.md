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
npx playwright install chromium firefox webkit
npm run test:e2e
```

The Playwright projects cover Chromium, Firefox and WebKit at the configured viewport sizes. WebKit provides useful Safari-engine coverage, but it is not a substitute for testing the site in Apple's Safari browser on supported Apple devices. Microsoft Edge and real-device checks remain part of the manual release QA.
