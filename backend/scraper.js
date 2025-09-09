


const axios = require('axios');
const cheerio = require('cheerio');

async function scrapeG2Reviews(companyName, startDate, endDate) {
    const reviews = [];
    let page = 1;
    const start = new Date(startDate);
    const end = new Date(endDate);

    while (true) {
        const url = `https://www.g2.com/products/${companyName}/reviews?page=${page}`;
        console.log(`Fetching page: ${url}`);

        const response = await axios.get(url, {
            headers: { 'User-Agent': 'Mozilla/5.0' },
        });

        const data = response.data;
        const $ = cheerio.load(data);

        const reviewElements = $('.paper_review');

        if (reviewElements.length === 0) {
            console.log('No reviews found on this page.');
            break;
        }

        let reviewsOnPage = 0;

        reviewElements.each((index, element) => {
            const dateText = $(element).find('.review-date').text().trim();
            const reviewDate = new Date(dateText);

            if (isNaN(reviewDate.getTime())) return;
            if (reviewDate < start || reviewDate > end) return;

            const review = {
                title: $(element).find('.review-title').text().trim() || 'No title',
                review: $(element).find('.review-body').text().trim() || 'No description',
                date: dateText || 'No date',
                reviewer: $(element).find('.user-name').text().trim() || 'Anonymous',
                rating: $(element).find('.rating-stars').attr('data-rating') || 'N/A',
            };

            reviews.push(review);
            reviewsOnPage++;
        });

        console.log(`Found ${reviewsOnPage} reviews on page ${page}`);

        page++;

        const nextPageExists = $('.pagination-next').length > 0;
        if (!nextPageExists) break;
    }

    return reviews;
}

module.exports = { scrapeG2Reviews };