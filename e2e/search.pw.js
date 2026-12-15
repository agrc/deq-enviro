import { expect, test } from '@playwright/test';
import { mockFirebase } from './fixtures/firebase.js';
import { extent, features, layer } from './fixtures/water-facilities.js';

test('searches a layer and displays its results', async ({ page }) => {
  const queryTypes = [];
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.origin === 'http://127.0.0.1:4173') {
      return route.continue();
    }

    const translation = url.pathname.match(
      /^\/[\d.]+\/map-components\/assets\/([\w-]+\/t9n\/messages\.en\.json)$/,
    );
    if (url.hostname === 'js.arcgis.com' && translation) {
      return route.fulfill({
        path: `node_modules/@arcgis/map-components/dist/cdn/assets/${translation[1]}`,
      });
    }

    const firebaseResponse = mockFirebase(route, url);
    if (firebaseResponse) return firebaseResponse;

    if (
      url.pathname.includes(
        '/Utah_DDW_Public_Water_System_Sources/FeatureServer/0',
      )
    ) {
      if (url.pathname.endsWith('/query')) {
        const params = new URLSearchParams(
          route.request().postData() || url.search,
        );
        queryTypes.push(
          params.get('returnExtentOnly') === 'true' ? 'extent' : 'features',
        );
        return route.fulfill({
          json:
            params.get('returnExtentOnly') === 'true'
              ? { count: 1, extent }
              : features,
        });
      }

      return route.fulfill({ json: layer });
    }

    return route.abort();
  });

  await page.goto('/');
  await page.getByRole('button', { name: 'Drinking Water' }).click();
  await page
    .getByRole('checkbox', { name: 'Public Water System Facilities' })
    .check();
  await page.getByRole('button', { name: 'Search 1 Layer' }).click();
  await expect(
    page.getByRole('heading', { name: 'Search Results' }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'toggle results' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'toggle results' }).click();
  await expect(page.getByText('Example Spring')).toBeVisible();
  expect(queryTypes).toContain('extent');
  expect(queryTypes).toContain('features');
});
