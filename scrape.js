const axios = require('axios');
const cheerio = require('cheerio');
const { Cluster } = require('puppeteer-cluster');

// 🔹 Scrape using axios + cheerio for basic static HTML
async function scrapeWithAxios(url) {
  try {
    const response = await axios.get(url);
    const $ = cheerio.load(response.data);

    console.log('\n[Axios + Cheerio] 🔎 Scraping:', url);
    $('h1, h2, h3').each((_, el) => {
      console.log('🔹', $(el).text().trim());
    });

    $('a').each((_, el) => {
      console.log('🔗', $(el).text().trim(), '->', $(el).attr('href'));
    });
  } catch (error) {
    console.error('❌ Axios failed:', error.message);
  }
}

// 🔹 Scrape using puppeteer-cluster for dynamic JS-rendered content
async function scrapeWithPuppeteerCluster(urls) {
  const cluster = await Cluster.launch({
    concurrency: Cluster.CONCURRENCY_PAGE,
    maxConcurrency: 2,
    puppeteerOptions: {
      headless: true,
    },
  });

  await cluster.task(async ({ page, data: url }) => {
    await page.goto(url, { waitUntil: 'networkidle2' });
    const html = await page.content();
    const $ = cheerio.load(html);

    console.log('\n[Puppeteer Cluster] 🔎 Scraping:', url);
    $('h1, h2, h3').each((_, el) => {
      console.log('🔹', $(el).text().trim());
    });

    $('a').each((_, el) => {
      const text = $(el).text().trim();
      const href = $(el).attr('href');
      console.log('🔗', text, '->', href);
    });
  });

  for (const url of urls) {
    await cluster.queue(url);
  }

  await cluster.idle();
  await cluster.close();
}

// 🔸 Main Runner
(async () => {
  const targetUrl = 'https://regmicode.com';

  // 1. Scrape with axios + cheerio (faster if content is static)
  await scrapeWithAxios(targetUrl);

  // 2. Scrape with puppeteer-cluster (in case content is JS-rendered)
  await scrapeWithPuppeteerCluster([targetUrl]);
})();
