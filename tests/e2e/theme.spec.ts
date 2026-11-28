import { expect, test, type Page } from '@playwright/test';

const mStorageKey = 'kanvaskit:theme';
const mDarkWorkspace = [6, 10, 26];
const mLightWorkspace = [231, 233, 242];

async function readWorkspacePixel(page: Page): Promise<number[] | null> {
  return page.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>('[data-kanvaskit-canvas] canvas');
    const context = canvas?.getContext('2d');
    if (!context) return null;
    const pixel = context.getImageData(5, 5, 1, 1).data;
    return [pixel[0] ?? -1, pixel[1] ?? -1, pixel[2] ?? -1];
  });
}

test('follows the system colour scheme by default', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await expect(html).toHaveAttribute('data-theme-mode', 'system');
});

test('remembers the chosen theme across reloads', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await page.getByRole('radio', { name: 'Dark theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('radio', { name: 'Dark theme' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
});

test('applies the stored theme before the app stylesheet and bundle load (no flash)', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.addInitScript((storageKey: string) => {
    const w = window as unknown as { __themeAtFirstAsset?: string };
    try {
      window.localStorage.setItem(storageKey, 'dark');
    } catch {
      // Storage can be blocked; the assertion below will then fail visibly.
    }
    const assetSelector = 'link[rel="stylesheet"], script[type="module"]';
    const capture = () => {
      if (w.__themeAtFirstAsset !== undefined) return;
      w.__themeAtFirstAsset = document.documentElement.getAttribute('data-theme') ?? '';
    };
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of Array.from(record.addedNodes)) {
          if (!(node instanceof Element)) continue;
          if (node.matches(assetSelector) || node.querySelector(assetSelector)) {
            capture();
            observer.disconnect();
            return;
          }
        }
      }
    });
    observer.observe(document, { childList: true, subtree: true });
    document.addEventListener('DOMContentLoaded', () => {
      if (w.__themeAtFirstAsset === undefined && document.querySelector(assetSelector)) {
        capture();
        observer.disconnect();
      }
    });
  }, mStorageKey);

  await page.goto('/');
  await expect
    .poll(() =>
      page.evaluate(
        () => (window as unknown as { __themeAtFirstAsset?: string }).__themeAtFirstAsset,
      ),
    )
    .toBe('dark');
});

test('workspace canvas follows the theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await page.waitForSelector('[data-kanvaskit-canvas] canvas');

  await expect.poll(() => readWorkspacePixel(page)).toEqual(mDarkWorkspace);

  await page.getByRole('radio', { name: 'Light theme' }).click();
  await page.waitForTimeout(200);
  await expect.poll(() => readWorkspacePixel(page)).toEqual(mLightWorkspace);
});
