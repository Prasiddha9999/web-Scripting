const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
const moment = require('moment-timezone');

puppeteer.use(StealthPlugin());

const getdata = async () => {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();

  try {
    await page.goto('https://www.pnct.net/TosInquiry', {
      waitUntil: 'networkidle2',
      timeout: 60000
    });

    // Set hidden input values for inquiry type and clear key
    await page.evaluate(() => {
      document.querySelector('#InquiryType').value = 'ContainerAvailabilityByCntr';
      document.querySelector('#Key').value = '';
    });

    // Type your container number here
    const containerNumber = 'GAOU7044911';
    await page.type('#Key', containerNumber);

    // Click the inquiry button
    await page.click('#btnTosInquiry');

    // Wait for Angular to populate data
    await new Promise(resolve => setTimeout(resolve, 5000));

    // Extract headers and rows from table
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

    // If no data found, print null and exit
    if (result.length === 0) {
      console.log("null");
      await browser.close();
      return;
    }

    // Convert "Last Free Day" to ISO with timezone if present
    const formattedResult = result.map(row => {
      if (row["Last Free Day"]) {
        row["Last Free Day"] = moment.tz(row["Last Free Day"], 'MM/DD/YYYY', 'America/New_York').toISOString();
      }
      return row;
    });

    // Print final JSON result
    console.log(JSON.stringify(formattedResult, null, 2));

  } catch (err) {
    console.error('Error:', err.message);
    console.log("null");
  }

  await browser.close();
};

// Export the function so it can be imported elsewhere
module.exports = getdata;

// If this file is run directly, call getdata()
if (require.main === module) {
  getdata();
}
