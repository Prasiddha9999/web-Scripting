const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
const fs = require('fs');
const path = require('path');

puppeteer.use(StealthPlugin());

async function scrapeContainerData(containerId) {
  const dataFile = `data/container_${containerId}.json`;
  
  // Create data directory if it doesn't exist
  if (!fs.existsSync('data')) {
    fs.mkdirSync('data');
  }

  // Check if data file already exists
  if (fs.existsSync(dataFile)) {
    console.log(`📁 Reading data from existing file for container: ${containerId}`);
    const savedData = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    return savedData;
  }

  console.log(`🌐 Fetching data from website for container: ${containerId}`);
  const browser = await puppeteer.launch({ headless: true });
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

    await page.type('#Key', containerId);
    await page.click('#btnTosInquiry');

    // Wait for Angular to populate data
    await new Promise(resolve => setTimeout(resolve, 5000));

    // Take a screenshot for debugging
    await page.screenshot({ path: `debug_${containerId}.png`, fullPage: true });
    console.log(`📸 Screenshot saved as debug_${containerId}.png`);

    // Wait for table to appear and extract data
    await page.waitForSelector('.table-responsive', { timeout: 10000 }).catch(() => {
      console.log('Table not found, checking for error messages...');
    });

    // Get debug information first
    const debugInfo = await page.evaluate(() => {
      return {
        title: document.title,
        tableCount: document.querySelectorAll('table').length,
        tableResponsiveCount: document.querySelectorAll('.table-responsive').length,
        pageText: document.body.innerText.substring(0, 1000),
        hasContainerID: document.body.innerText.includes('CAIU6800532'),
        url: window.location.href
      };
    });

    console.log('=== PAGE DEBUG INFO ===');
    console.log('Page title:', debugInfo.title);
    console.log('URL:', debugInfo.url);
    console.log('Tables found:', debugInfo.tableCount);
    console.log('Table-responsive elements:', debugInfo.tableResponsiveCount);
    console.log('Container ID in page:', debugInfo.hasContainerID);
    console.log('Page content preview:', debugInfo.pageText);

    // Extract headers and rows with better error handling
    const result = await page.evaluate(() => {
      // Try multiple table selectors
      let table = document.querySelector('.table-responsive');
      if (!table) {
        table = document.querySelector('table');
      }
      if (!table) {
        table = document.querySelector('.table');
      }

      if (!table) {
        return [];
      }

      // Try different header selectors - filter out sorting elements
      let headers = Array.from(document.querySelectorAll('.table-responsive thead th')).map(th => {
        // Remove sorting indicators and get clean text
        let text = th.innerText.trim();
        // Remove common sorting text
        text = text.replace(/Most|Least/g, '').trim();
        return text;
      }).filter(h => h.length > 0);

      if (headers.length === 0) {
        headers = Array.from(document.querySelectorAll('thead th')).map(th => {
          let text = th.innerText.trim();
          text = text.replace(/Most|Least/g, '').trim();
          return text;
        }).filter(h => h.length > 0);
      }

      if (headers.length === 0) {
        headers = Array.from(document.querySelectorAll('th')).map(th => {
          let text = th.innerText.trim();
          text = text.replace(/Most|Least/g, '').trim();
          return text;
        }).filter(h => h.length > 0);
      }

      // Try different row selectors - skip header rows and sorting rows
      let rows = Array.from(document.querySelectorAll('.table-responsive tbody tr')).map(tr => {
        const cells = Array.from(tr.querySelectorAll('td')).map(td => td.innerText.trim());
        // Skip rows that contain only sorting indicators
        if (cells.length > 0 && !cells.every(cell => cell === 'Most' || cell === 'Least' || cell === '')) {
          return cells;
        }
        return null;
      }).filter(row => row !== null);

      if (rows.length === 0) {
        rows = Array.from(document.querySelectorAll('tbody tr')).map(tr => {
          const cells = Array.from(tr.querySelectorAll('td')).map(td => td.innerText.trim());
          if (cells.length > 0 && !cells.every(cell => cell === 'Most' || cell === 'Least' || cell === '')) {
            return cells;
          }
          return null;
        }).filter(row => row !== null);
      }

      if (rows.length === 0) {
        rows = Array.from(document.querySelectorAll('tr')).map(tr => {
          const cells = Array.from(tr.querySelectorAll('td')).map(td => td.innerText.trim());
          if (cells.length > 0 && !cells.every(cell => cell === 'Most' || cell === 'Least' || cell === '')) {
            return cells;
          }
          return null;
        }).filter(row => row !== null);
      }

      console.log('Headers found:', headers);
      console.log('Rows found:', rows.length);
      console.log('Sample row:', rows[0]);

      if (headers.length === 0 || rows.length === 0) {
        return [];
      }

      return rows.map(row => {
        const obj = {};
        headers.forEach((header, i) => {
          obj[header] = row[i] || '';
        });
        return obj;
      });
    });

    console.log(`📊 Extracted ${result.length} records for container: ${containerId}`);

    // Save data to JSON file
    if (result.length > 0) {
      fs.writeFileSync(dataFile, JSON.stringify(result, null, 2));
      console.log(`💾 Data saved to ${dataFile}`);
    }

    await browser.close();
    return result;

  } catch (error) {
    await browser.close();
    throw error;
  }
}

module.exports = { scrapeContainerData };
