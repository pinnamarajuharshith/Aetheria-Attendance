const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ ignoreHTTPSErrors: true });
  const page = await context.newPage();
  
  page.on('console', msg => console.log(`CONSOLE ${msg.type()}: ${msg.text()}`));
  page.on('pageerror', exc => console.log(`UNCAUGHT ERROR: ${exc}`));
  
  console.log('Navigating to app...');
  await page.goto('https://localhost:5173', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  
  console.log('Logging in...');
  await page.fill('input[type="email"]', 'admin@aetheriatechnologies.com');
  await page.fill('input[type="password"]', 'password123');
  await page.click('button[type="submit"]');
  
  await page.waitForTimeout(3000);
  
  console.log('Clicking Attendance...');
  try {
    await page.click('text="Attendance"', { timeout: 5000 });
    await page.waitForTimeout(3000);
    console.log('Clicked Attendance.');
  } catch (e) {
    console.log(`Could not click Attendance: ${e.message}`);
  }
  
  await browser.close();
})();
