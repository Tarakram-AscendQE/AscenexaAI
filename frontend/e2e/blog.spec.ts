import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { STUDIO_USER } from './studio-user.ts';

/** Blog and studio against the real API (in-memory store). Titles are unique per test so parallel runs never collide. */

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYPj/HwADAgH/eL9GtQAAAABJRU5ErkJggg==', 'base64');
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

async function signIn(page: Page) {
  await page.goto('/blogs/login');
  await page.getByLabel('Username').fill(STUDIO_USER.username);
  await page.getByLabel('Password', { exact: true }).fill(STUDIO_USER.password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Articles' })).toBeVisible();
}

async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
}

test('the header links to the blog, and the blog page loads articles from the API', async ({ page }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main' });
  if (await page.getByRole('button', { name: 'Menu' }).isVisible()) await page.getByRole('button', { name: 'Menu' }).click();
  await nav.getByRole('link', { name: 'Blog', exact: true }).click();
  await expect(page).toHaveURL(/\/blogs$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Notes from the build.' })).toBeVisible();
  await expect(page.getByText('Loading articles…')).toBeHidden();
  await axe(page);
});

test('the studio is at /blogs/login (the old /studio redirects), refuses a wrong password and is kept out of search results', async ({ page }) => {
  await page.goto('/studio');
  await expect(page).toHaveURL(/\/blogs\/login$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Sign in to the studio' })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  await page.getByLabel('Username').fill(STUDIO_USER.username);
  await page.getByLabel('Password', { exact: true }).fill('wrong password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('alert')).toHaveText('That username and password do not match.');
  await axe(page);
});

test('an author writes, publishes, edits and deletes an article', async ({ page }, info) => {
  const title = `Field note ${info.project.name} ${Date.now()}`;
  await signIn(page);
  await axe(page);

  // Write and publish.
  await page.getByRole('button', { name: 'New article' }).click();
  await expect(page.getByRole('toolbar', { name: 'Formatting' })).toBeVisible();
  await page.getByLabel('Title').fill(title);
  await page.getByLabel(/^Topic/).selectOption('AI-DLC');
  await page.locator('input[type="file"][accept^="image/png"]').first().setInputFiles({ name: 'cover.png', mimeType: 'image/png', buffer: PNG });
  await expect(page.getByRole('img', { name: 'Article cover' })).toHaveAttribute('src', /^\/uploads\/blogs\/blog_.*_cover\.png$/);
  const body = page.getByLabel('Article body');
  await body.click();
  await page.keyboard.type('The first paragraph. ');
  await page.getByRole('button', { name: 'Bold' }).click();
  await page.keyboard.type('Bold words.');
  await axe(page);
  await page.getByRole('button', { name: 'Publish' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'is published' })).toBeVisible();

  // Read it on the public blog.
  await page.goto('/blogs');
  await page.getByRole('link', { name: new RegExp(title) }).click();
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
  await expect(page).toHaveTitle(`${title} | AscenexaAI`);
  await expect(page.locator('article strong', { hasText: 'Bold words.' })).toBeVisible();
  await expect(page.locator('article').getByText('AI-DLC', { exact: true })).toBeVisible();
  const articleUrl = page.url();
  await axe(page);

  // Edit it.
  await page.goto('/blogs/login');
  // Published list -> click the article -> read-only -> Edit -> save.
  await page.getByRole('button', { name: title, exact: true }).click();
  await expect(page.getByLabel('Title')).toHaveAttribute('readonly', '');
  await expect(page.getByRole('toolbar', { name: 'Formatting' })).toHaveCount(0);
  await axe(page);
  await page.getByRole('button', { name: 'Edit article' }).click();
  await expect(page.getByRole('toolbar', { name: 'Formatting' })).toBeVisible();
  await page.getByLabel('Title').fill(`${title} (revised)`);
  await page.getByRole('button', { name: 'Update' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'was updated' })).toBeVisible();
  await page.goto(articleUrl);
  await expect(page.getByRole('heading', { level: 1, name: `${title} (revised)` })).toBeVisible();

  // Delete it, with confirmation.
  await page.goto('/blogs/login');
  const revised = page.getByRole('listitem').filter({ hasText: `${title} (revised)` });
  await revised.getByRole('button', { name: 'Delete' }).click();
  await revised.getByRole('button', { name: 'Confirm delete' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'was deleted' })).toBeVisible();
  await page.goto(articleUrl);
  await expect(page.getByRole('heading', { level: 1, name: 'This article is not here.' })).toBeVisible();
});

test('an unknown article address says so', async ({ page }) => {
  const res = await page.goto('/blogs/no-such-article');
  expect(res?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1, name: 'This article is not here.' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'See all articles' })).toHaveAttribute('href', '/blogs');
});
