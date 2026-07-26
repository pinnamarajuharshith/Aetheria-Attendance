const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ ignoreHTTPSErrors: true });
  const page = await context.newPage();
  
  page.on('response', response => {
    if (response.url().includes('/api/query')) {
      response.text().then(text => console.log('API RESPONSE:', text)).catch(e => console.log('ERR read response'));
    }
  });
  
  console.log('Navigating to app...');
  await page.goto('https://localhost:5173', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  
  console.log('Logging in...');
  await page.fill('input[type="email"]', 'admin@aetheriatechnologies.com');
  await page.fill('input[type="password"]', 'password123');
  await page.click('button[type="submit"]');
  await page.waitForTimeout(3000);
  
  console.log('Navigating to Teams...');
  await page.click('text="Teams"');
  await page.waitForTimeout(2000);
  
  const testTeamName = 'Test Team ' + Date.now();
  console.log('Adding team: ' + testTeamName);
  
  await page.click('button:has-text("Add")');
  await page.waitForTimeout(1000);
  
  await page.fill('input[name="name"]', testTeamName);
  await page.click('button:has-text("Save")');
  await page.waitForTimeout(3000);
  
  await browser.close();
})();
