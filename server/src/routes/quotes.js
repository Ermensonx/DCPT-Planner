const express = require('express');
const router = express.Router();
const quotes = require('../data/quotes.json');

// GET random quote
router.get('/random', (req, res) => {
    try {
        const { category } = req.query;
        let filteredQuotes = quotes.quotes;

        if (category) {
            filteredQuotes = filteredQuotes.filter(q => q.category === category);
        }

        const randomIndex = Math.floor(Math.random() * filteredQuotes.length);
        res.json(filteredQuotes[randomIndex]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET daily quote (consistent for the day)
router.get('/daily', (req, res) => {
    try {
        const today = new Date();
        const dayOfYear = Math.floor((today - new Date(today.getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24));
        const quoteIndex = dayOfYear % quotes.quotes.length;

        res.json(quotes.quotes[quoteIndex]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET all quotes
router.get('/', (req, res) => {
    try {
        const { category } = req.query;
        let filteredQuotes = quotes.quotes;

        if (category) {
            filteredQuotes = filteredQuotes.filter(q => q.category === category);
        }

        res.json(filteredQuotes);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET categories
router.get('/categories', (req, res) => {
    try {
        const categories = [...new Set(quotes.quotes.map(q => q.category))];
        res.json(categories);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
