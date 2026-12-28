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
    await page.locator('.hir-ignition-waiting-logo .hir-logo').waitFor({ state: 'visible' });
    await page.getByText('CLICK OR TAP ANYWHERE TO BEGIN', { exact: true }).waitFor({ state: 'visible' });
    await page.getByRole('button', { name: /skip intro/i }).waitFor({ state: 'visible' });

    // Real pointer input grants playback permission in browsers that block autoplay.
    await intro.click({ position: { x: 24, y: 24 } });
    await page.locator('.hir-ignition.is-playing .hir-ignition-logo .hir-logo').waitFor({ state: 'visible' });
    await page.getByText('HAROON IBN RASHEED', { exact: true }).waitFor({ state: 'visible' });

    await page.waitForTimeout(4900);
    if (await intro.count() !== 0) {
      throw new Error(`${viewport.name}: intro did not dismiss after synced audio playback`);
    }
    const introLock = await page.evaluate(() =>
      document.documentElement.classList.contains('hir-intro-active')
    );
    if (introLock) throw new Error(`${viewport.name}: intro scroll lock was not removed`);
    if (errors.length) throw new Error(`${viewport.name}: browser errors: ${errors.join('; ')}`);

    console.log(`PASS ${viewport.name} ${viewport.width}x${viewport.height}: gesture-started logo/audio intro and automatic website reveal`);
    await context.close();
  }
} finally {
  await browser.close();
}
