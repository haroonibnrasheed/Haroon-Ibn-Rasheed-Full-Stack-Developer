import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true });
const base = 'http://127.0.0.1:4173/Haroon-Ibn-Rasheed-Full-Stack-Developer';

try {
  for (const viewport of [
    { name: 'desktop', width: 1440, height: 900 },
    { name: 'mobile', width: 390, height: 844 },
  ]) {
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));

    const accountResponse = await page.goto(`${base}/account/`, { waitUntil: 'domcontentloaded' });
    if (!accountResponse || accountResponse.status() !== 200) {
      throw new Error(`${viewport.name}: account route returned HTTP ${accountResponse?.status() ?? 'no response'}`);
    }
    const accountRobots = await page.locator('meta[name="robots"]').getAttribute('content');
    if (!accountRobots?.includes('noindex')) {
      throw new Error(`${viewport.name}: account route is not marked noindex`);
    }
    await page.getByRole('heading', { name: 'Welcome back.' }).waitFor({ state: 'visible', timeout: 15000 });
    await page.getByRole('tab', { name: 'Log in', exact: true }).waitFor({ state: 'visible' });
    await page.getByRole('tab', { name: 'Sign up', exact: true }).click();
    await page.getByRole('heading', { name: 'Create your account.' }).waitFor({ state: 'visible' });
    await page.getByLabel('Confirm password').waitFor({ state: 'visible' });
    await page.getByRole('tab', { name: 'Log in', exact: true }).click();
    await page.getByRole('button', { name: 'Forgot password?' }).click();
    await page.getByRole('heading', { name: 'Reset your password.' }).waitFor({ state: 'visible' });
    await page.getByRole('button', { name: 'Back to login' }).click();
    await page.getByRole('heading', { name: 'Welcome back.' }).waitFor({ state: 'visible' });

        const adminResponse = await page.goto(`${base}/admin/`, { waitUntil: 'domcontentloaded' });
    if (!adminResponse || adminResponse.status() !== 200) {
      throw new Error(`${viewport.name}: admin route returned HTTP ${adminResponse?.status() ?? 'no response'}`);
    }
    const adminRobots = await page.locator('meta[name="robots"]').getAttribute('content');
    if (!adminRobots?.includes('noindex')) {
      throw new Error(`${viewport.name}: admin route is not marked noindex`);
    }

    await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
    const footerAccount = page.locator('.footer-account-link');
    await footerAccount.waitFor({ state: 'attached', timeout: 15000 });
    const footerHref = await footerAccount.getAttribute('href');
    if (!footerHref?.endsWith('/account/')) {
      throw new Error(`${viewport.name}: footer account link does not point to /account/`);
    }
    if (pageErrors.length) throw new Error(`${viewport.name}: ${pageErrors.join('; ')}`);

    console.log(`PASS ${viewport.name} ${viewport.width}x${viewport.height}: account route, login/signup/forgot-password UI and footer link`);
    await context.close();
  }
} finally {
  await browser.close();
}
