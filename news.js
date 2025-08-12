const express = require('express');
const router = express.Router();
const News = require('../models/News');
const axios = require('axios');

const fetchLatestAIToolsNews = require('../newsFetcher'); // import your fetcher

// GET fresh AI tools news (Refresh button)
router.get('/', async (req, res) => {
  try {
    console.log('[INFO] Refresh triggered → Fetching latest AI tools news…');

    // Fetch fresh AI tools news and update DB
    await fetchLatestAIToolsNews();

    // Then fetch latest from DB (limit to 50)
    const news = await News.find().sort({ publishedAt: -1 }).limit(50);

    if (!news.length) {
      console.log('[INFO] No news articles found in DB.');
      return res.json([]); // Return empty array to frontend
    }

    console.log(`[INFO] Returning ${news.length} cached articles to frontend.`);
    res.json(news);

  } catch (err) {
    console.error('[ERROR] Failed to fetch fresh news:', err.message);
    res.status(500).json({ error: 'Failed to fetch fresh news', details: err.message });
  }
});

// GET live search from NewsAPI
router.get('/search', async (req, res) => {
  try {
    const q = req.query.q || '"AI tools" OR GPT OR ChatGPT OR Midjourney OR Bard OR Claude';
    console.log(`[INFO] Live search triggered → Query: ${q}`);

    const apiRes = await axios.get('https://newsapi.org/v2/everything', {
      params: {
        q,
        language: 'en',
        sortBy: 'publishedAt',
        pageSize: 20,
        apiKey: process.env.NEWSAPI_KEY
      },
      timeout: 8000 // prevent hanging for too long
    });

    const articles = apiRes.data.articles || [];
    if (!articles.length) {
      console.log('[INFO] No live search results found.');
      return res.json([]); // send empty array to frontend
    }

    console.log(`[INFO] Returning ${articles.length} live search results.`);
    res.json(articles);

  } catch (err) {
    console.error('[ERROR] Live search failed:', err.message);
    res.status(500).json({ error: 'Live search failed', details: err.message });
  }
});

module.exports = router;
