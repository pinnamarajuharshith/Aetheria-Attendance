const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ ignoreHTTPSErrors: true });
  const page = await context.newPage();
  
  page.on('console', msg => console.log(`CONSOLE ${msg.type()}: ${msg.text()}`));
  page.on('pageerror', exc => console.log(`UNCAUGHT ERROR: ${exc}`));
  
  await page.addInitScript(() => {
    window.localStorage.setItem('currentUser', JSON.stringify({ email: 'admin@aetheriatechnologies.com', name: 'Admin', role: 'Super Admin' }));
    window.localStorage.setItem('mock_supabase_user', JSON.stringify({ email: 'admin@aetheriatechnologies.com', id: '123' }));
  });
  
  console.log('Navigating to app...');
  await page.goto('https://localhost:5173', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  
  console.log('Clicking Live Tracking...');
  try {
    await page.click('text="Live Tracking"', { timeout: 5000 });
    await page.waitForTimeout(2000);
    console.log('Clicked Live Tracking. Any errors above?');
  } catch (e) {
    console.log(`Could not click Live Tracking: ${e.message}`);
  }
  
  console.log('Clicking Teams...');
  try {
    await page.click('text="Teams"', { timeout: 5000 });
    await page.waitForTimeout(2000);
    console.log('Clicked Teams.');
  } catch (e) {
    console.log(`Could not click Teams: ${e.message}`);
  }
  
  await browser.close();
})();
