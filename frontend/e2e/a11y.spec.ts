import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/** WCAG 2.2 A and AA, plus best practice. The v1 site passed with no violations; so must this one. */
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

const PAGES = ['/', '/solutions', '/ai-dlc', '/services', '/decision-grade', '/about', '/contact', '/privacy', '/no-such-page'];
const TOOL_SCREENS = ['triage', 'frame', 'score', 'value', 'readiness', 'safeguards', 'brief'];

for (const path of PAGES) {
  test(`no accessibility violations on ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
}

for (const view of TOOL_SCREENS) {
  test(`no accessibility violations on the Decision Grade ${view} step`, async ({ page }) => {
    await page.goto(`/decision-grade#sample=priorauth&view=${view}`);
    await expect(page.locator('.dg-main .sheet, .dg-main .brief').first()).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
}
