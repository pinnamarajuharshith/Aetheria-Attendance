import asyncio
from playwright.async_api import async_playwright

async def run():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        context = await browser.new_context(ignore_https_errors=True)
        page = await context.new_page()
        
        page.on('console', lambda msg: print(f'CONSOLE {msg.type}: {msg.text}'))
        page.on('pageerror', lambda exc: print(f'UNCAUGHT ERROR: {exc}'))

        # Mock login
        await page.add_init_script("""
            window.localStorage.setItem('currentUser', JSON.stringify({ email: 'admin@aetheriatechnologies.com', name: 'Admin', role: 'Super Admin' }));
        """)

        print('Navigating to app...')
        await page.goto('https://localhost:5173', wait_until='networkidle')
        await page.wait_for_timeout(2000)

        # Print sidebar items just to see what's there
        print('Clicking Live Tracking...')
        try:
            await page.click('text="Live Tracking"')
            await page.wait_for_timeout(2000)
            print('Clicked Live Tracking. Any errors above?')
        except Exception as e:
            print(f'Could not click Live Tracking: {e}')

        # Try Teams
        try:
            await page.click('text="Teams"')
            await page.wait_for_timeout(2000)
            print('Clicked Teams.')
        except Exception as e:
            pass

        await browser.close()

asyncio.run(run())
