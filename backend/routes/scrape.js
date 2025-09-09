const express = require("express");

const router = express.Router();
const g2Scraper = require("../scrapers/g2");
// const capterraScraper = require("../scrapers/capterra");
// const saasworthyScraper = require("../scrapers/saasworthy");

router.post("/", async (req, res) => {
    const { company, startDate, endDate, source } = req.body;
    console.log("API Hit with:", { company, startDate, endDate, source });

    try {
        let reviews = [];
        switch (source.toLowerCase()) {
            case "g2":
                reviews = await g2Scraper(company, startDate, endDate);
                break;
            case "capterra":
                reviews = await capterraScraper(company, startDate, endDate);
                break;
            case "saasworthy":
                reviews = await saasworthyScraper(company, startDate, endDate);
                break;
            default:
                return res.status(400).json({ error: "Invalid source" });
        }
        res.json(reviews);
    } catch (err) {
        console.error(err);
        res.status(500).json({
            error: "Scraping failed",
            details: err.message || err.toString()
        });
    }
});

module.exports = router;
