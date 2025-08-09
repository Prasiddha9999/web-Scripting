const puppeteer = require("puppeteer");
const moment = require("moment");

const getData = async (url, containerNumber) => {
    const browser = await puppeteer.launch({
        headless: false,
        defaultViewport: null,
    });
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: "networkidle2" });
    await page.click(".select-dropdown");
    await page.waitForSelector(".dropdown-content", { visible: true });
    // Select the option out of all the items having same selector with the required value
    await page.evaluate(() => {
        const elements = Array.from(document.querySelectorAll(".filtrable"));
        const target = elements.find(
            (el) =>
                el.textContent.trim() == "Container Availability by Container"
        );
        if (target) target.click();
    });
    await page.type("textarea", containerNumber);
    await page.click("#btnTosInquiry");
    await page.waitForSelector("tbody .ng-scope");
    const tableHeaders = await page.$$eval("th", (ths) =>
        ths.map((th) => th.textContent.trim())
    );
    // console.log(tableHeaders);
    const tableValues = await page.$$eval("tbody .ng-scope td", (tvs) =>
        tvs.map((tv) => tv.textContent.trim())
    );
    // console.log(tableValues);
    const resultObject = Object.fromEntries(
        tableHeaders.map((tableHeader, i) => [tableHeader, tableValues[i]])
    );
    console.log(resultObject);
    await browser.close();
    const formatData = () => {
        const lastFreeDay = moment(resultObject["Last Free Day"]).toISOString();
        console.log(lastFreeDay);
        resultObject["Last Free Day"] = lastFreeDay;
    };
    formatData();
    return resultObject;
};
module.exports = getData;