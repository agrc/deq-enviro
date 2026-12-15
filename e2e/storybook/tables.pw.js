import { expect, test } from '@playwright/test';
import { mockFirebase } from '../fixtures/firebase.js';

async function openStory(page, id) {
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.origin === 'http://127.0.0.1:6006') {
      return route.continue();
    }

    const firebaseResponse = mockFirebase(route, url);
    if (firebaseResponse) return firebaseResponse;

    return route.abort();
  });
  await page.addInitScript(() => {
    let channel;
    Object.defineProperty(window, '__STORYBOOK_ADDONS_CHANNEL__', {
      configurable: true,
      get: () => channel,
      set: (value) => {
        channel = value;
        value?.on('storyFinished', (result) => {
          window.__e2eStoryResult = result;
        });
        value?.on('playFunctionThrewException', (error) => {
          window.__e2ePlayError = error;
        });
      },
    });
  });
  await page.goto(`/iframe.html?id=${id}&viewMode=story`);
  await expect
    .poll(() => page.evaluate(() => window.__e2eStoryResult?.storyId))
    .toBe(id);
  const { result, error } = await page.evaluate(() => ({
    result: window.__e2eStoryResult,
    error: window.__e2ePlayError,
  }));
  expect(result.status, JSON.stringify(error ?? result)).toBe('success');
}

test('Table sorts visible rows and hides the ID column', async ({ page }) => {
  await openStory(page, 'utah-design-system-table--sorting-and-visibility');
  await expect(page.getByRole('columnheader', { name: 'ID' })).toHaveCount(0);
  await expect(page.getByRole('row').locator('td')).toHaveText([
    'Site 10',
    'Site 2',
    'Site 1',
  ]);
});

test('SimpleTable renders its headers and rows', async ({ page }) => {
  await openStory(page, 'utah-design-system-simpletable--default');
  await expect(
    page.getByRole('columnheader', { name: 'FACILITYID' }),
  ).toBeVisible();
  await expect(page.getByRole('row')).toHaveCount(8);
  await expect(page.getByRole('cell', { name: '2697' })).toHaveCount(7);
});

test('SimpleTable can hide headers', async ({ page }) => {
  await openStory(page, 'utah-design-system-simpletable--hidden-headers');
  await expect(page.getByRole('columnheader')).toHaveCount(0);
  await expect(
    page.getByRole('cell', { name: 'Example facility' }),
  ).toBeVisible();
});
