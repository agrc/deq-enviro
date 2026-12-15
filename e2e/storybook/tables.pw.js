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

test('Table virtualizes rows while scrolling to the end and back', async ({
  page,
}) => {
  await openStory(page, 'utah-design-system-table--virtualized-rows');
  const table = page.getByRole('table', { name: 'Virtualized rows' });
  const scroller = table.locator('..');
  const rows = table
    .locator('tbody tr')
    .filter({ has: page.locator('td[title]') });

  await expect(
    table.getByRole('cell', { name: 'Site 1', exact: true }),
  ).toBeVisible();
  expect(await rows.count()).toBeLessThan(100);

  await scroller.evaluate((element) => {
    element.scrollTop = element.scrollHeight / 2;
  });
  await expect
    .poll(async () => {
      const titles = await rows.locator('td[title]').allTextContents();
      return titles.some((title) => {
        const index = Number(title.replace('Site ', ''));
        return index > 100 && index < 900;
      });
    })
    .toBe(true);

  await scroller.evaluate((element) => {
    element.scrollTop = element.scrollHeight;
  });
  await expect(
    table.getByRole('cell', { name: 'Site 1000', exact: true }),
  ).toBeVisible();
  await expect(
    table.getByRole('cell', { name: 'Site 1', exact: true }),
  ).toHaveCount(0);
  expect(await rows.count()).toBeLessThan(100);

  await scroller.evaluate((element) => {
    element.scrollTop = 0;
  });
  await expect(
    table.getByRole('cell', { name: 'Site 1', exact: true }),
  ).toBeVisible();
});

test('Table renders an empty result set', async ({ page }) => {
  await openStory(page, 'utah-design-system-table--empty');
  await expect(page.getByRole('table', { name: 'Empty table' })).toBeVisible();
  await expect(page.getByRole('cell')).toHaveCount(0);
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
