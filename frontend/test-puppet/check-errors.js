const puppeteer = require('puppeteer');

(async () => {
    console.log('Launching browser...');
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    
    page.on('console', msg => console.log('PAGE LOG:', msg.text()));
    page.on('pageerror', error => console.log('PAGE ERROR:', error.message));
    page.on('requestfailed', request =>
      console.log('REQUEST FAILED:', request.url(), request.failure()?.errorText)
    );

    console.log('Navigating to http://localhost:3001...');
    try {
        await page.goto('http://localhost:3001', { waitUntil: 'networkidle2' });
        console.log('Page loaded. Wait a second...');
        await new Promise(r => setTimeout(r, 2000));
    } catch (e) {
        console.log('Navigation error:', e);
    }
    
    await browser.close();
    console.log('Done.');
})();
