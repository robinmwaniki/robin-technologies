import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('page has no automatically detectable WCAG 2.2 A/AA violations', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
});

test('skip link and primary navigation are keyboard accessible', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main-content')).toBeFocused();
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
});

test('mobile navigation opens, closes with Escape and follows selected links', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Open navigation' });
  await toggle.click();
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Close navigation' })).toHaveAttribute('aria-expanded', 'true');
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Services' }).focus();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeHidden();
  await expect(page.getByRole('button', { name: 'Open navigation' })).toBeFocused();
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Services' }).click();
  await expect(page).toHaveURL(/#services$/);
  await expect(page.getByRole('button', { name: 'Open navigation' })).toHaveAttribute('aria-expanded', 'false');
});

test('key viewport sizes do not introduce horizontal page overflow', async ({ page }) => {
  await page.goto('/');
  for (const width of [320, 360, 390, 430, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await expect.poll(async () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
});


test('primary navigation and text links meet the 44px touch target baseline', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const menuToggle = page.getByRole('button', { name: 'Open navigation' });
  const toggleBox = await menuToggle.boundingBox();
  expect(toggleBox).not.toBeNull();
  expect(toggleBox!.width).toBeGreaterThanOrEqual(44);
  expect(toggleBox!.height).toBeGreaterThanOrEqual(44);

  const textLinks = page.locator('main .text-link, main .scroll-cue');
  const count = await textLinks.count();
  expect(count).toBeGreaterThan(0);
  for (let index = 0; index < count; index += 1) {
    const box = await textLinks.nth(index).boundingBox();
    expect(box, `text link at index ${index} should have a layout box`).not.toBeNull();
    expect(box!.height, `text link at index ${index} should be at least 44px high`).toBeGreaterThanOrEqual(44);
  }
});

test('every in-page link points to an existing section or anchor', async ({ page }) => {
  await page.goto('/');
  const hashLinks = page.locator('a[href^="#"]');
  const count = await hashLinks.count();
  expect(count).toBeGreaterThan(0);

  const missingTargets: string[] = [];
  for (let index = 0; index < count; index += 1) {
    const href = await hashLinks.nth(index).getAttribute('href');
    if (!href || href === '#') continue;
    const targetId = decodeURIComponent(href.slice(1));
    const targetExists = await page.locator('[id]').evaluateAll(
      (elements, id) => elements.some((element) => element.id === id),
      targetId,
    );
    if (!targetExists) missingTargets.push(href);
  }
  expect(missingTargets, `Broken in-page links: ${missingTargets.join(', ')}`).toEqual([]);
});

test('reduced-motion preference disables smooth scrolling and transitions', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const motionSettings = await page.evaluate(() => ({
    scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
    transitionDuration: getComputedStyle(document.querySelector('.button')!).transitionDuration,
    animationDuration: getComputedStyle(document.querySelector('.hero-art')!).animationDuration,
  }));
  expect(motionSettings.scrollBehavior).toBe('auto');
  expect(motionSettings.transitionDuration).toBe('0s');
  expect(motionSettings.animationDuration).toBe('0s');
});


test('contact section exposes direct email, phone and WhatsApp channels', async ({ page }) => {
  await page.goto('/');
  const contact = page.locator('#contact');
  await expect(contact.getByRole('link', { name: 'Email Robin Technologies' })).toHaveAttribute('href', 'mailto:robintechnologies254@gmail.com');
  await expect(contact.getByRole('link', { name: 'Call +254 110 628 542' })).toHaveAttribute('href', 'tel:+254110628542');
  await expect(contact.getByRole('link', { name: 'Chat on WhatsApp' })).toHaveAttribute('href', 'https://wa.me/254110628542');
  await expect(contact.getByRole('form', { name: 'Send an enquiry to Robin Technologies' })).toBeVisible();
});


async function completeContactForm(page: Page) {
  await page.getByLabel('Name').fill('Test Visitor');
  await page.getByLabel('Email address').fill('visitor@example.com');
  await page.getByLabel('What would you like to discuss?').selectOption({ label: 'Software engineering' });
  await page.getByLabel('Message').fill('I would like to discuss a software project.');
}

test('contact form distinguishes a temporary service outage from missing email configuration', async ({ page }) => {
  await page.route('**/api/contact', (route) => route.fulfill({
    status: 503,
    contentType: 'application/json',
    body: JSON.stringify({ code: 'service_unavailable', error: 'The enquiry service is temporarily unavailable. Please try again later.' }),
  }));
  await page.goto('/');
  await completeContactForm(page);
  await page.getByRole('button', { name: 'Send enquiry' }).click();
  await expect(page.getByRole('status')).toHaveText('The enquiry service is temporarily unavailable. Please try again later.');
  await expect(page.getByRole('status')).not.toContainText('email service is not configured');
});

test('contact form identifies missing Resend configuration accurately', async ({ page }) => {
  await page.route('**/api/contact', (route) => route.fulfill({
    status: 503,
    contentType: 'application/json',
    body: JSON.stringify({ code: 'email_not_configured', error: 'Email delivery is not configured yet.' }),
  }));
  await page.goto('/');
  await completeContactForm(page);
  await page.getByRole('button', { name: 'Send enquiry' }).click();
  await expect(page.getByRole('status')).toContainText('The email service is not configured yet.');
  await expect(page.getByRole('status')).toContainText('robintechnologies254@gmail.com');
});

test('contact form shows rate-limit feedback without clearing the visitor message', async ({ page }) => {
  await page.route('**/api/contact', (route) => route.fulfill({
    status: 429,
    contentType: 'application/json',
    body: JSON.stringify({ code: 'rate_limited', error: 'Too many enquiries from this network. Please wait a minute and try again.' }),
  }));
  await page.goto('/');
  await completeContactForm(page);
  await page.getByRole('button', { name: 'Send enquiry' }).click();
  await expect(page.getByRole('status')).toHaveText('Too many enquiries from this network. Please wait a minute and try again.');
  await expect(page.getByLabel('Message')).toHaveValue('I would like to discuss a software project.');
});

test('contact form reports accepted enquiry when visitor acknowledgement is unavailable', async ({ page }) => {
  await page.route('**/api/contact', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ ok: true, acknowledgement: 'not-sent' }),
  }));
  await page.goto('/');
  await completeContactForm(page);
  await page.getByRole('button', { name: 'Send enquiry' }).click();
  await expect(page.getByRole('status')).toHaveText('Your enquiry was delivered to Robin Technologies, but the automatic confirmation email could not be sent.');
  await expect(page.getByLabel('Message')).toHaveValue('');
});

test('pre-launch social metadata is present without inventing a canonical domain', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'website');
  await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute('content', 'en_KE');
  await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute('content', 'Robin Technologies');
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', 'Robin Technologies | Technology. Thoughtfully engineered.');
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', /Engineering, creativity and emerging technology/);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary');
  await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute('content', 'Robin Technologies | Technology. Thoughtfully engineered.');
  await expect(page.locator('meta[name="twitter:description"]')).toHaveAttribute('content', /Engineering, creativity and emerging technology/);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
});

test('pre-launch site explicitly prevents search indexing', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  const robotsResponse = await page.request.get('/robots.txt');
  expect(robotsResponse.ok()).toBe(true);
  expect(await robotsResponse.text()).toContain('Allow: /');
  expect(await robotsResponse.text()).not.toContain('Disallow: /');
});

test('page layout does not expose escaped newline markers as visible text', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('body')).not.toContainText('\\n');
});


test('privacy notice and website terms are reachable and expose their key disclosures', async ({ page }) => {
  await page.goto('/');

  const privacy = page.locator('#privacy');
  await page.getByRole('contentinfo').getByRole('link', { name: 'Privacy' }).click();
  await expect(page).toHaveURL(/#privacy$/);
  await expect(privacy.getByRole('heading', { name: 'How enquiries are handled.' })).toBeVisible();
  await expect(privacy).toContainText('not a separately registered company');
  await expect(privacy).toContainText('up to 12 months from receipt');
  await expect(privacy).toContainText('five requests per 60 seconds');
  await expect(privacy).toContainText('does not currently intentionally set advertising or analytics cookies');

  const terms = page.locator('#terms');
  await page.getByRole('contentinfo').getByRole('link', { name: 'Terms' }).click();
  await expect(page).toHaveURL(/#terms$/);
  await expect(terms.getByRole('heading', { name: 'Using this website.' })).toBeVisible();
  await expect(terms).toContainText('Submitting the contact form does not create a client, employment, partnership or other contractual relationship');
  await expect(terms).toContainText('applicable laws of Kenya');
});

test('supplied horizontal brand logo loads and scales correctly across desktop and mobile', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');

  const headerLogo = page.locator('.site-header .brand-logo');
  const footerLogo = page.locator('.site-footer .brand-logo');

  for (const logo of [headerLogo, footerLogo]) {
    await expect(logo).toHaveAttribute('src', '/robin-technologies-logo.webp');
    await expect(logo).toHaveAttribute('alt', 'Robin Technologies');
    await expect.poll(() => logo.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
  }

  await expect.poll(() => headerLogo.evaluate((image: HTMLImageElement) => ({
    width: Math.round(image.getBoundingClientRect().width),
    height: Math.round(image.getBoundingClientRect().height),
  }))).toEqual({ width: 236, height: 42 });

  await expect.poll(() => footerLogo.evaluate((image: HTMLImageElement) => ({
    width: Math.round(image.getBoundingClientRect().width),
    height: Math.round(image.getBoundingClientRect().height),
  }))).toEqual({ width: 205, height: 34 });

  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => headerLogo.evaluate((image: HTMLImageElement) => ({
    width: Math.round(image.getBoundingClientRect().width),
    height: Math.round(image.getBoundingClientRect().height),
  }))).toEqual({ width: 170, height: 29 });

  await expect.poll(() => footerLogo.evaluate((image: HTMLImageElement) => ({
    width: Math.round(image.getBoundingClientRect().width),
    height: Math.round(image.getBoundingClientRect().height),
  }))).toEqual({ width: 175, height: 30 });
});


test('unknown URLs display an accessible branded not-found page with a working home link', async ({ page }) => {
  await page.goto('/this-page-does-not-exist');

  await expect(page).toHaveTitle(/Robin Technologies/);
  await expect(page.getByRole('heading', { level: 1, name: 'This page doesn’t exist.' })).toBeVisible();
  await expect(page.getByText('ERROR 404')).toBeVisible();
  await expect(page.getByRole('link', { name: /Send us a message/ })).toHaveAttribute('href', 'mailto:robintechnologies254@gmail.com?subject=Website%20enquiry');
  await expect(page.getByRole('link', { name: /chat with us on WhatsApp/ })).toHaveAttribute('href', 'https://wa.me/254110628542');

  const brand = page.getByRole('link', { name: 'Robin Technologies home' });
  await expect(brand).toHaveAttribute('href', '/');
  await expect(brand.locator('img')).toHaveAttribute('src', '/robin-technologies-logo.webp');

  await page.getByRole('link', { name: 'Back to homepage' }).click();
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('heading', { name: /Ideas into impact/ })).toBeVisible();
});

test('not-found page has no automatically detectable WCAG 2.2 A/AA violations', async ({ page }) => {
  await page.goto('/unknown-route-for-accessibility-check');

  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();

  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
});


test('contact form does not report delivery when a successful HTTP response has an invalid body', async ({ page }) => {
  await page.route('**/api/contact', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ acknowledgement: 'sent' }),
  }));
  await page.goto('/');
  await completeContactForm(page);
  await page.getByRole('button', { name: 'Send enquiry' }).click();
  await expect(page.getByRole('status')).toHaveText('The enquiry service returned an unexpected response. Please contact us by email or WhatsApp before trying again.');
  await expect(page.getByLabel('Message')).toHaveValue('I would like to discuss a software project.');
});

test('contact form confirms delivery only when the Worker returns its success contract', async ({ page }) => {
  await page.route('**/api/contact', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ ok: true, acknowledgement: 'sent' }),
  }));
  await page.goto('/');
  await completeContactForm(page);
  await page.getByRole('button', { name: 'Send enquiry' }).click();
  await expect(page.getByRole('status')).toHaveText('Thank you. Your enquiry has been received and a confirmation email has been sent.');
  await expect(page.getByLabel('Message')).toHaveValue('');
});
