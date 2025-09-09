import React, { useState } from "react";
import axios from "axios";
import './Scraper.css';

const Scraper = () => {
    const [company, setCompany] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [source, setSource] = useState("g2");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        try {
            const res = await axios.post("http://localhost:5000/api/scrape", {
                company,
                startDate,
                endDate,
                source
            });

            if (res.data.length > 0) {
                const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: "application/json" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `${company}_reviews.json`;
                a.click();
            } else {
                setError("No reviews were found within the specified date range.");
            }
        } catch (err) {
            console.error("Scraping failed:", err);
            setError(err.response?.data?.message || "An unknown error occurred during scraping. Please check the company name.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="scraper-container">
            <form className="scraper-form" onSubmit={handleSubmit}>
                <h2 className="form-title">Scrape G2 Reviews</h2>

                <div className="input-group">
                    <label className="input-label" htmlFor="company-name">Company Name</label>
                    <input
                        id="company-name"
                        className="fancy-input"
                        type="text"
                        value={company}
                        onChange={e => setCompany(e.target.value)}
                        placeholder="e.g., Asana"
                        required
                    />
                </div>

                <div className="input-group">
                    <label className="input-label" htmlFor="start-date">Start Date</label>
                    <input
                        id="start-date"
                        className="fancy-input"
                        type="date"
                        value={startDate}
                        onChange={e => setStartDate(e.target.value)}
                        required
                    />
                </div>

                <div className="input-group">
                    <label className="input-label" htmlFor="end-date">End Date</label>
                    <input
                        id="end-date"
                        className="fancy-input"
                        type="date"
                        value={endDate}
                        onChange={e => setEndDate(e.target.value)}
                        required
                    />
                </div>

                <div className="input-group">
                    <label className="input-label" htmlFor="source">Source</label>
                    <select
                        id="source"
                        className="fancy-input"
                        value={source}
                        onChange={e => setSource(e.target.value)}
                    >
                        <option value="g2">G2</option>
                        <option value="capterra">Capterra</option>
                        <option value="saasworthy">SaaSworthy</option>
                    </select>
                </div>

                <button type="submit" className="submit-button" disabled={isLoading}>
                    {isLoading ? "Scraping..." : "Scrape Reviews"}
                </button>

                {error && <p className="error-message">{error}</p>}
            </form>
        </div>
    );
};

export default Scraper;