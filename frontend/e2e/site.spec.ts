import { expect, test, type Page } from './test.ts';

const PAGES = [
  ['/', 'AscenexaAI | AI Development & Engineering for Enterprises'],
  ['/solutions', 'Solutions: Pursuit Desk, Qivvera and more | AscenexaAI'],
  ['/ai-dlc', 'AI-DLC harness engineering and skill programs | AscenexaAI'],
  ['/services', 'AI engineering services | AscenexaAI'],
  ['/decision-grade', 'Decision Grade: is your AI bet decision-grade? | AscenexaAI'],
  ['/about', 'About AscenexaAI: useful AI, dependable engineering'],
  ['/contact', 'Contact AscenexaAI'],
  ['/privacy', 'Privacy | AscenexaAI'],
  ['/cookie-policy', 'Cookie Policy | AscenexaAI'],
] as const;

/** Fail on any console error: hydration mismatches, CSP violations, runtime errors. */
function watchConsole(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

for (const [path, title] of PAGES) {
  test(`${path} renders, hydrates and stays within the CSP`, async ({ page }) => {
    const errors = watchConsole(page);
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page).toHaveTitle(title);
    await expect(page.locator('main#main')).toBeVisible();
    await expect(page.locator('html')).toHaveClass(/\bjs\b/);
    await page.waitForLoadState('networkidle');
    expect(errors).toEqual([]);
    // No horizontal scrolling at any width.
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test('Google Tag Manager is in every page, with tracking denied until cookies are accepted', async ({ page, googleRequests }) => {
  const errors = watchConsole(page);
  await page.goto('/about');
  // In the page's HTML itself (View page source), as Google's install checks expect.
  await expect(page.locator('head script[src*="googletagmanager.com/gtm.js?id=GTM-"]')).toHaveCount(1);
  await expect.poll(() => googleRequests.some((u) => u.includes('gtm.js?id=GTM-'))).toBe(true);
  const consent = () =>
    page.evaluate(() =>
      ((window as unknown as { dataLayer?: unknown[] }).dataLayer ?? [])
        .filter((e): e is ArrayLike<unknown> => typeof e === 'object' && e !== null && 'length' in e)
        .map((e) => Array.from(e))
        .filter((c) => c[0] === 'consent')
        .map((c) => [c[1], (c[2] as { analytics_storage: string }).analytics_storage]),
    );
  expect((await consent())[0]).toEqual(['default', 'denied']);

  const banner = page.getByRole('complementary', { name: 'Cookie consent' });
  await banner.getByRole('button', { name: 'Accept' }).click();
  await expect(banner).toBeHidden();
  expect((await consent()).at(-1)).toEqual(['update', 'granted']);

  // On the next visit the saved choice applies before Tag Manager starts.
  await page.reload();
  expect((await consent()).slice(0, 2)).toEqual([
    ['default', 'denied'],
    ['update', 'granted'],
  ]);
  expect(errors).toEqual([]);
});

test('unknown addresses get the 404 page with a 404 status', async ({ page }) => {
  const res = await page.goto('/no-such-page');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('This page is not here.');
});

test('old .html addresses redirect to the clean ones', async ({ page }) => {
  await page.goto('/solutions.html#qivvera');
  await expect(page).toHaveURL(/\/solutions#qivvera$/);
  await expect(page.locator('#qivvera')).toBeVisible();
});

test('pages work without JavaScript', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Build useful AI.');
  // All three context panels are readable, and the sample verdicts are already computed.
  await expect(page.getByRole('tabpanel', { includeHidden: true })).toHaveCount(3);
  for (const p of await page.getByRole('tabpanel', { includeHidden: true }).all()) await expect(p).toBeVisible();
  await expect(page.locator('#dockets [data-stamp]')).toHaveText(['Now', 'Next', 'Not a bet yet']);
  await ctx.close();
});

test('client-side navigation updates title and focus', async ({ page, isMobile }) => {
  await page.goto('/');
  if (isMobile) await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Services' }).click();
  await expect(page).toHaveURL(/\/services$/);
  await expect(page).toHaveTitle('AI engineering services | AscenexaAI');
  await expect(page.locator('main#main')).toBeFocused();
  // On phones the menu closes after navigating, so check the attribute rather than the visible link.
  await expect(page.locator('#site-nav a[href="/services"]')).toHaveAttribute('aria-current', 'page');
  if (isMobile) await expect(page.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
});

test('home triage gives a read and carries it into the tool', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('#triage');
  // Six yeses and a no on "will the error be caught": the rules say safety first.
  for (let i = 0; i < 7; i++) await card.getByRole('button', { name: i === 4 ? 'No' : 'Yes', exact: true }).click();
  await expect(card.locator('[data-stamp]')).toHaveText('Safety first');
  await card.getByRole('link', { name: 'Turn this read into a verdict' }).click();
  await expect(page).toHaveURL(/\/decision-grade#triage$/);
  await expect(page.getByRole('heading', { name: 'Triage' })).toBeVisible();
  await expect(page.locator('#c-triage\\.caught-n')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByLabel('Verdict and case status').locator('[data-stamp]')).toHaveText('Safety first');
});

test('sample brief opens from the home page with the computed verdict', async ({ page }) => {
  await page.goto('/');
  await page.locator('#dockets a').first().click();
  await expect(page).toHaveURL(/\/decision-grade#brief$/);
  await expect(page.locator('#briefSheet [data-stamp]')).toHaveText('Now');
  await expect(page.locator('#briefSheet')).toContainText('Case status: Decision-grade, 8 of 8 conditions met.');
});

test('a bet survives a reload, and changes move the verdict', async ({ page }) => {
  await page.goto('/decision-grade');
  await page.getByRole('button', { name: 'Start a two-minute triage' }).click();
  await page.getByLabel('What is the bet?').fill('Returns triage for the help desk');
  for (const q of ['bounded', 'owner', 'metric', 'inputs', 'caught', 'quarter', 'payback']) await page.locator(`#c-triage\\.${q}-y`).click();
  await expect(page.getByLabel('Verdict and case status').locator('[data-stamp]')).toHaveText('Strong candidate');
  await page.reload();
  await expect(page.getByLabel('What is the bet?')).toHaveValue('Returns triage for the help desk');
  await page.locator('#c-triage\\.owner-n').click();
  await expect(page.getByLabel('Verdict and case status').locator('[data-stamp]')).toHaveText('Not a bet yet');
});

test('contact topic links preselect the topic', async ({ page }) => {
  await page.goto('/contact?topic=qivvera');
  await expect(page.locator('#nb-topic')).toHaveValue('qivvera');
  await expect(page.locator('#nb-preview')).toContainText('I would like to talk about Qivvera.');
});
