const puppeteer = require('puppeteer');

const getrasifal = async () => {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();

  try {
    await page.goto('https://www.hamropatro.com/rashifal', {
      waitUntil: 'networkidle2',
      timeout: 60000
    });

    await page.waitForSelector('#rashifal .item');

    const rashifal = await page.evaluate(() => {
      const baseUrl = 'https://www.hamropatro.com/';
      const items = Array.from(document.querySelectorAll('#rashifal .item'));

      return items.map(item => {
        const sign = item.querySelector('h3')?.innerText?.trim() || '';
        const image = baseUrl + (item.querySelector('img')?.getAttribute('src') || '');
        const link = baseUrl + (item.parentElement?.getAttribute('href') || '');
        const description = item.querySelector('.desc p')?.innerText?.trim() || '';

        return { sign, image, link, description };
      });
    });

    return rashifal;
  } catch (err) {
    console.error('Error:', err.message);
    return [];
  } finally {
    await browser.close();
  }
};

module.exports =  getrasifal ;
