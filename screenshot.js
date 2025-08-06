const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();

  await page.setViewport({ width: 1280, height: 1024 });
  await page.setUserAgent('Mozilla/5.0');

  // Go to the website
  await page.goto('https://regmicode.com', {
    waitUntil: 'domcontentloaded', // start with basic DOM loaded
    timeout: 0
  });

  // Scroll slowly to bottom to load lazy content (like images, projects)
  await page.evaluate(async () => {
    await new Promise(resolve => {
      let scrollTop = 0;
      const scrollStep = 250;
      const scrollInterval = setInterval(() => {
        window.scrollBy(0, scrollStep);
        scrollTop += scrollStep;
        if (scrollTop >= document.body.scrollHeight) {
          clearInterval(scrollInterval);
          resolve();
        }
      }, 200); // smooth scroll
    });
  });

  // Optional: wait for project section to load (update selector as needed)
  try {
    await page.waitForSelector('.project', { timeout: 5000 });
  } catch (err) {
    console.warn('⚠️ Project section not detected. Screenshot might be incomplete.');
  }

  // Final screenshot
  await page.screenshot({ path: 'regmicode_full.png', fullPage: true });

  console.log('✅ Screenshot saved: regmicode_full.png');

  await browser.close();
})();
