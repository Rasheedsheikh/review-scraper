const puppeteer = require("puppeteer");

async function scrapeG2(company, startDate, endDate) {
    const browser = await puppeteer.launch({ headless: "new" });
    const page = await browser.newPage();

    // Construct URL dynamically (e.g., https://www.g2.com/products/{company}/reviews)
    const companySlug = company.toLowerCase().replace(/\s+/g, "-");
    const url = `https://www.g2.com/products/${companySlug}/reviews`;

    await page.goto(url, { waitUntil: "domcontentloaded" });

    const reviews = [];

    const reviewElements = await page.$$("[data-test='review']");

    for (let el of reviewElements) {
        const title = await el.$eval("[data-test='review-title']", e => e.innerText);
        const description = await el.$eval("[data-test='review-body']", e => e.innerText);
        const date = await el.$eval("time", e => e.getAttribute("datetime"));
        const rating = await el.$$eval("[data-test='review-rating'] svg.filled", stars => stars.length);

        const reviewDate = new Date(date);
        if (reviewDate >= new Date(startDate) && reviewDate <= new Date(endDate)) {
            reviews.push({ title, description, date, rating });
        }
    }

    await browser.close();
    return reviews;
}

module.exports = scrapeG2;
