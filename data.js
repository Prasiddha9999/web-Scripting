const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteer.use(StealthPlugin());
(async () => {
  const browser = await puppeteer.launch({ headless: true }); // run in headless mode
  const page = await browser.newPage();
  try {
    await page.goto('https://www.pnct.net/TosInquiry', {
      waitUntil: 'networkidle2',
      timeout: 60000
    });
    // Set hidden input values
    await page.evaluate(() => {
      document.querySelector('#InquiryType').value = 'ContainerAvailabilityByCntr';
      document.querySelector('#Key').value = '';
    });
    await page.type('#Key', 'CAIU6800532');
    await page.click('#btnTosInquiry');
    // Wait for Angular to populate data
    await new Promise(resolve => setTimeout(resolve, 5000));
    // Extract headers and rows
    const result = await page.evaluate(() => {
      const headers = Array.from(document.querySelectorAll('.table-responsive thead th')).map(th => th.innerText.trim());
      const rows = Array.from(document.querySelectorAll('.table-responsive tbody tr')).map(tr =>
        Array.from(tr.querySelectorAll('td')).map(td => td.innerText.trim())
      );
      return rows.map(row => {
        const obj = {};
        headers.forEach((header, i) => {
          obj[header] = row[i] || '';
        });
        return obj;
      });
    });
<<<<<<< HEAD
=======
    
>>>>>>> 1c9603f (Add data.js file to check using pupeteer only)
    // Print result as JSON
    if (result.length > 0) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      console.log('[]');
    }
  } catch (err) {
    console.error('Error:', err.message);
  }
  await browser.close();
})();