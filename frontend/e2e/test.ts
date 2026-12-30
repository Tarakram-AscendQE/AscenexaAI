import { test as base } from '@playwright/test';

export { expect, type Page } from '@playwright/test';

/**
 * Every page loads Google Tag Manager (index.html). Tests answer Google's addresses themselves, so they
 * need no network and send nothing to Google; the browser still checks each address against the CSP.
 * `googleRequests` lists what was asked for.
 */
export const test = base.extend<{ googleRequests: string[] }>({
  googleRequests: [
    async ({ page }, use) => {
      const requests: string[] = [];
      await page.route(/^https:\/\/[^/]*(googletagmanager|google-analytics|analytics\.google|doubleclick|google)\.(com|net)\//, (route) => {
        requests.push(route.request().url());
        return route.fulfill({ contentType: 'text/javascript', body: '' });
      });
      await use(requests);
    },
    { auto: true },
  ],
});
