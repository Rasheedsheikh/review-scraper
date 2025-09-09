const puppeteer = require("puppeteer");

async function scrapeCapterra(company, startDate, endDate) {

    const slug = company.toLowerCase().replace(/\s+/g, "-");
    const url = `https://www.capterra.com/p/${slug}/reviews/`;

    console.log(`Scraping Capterra reviews from URL: ${url}`);

    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');

    const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });

    if (response.status() === 404) {
        await browser.close();
        throw new Error(`Capterra page not found for this company: ${company}.`);
    }

    const reviewSelector = '.ReviewCard';
    const noReviewsSelector = '.no-reviews-message';

    try {
        await page.waitForSelector(`${reviewSelector}, ${noReviewsSelector}`, { timeout: 15000 });
    } catch (err) {
        console.error("Page loaded, but could not find review or 'no reviews' section. The page structure may have changed.");
        await browser.close();
        throw new Error("Failed to find review section. Please check the selectors or company name.");
    }

    const reviews = [];

    const noReviewsElement = await page.$(noReviewsSelector);
    if (noReviewsElement) {
        console.log("No reviews found for this company. Exiting scraper.");
        await browser.close();
        return [];
    }


    await autoScroll(page);

    const reviewElements = await page.$$(reviewSelector);
    console.log("Found reviews on page:", reviewElements.length);

    for (const el of reviewElements) {
        try {
            const title = await el.$eval('h2.review-title', e => e.innerText.trim());
            const description = await el.$eval('.review-body > p', e => e.innerText.trim());

            const dateText = await el.$eval('.DateComponent', e => e.innerText.trim());
            const reviewDate = new Date(dateText);


            const rating = await el.$eval('[data-test-id="star-rating"]', e => e.getAttribute('aria-label').split(' ')[0]);

            const start = new Date(startDate);
            const end = new Date(endDate);

            if (reviewDate >= start && reviewDate <= end) {
                reviews.push({
                    title,
                    description,
                    date: reviewDate.toISOString(),
                    rating: parseInt(rating)
                });
            } else {
                console.log(`Review dated ${reviewDate.toISOString()} is outside the requested range, skipping.`);
            }
        } catch (err) {
            console.warn("Failed to parse one review due to a missing element:", err.message);
        }
    }

    await browser.close();
    console.log(`Successfully scraped ${reviews.length} reviews.`);
    return reviews;
}


async function autoScroll(page) {
    await page.evaluate(async () => {
        await new Promise((resolve) => {
            let totalHeight = 0;
            const distance = 500;
            const timer = setInterval(() => {
                const scrollHeight = document.body.scrollHeight;
                window.scrollBy(0, distance);
                totalHeight += distance;

                if (totalHeight >= scrollHeight) {
                    clearInterval(timer);
                    resolve();
                }
            }, 200);
        });
    });
}

module.exports = scrapeCapterra;