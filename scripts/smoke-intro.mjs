import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true });
const viewports = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
];

try {
  for (const viewport of viewports) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      reducedMotion: 'no-preference',
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));

    await page.goto('http://127.0.0.1:4173', { waitUntil: 'domcontentloaded' });
    const intro = page.locator('.hir-ignition');
    await intro.waitFor({ state: 'visible', timeout: 15000 });
    await page.locator('.hir-ignition-logo .hir-logo').waitFor({ state: 'visible' });
    await page.getByText('HAROON IBN RASHEED', { exact: true }).waitFor({ state: 'visible' });
    await page.getByRole('button', { name: /skip intro/i }).waitFor({ state: 'visible' });

    await page.waitForTimeout(4900);
    if (await intro.count() !== 0) {
      throw new Error(`${viewport.name}: intro did not dismiss after 4.5 seconds`);
    }
    const introLock = await page.evaluate(() =>
      document.documentElement.classList.contains('hir-intro-active')
    );
    if (introLock) throw new Error(`${viewport.name}: intro scroll lock was not removed`);
    if (errors.length) throw new Error(`${viewport.name}: browser errors: ${errors.join('; ')}`);

    console.log(`PASS ${viewport.name} ${viewport.width}x${viewport.height}: logo, signature, skip control and automatic website reveal`);
    await context.close();
  }
} finally {
  await browser.close();
}
