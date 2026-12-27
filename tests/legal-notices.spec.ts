import { test, expect } from '@playwright/test';

test('privacy notice matches the contact form fields and anti-spam control', async ({ page }) => {
  await page.goto('/');

  const form = page.getByRole('form', { name: 'Send an enquiry to Robin Technologies' });
  await expect(form.getByLabel('Name')).toHaveAttribute('name', 'name');
  await expect(form.getByLabel('Email address')).toHaveAttribute('name', 'email');
  await expect(form.getByLabel('What would you like to discuss?')).toHaveAttribute('name', 'subject');
  await expect(form.getByLabel('Message')).toHaveAttribute('name', 'message');
  await expect(form.locator('input[name="website"]')).toHaveCount(1);
  await expect(form.locator('.honeypot')).toHaveAttribute('aria-hidden', 'true');

  const privacy = page.locator('#privacy');
  await expect(privacy).toContainText('your name, email address, enquiry subject and message');
  await expect(privacy).toContainText('hidden anti-spam field');
  await expect(privacy).toContainText('Please do not include passwords, payment-card details, identity-document numbers');
});

test('privacy notice covers purpose, providers, retention, security and data-subject requests', async ({ page }) => {
  await page.goto('/');
  const privacy = page.locator('#privacy');

  const disclosures = [
    'read and respond to your message',
    'not collected for advertising or sold to data brokers',
    'Resend email service',
    'optional acknowledgement email',
    'may process data outside Kenya',
    'up to 12 months from receipt',
    'limited message or delivery data',
    'connecting IP address',
    'five requests per 60 seconds',
    'Cloudflare processes the IP address and request metadata',
    'does not currently intentionally set advertising or analytics cookies',
    'request correction of false or misleading data',
    'to access personal data held about you',
    'object to all or part of its processing',
    'correction of false or misleading data',
    'deletion of false or misleading data',
    'provided voluntarily',
    'the form cannot be submitted',
    'connecting IP address for its rate-limit protection',
    'hosted by Vercel',
    'Cloudflare receives the connecting IP address and request metadata',
    'international-transfer safeguards and contractual terms',
    'origin allow-list',
    'server-side field validation',
    'robintechnologies254@gmail.com',
  ];

  for (const disclosure of disclosures) {
    await expect(privacy, `Privacy notice should disclose: ${disclosure}`).toContainText(disclosure);
  }

  const contactLink = privacy.getByRole('link', { name: 'robintechnologies254@gmail.com' }).first();
  await expect(contactLink).toHaveAttribute('href', 'mailto:robintechnologies254@gmail.com');
});

test('website terms cover engagement, acceptable use, intellectual property and Kenyan law', async ({ page }) => {
  await page.goto('/');
  const terms = page.locator('#terms');

  const disclosures = [
    'does not create a client, employment, partnership or other contractual relationship',
    'scope, fees, responsibilities, timelines and applicable terms',
    'attempt unauthorised access',
    'may not reproduce substantial content or brand materials',
    'governed by their own terms and privacy notices',
    'uninterrupted access, error-free operation',
    'applicable laws of Kenya',
    'liability that cannot lawfully be excluded',
  ];

  for (const disclosure of disclosures) {
    await expect(terms, `Website terms should cover: ${disclosure}`).toContainText(disclosure);
  }

  await expect(terms.getByRole('link', { name: 'robintechnologies254@gmail.com' })).toHaveAttribute(
    'href',
    'mailto:robintechnologies254@gmail.com',
  );
});

test('the current site does not load common third-party analytics or advertising trackers', async ({ page }) => {
  await page.goto('/');
  const trackerResources = await page.evaluate(() => performance
    .getEntriesByType('resource')
    .map((entry) => entry.name)
    .filter((url) => /google-analytics|googletagmanager|doubleclick|hotjar|mixpanel|segment\.io|clarity\.ms/i.test(url)));

  expect(trackerResources).toEqual([]);
});
