import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const ALL_ROUTES = [
  '/',
  '/features',
  '/architecture',
  '/use-cases',
  '/integrations',
  '/docs',
  '/playground',
  '/downloads',
  '/roadmap',
  '/security',
  '/changelog',
] as const;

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
    test(`renders all 11 routes without console errors or horizontal overflow on ${vp.name}`, async ({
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
    await page.goto('/simulator', { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(/\/playground$/);

    await page.goto('/setup', { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(/\/downloads$/);

    await page.goto('/verification', { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(/\/roadmap$/);

    await page.goto('/does-not-exist-route', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1')).toContainText('Page not found');
    await expect(page.locator('main').getByRole('link', { name: /Home/i })).toBeVisible();
  });

  test('direct nested route refresh preserves page content', async ({ page }) => {
    await page.goto('/architecture', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1')).toContainText('Security-First Architecture Explorer');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1')).toContainText('Security-First Architecture Explorer');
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
      ['architecture', '/architecture'],
      ['playground', '/playground'],
      ['downloads', '/downloads'],
      ['docs', '/docs'],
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

test.describe('Interactive features and playground security isolation', () => {
  test('hero CLI tabs and refusal example work without presenting refuse as a command', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.getByRole('tab', { name: 'plan', exact: true }).click();
    await expect(page.getByText('PLAN ONLY: nothing was contacted')).toBeVisible();

    await page.getByRole('tab', { name: 'audit', exact: true }).click();
    await expect(page.getByText(/NETGUARD \+ SANDBOX/)).toBeVisible();

    await page.getByRole('button', { name: 'Refusal example' }).click();
    await expect(page.getByText('B7 REFUSAL EXAMPLE')).toBeVisible();
    await expect(page.getByText(/EXIT 6/)).toBeVisible();
  });

  test('roadmap shows complete CLI status and playground supports cloud/k8s presets', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/roadmap', { waitUntil: 'domcontentloaded' });
    await expect(page.getByText('100% CLI', { exact: true })).toBeVisible();
    await expect(page.getByText(/M6 Run-to-Run State Diff/)).toBeVisible();

    await page.goto('/playground', { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: /M7 AWS Read-Only/i }).click();
    await expect(page.getByText('[dns, tls, aws-iam]')).toBeVisible();
  });

  test('attack path visualizer applies chokepoint and isolates downstream risks', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: /Apply Fix:/i }).click();
    await expect(page.getByText(/downstream hops isolated immediately/i)).toBeVisible();
  });

  test('landing topology toggle, platform pillars, role tabs, and agent view work', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    await page.getByRole('tab', { name: 'Without InfraGuard', exact: true }).click();
    await expect(page.getByText('WARN=UNCONTAINED_PATH')).toBeVisible();
    await page.getByRole('tab', { name: 'With InfraGuard', exact: true }).click();
    await expect(page.getByText('DECISION=ALLOW_PINNED')).toBeVisible();

    await page.getByRole('tab', { name: /CONTAINED EGRESS & SANDBOX/i }).click();
    await expect(page.getByText('R1–R3 CONTAINMENT')).toBeVisible();

    await page.getByRole('tab', { name: 'Cloud & K8s', exact: true }).click();
    await expect(page.getByText('None (JSON)')).toBeVisible();

    await page.getByRole('button', { name: /Agent \/ llms\.txt/i }).click();
    await expect(page.getByRole('heading', { name: 'InfraGuard Agent Specification' })).toBeVisible();
    await expect(page.locator('h1')).toHaveCount(1);

    await page.getByRole('button', { name: 'Human View', exact: true }).click();
    await expect(page.getByRole('heading', { name: /Find the path\./i })).toBeVisible();
  });

  test('product dropdown and mobile navigation work', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Product', exact: true }).click();
    await expect(
      page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('link', { name: /Integrations/i })
    ).toBeVisible();
    await page.keyboard.press('Escape');

    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: /Toggle navigation menu/i }).click();
    await expect(page.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('link', { name: 'Architecture' })).toBeVisible();
  });

  test('infrastructure explorer and architecture explorer switch categories', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.getByRole('tab', { name: /Kubernetes Clusters/i }).click();
    await expect(page.getByText(/Privileged containers, hostPath mounts/i)).toBeVisible();

    await page.goto('/architecture', { waitUntil: 'domcontentloaded' });
    await page.getByRole('tab', { name: /Guarded Native Network Layer/i }).click();
    await expect(page.getByText(/DNS rebinding protection/i)).toBeVisible();
  });

  test('playground validates inputs locally and sends zero external network requests', async ({
    page,
  }) => {
    const outboundTargets: string[] = [];
    page.on('request', (req) => {
      const url = req.url();
      if (!url.startsWith('http://127.0.0.1:4173') && !url.startsWith('https://fonts.')) {
        outboundTargets.push(url);
      }
    });

    await page.goto('/playground', { waitUntil: 'domcontentloaded' });
    await page.getByLabel('scope.domains (comma-separated canonical hostnames)').fill(
      'ssrf-check.internal.invalid'
    );
    await page.getByRole('button', { name: /Test: IMDS SSRF/i }).click();
    await expect(page.getByText(/address is a blocked cloud endpoint/i).first()).toBeVisible();

    await page.getByLabel('assessment.activity').selectOption('active');
    await expect(page.getByLabel('authorization.grants_file')).toBeVisible();
    await page.getByLabel('authorization.grants_file').fill('');
    await expect(page.getByText(/requires safe grants_file/i).first()).toBeVisible();

    await page.getByRole('button', { name: /Public Baseline/i }).click();
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: /Export YAML/i }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('example-audit.yaml');

    expect(outboundTargets).toEqual([]);
  });

  test('downloads portal shows provenance and docs sidebar navigates sections', async ({
    page,
  }) => {
    await page.goto('/downloads', { waitUntil: 'domcontentloaded' });
    await page.getByRole('tab', { name: /M1-A Legacy Snapshot/i }).click();
    await expect(page.getByText('Explicitly unsigned archive snapshot')).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Historical reference only' })).toBeVisible();

    await page.goto('/docs', { waitUntil: 'domcontentloaded' });
    await page.getByRole('link', { name: /Trusted Directories \(ADR-0012\)/i }).click();
    await expect(page).toHaveURL(/#trusted-dirs$/);
  });
});

test.describe('Accessibility audit (WCAG 2.1 AA)', () => {
  for (const route of ['/', '/architecture', '/playground', '/downloads', '/docs', '/security']) {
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
