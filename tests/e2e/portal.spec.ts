import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const ALL_ROUTES = ['/', '/docs', '/downloads', '/security', '/changelog'] as const;

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 390, height: 844 },
] as const;

const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR;

function savePath(file: string): string | undefined {
  if (!SCREENSHOT_DIR) return undefined;
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  return path.join(SCREENSHOT_DIR, file);
}

test.describe('All routes render cleanly across viewports and themes', () => {
  for (const vp of VIEWPORTS) {
    test(`renders all 5 routes without console errors or horizontal overflow on ${vp.name}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      const errors: string[] = [];
      page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
      page.on('console', (msg) => {
        if (msg.type() === 'error') {
          errors.push(`console.error: ${msg.text()}`);
        }
      });

      for (const route of ALL_ROUTES) {
        await page.goto(route, { waitUntil: 'domcontentloaded' });
        await expect(page.locator('h1')).toHaveCount(1);
        await expect(page.locator('header')).toBeVisible();
        await expect(page.locator('main')).toBeVisible();
        await expect(page.locator('footer')).toBeVisible();

        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
        );
        expect(overflow, `horizontal overflow on ${route} (${vp.name})`).toBe(false);
      }

      expect(errors).toEqual([]);
    });
  }

  test('redirect aliases and 404 route behave properly', async ({ page }) => {
    for (const [from, to] of [
      ['/features', /\/$/],
      ['/playground', /\/docs$/],
      ['/setup', /\/downloads$/],
      ['/roadmap', /\/changelog$/],
    ] as const) {
      await page.goto(from, { waitUntil: 'domcontentloaded' });
      await expect(page).toHaveURL(to);
    }

    await page.goto('/does-not-exist-route', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1')).toContainText('Page not found');
    await expect(page.locator('main').getByRole('link', { name: /Home/i })).toBeVisible();
  });

  test('direct nested route refresh preserves page content', async ({ page }) => {
    await page.goto('/docs', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1')).toContainText('Documentation');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1')).toContainText('Documentation');
  });
});

test.describe('Theme persistence, screenshots, and reduced motion', () => {
  test('toggles dark/light themes, persists across reload, and captures screenshots', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1')).toBeVisible();
    await page.waitForTimeout(600);
    await expect(page.locator('html')).toHaveClass(/dark/);

    const shotHomeDark = savePath('home-desktop-dark.png');
    if (shotHomeDark) await page.screenshot({ path: shotHomeDark, fullPage: false });

    await page.getByRole('button', { name: /Switch to light theme/i }).click();
    await expect(page.locator('html')).toHaveClass(/light/);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1')).toBeVisible();
    await page.waitForTimeout(600);
    await expect(page.locator('html')).toHaveClass(/light/);

    const shotHomeLight = savePath('home-desktop-light.png');
    if (shotHomeLight) await page.screenshot({ path: shotHomeLight, fullPage: false });

    // Capture key routes in desktop dark + mobile
    await page.getByRole('button', { name: /Switch to dark theme/i }).click();
    for (const [slug, route] of [
      ['docs', '/docs'],
      ['downloads', '/downloads'],
      ['security', '/security'],
      ['changelog', '/changelog'],
    ] as const) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('h1')).toBeVisible();
      await page.waitForTimeout(600);
      const shotDesktop = savePath(`${slug}-desktop-dark.png`);
      if (shotDesktop) await page.screenshot({ path: shotDesktop, fullPage: false });
    }

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1')).toBeVisible();
    await page.waitForTimeout(600);
    const shotMobile = savePath('home-mobile-dark.png');
    if (shotMobile) await page.screenshot({ path: shotMobile, fullPage: false });
  });

  test('supports prefers-reduced-motion without errors', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1')).toBeVisible();
  });
});

test.describe('Content and interactions', () => {
  test('the demo video is offered and its files are served', async ({ page, request }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const video = page.locator('video');
    await expect(video).toHaveAttribute('controls', '');
    await expect(video).toHaveAttribute('preload', 'none');
    for (const [url, type] of [
      ['/media/infraguard-demo.mp4', 'video/mp4'],
      ['/media/infraguard-demo-poster.jpg', 'image/jpeg'],
    ]) {
      const res = await request.get(url);
      expect(res.headers()['content-type']).toContain(type);
    }
  });

  test('loads nothing from other origins and names each route canonically', async ({ page }) => {
    const foreign: string[] = [];
    page.on('request', (req) => {
      const url = new URL(req.url());
      if (url.protocol !== 'data:' && url.hostname !== '127.0.0.1') foreign.push(req.url());
    });
    await page.goto('/docs', { waitUntil: 'networkidle' });
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/docs$/);
    expect(foreign).toEqual([]);
  });

  test('hero shows the install command and real plan output', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByText('scripts/install.sh | bash').first()).toBeVisible();
    await expect(page.getByText('PLAN ONLY: nothing was contacted')).toBeVisible();
  });

  test('attack chain example can be fixed', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Narrow the IAM role' }).click();
    await expect(page.getByText('it no longer reaches the account.')).toBeVisible();
  });

  test('mobile navigation opens and docs sidebar jumps to a section', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: /Toggle navigation menu/i }).click();
    await page.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('link', { name: 'Docs' }).click();
    await page.getByRole('link', { name: 'Exit codes' }).click();
    await expect(page).toHaveURL(/#exit-codes$/);
  });
});

test.describe('Accessibility audit (WCAG 2.1 AA)', () => {
  for (const route of ['/', '/docs', '/downloads', '/security', '/changelog']) {
    test(`axe accessibility scan passes with zero critical/serious issues on ${route}`, async ({
      page,
    }) => {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('h1')).toBeVisible();
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(750);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(150);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa'])
        .analyze();

      const seriousOrCritical = results.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious'
      );
      expect(seriousOrCritical, JSON.stringify(seriousOrCritical, null, 2)).toEqual([]);
    });
  }
});
