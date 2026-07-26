const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ ignoreHTTPSErrors: true });
  const page = await context.newPage();
  page.on('console', msg => console.log(`CONSOLE ${msg.type()}: ${msg.text()}`));
  page.on('pageerror', exc => console.log(`UNCAUGHT ERROR: ${exc}`));
  await page.addInitScript(() => {
    window.localStorage.setItem('currentUser', JSON.stringify({ email: 'admin@aetheriatechnologies.com', name: 'Admin', role: 'Super Admin' }));
  });
  await page.goto('https://localhost:5173', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  const rootHtml = await page.evaluate(() => document.getElementById('root')?.innerHTML || 'NO ROOT ELEMENT');
  console.log('--- ROOT HTML Start ---');
  console.log(rootHtml.slice(0, 2000));
  console.log('--- ROOT HTML End ---');
  await browser.close();
})();
