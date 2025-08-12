const axios = require('axios');
const News = require('./models/News');

// Fetch latest AI tool and feature update news
const fetchLatestAIToolsNews = async () => {
  try {
    // Call NewsAPI with tool-specific keywords
    const res = await axios.get('https://newsapi.org/v2/everything', {
      params: {
        q: `"AI tools" OR "artificial intelligence tools" OR "machine learning tools" OR "AI product launch" OR "AI feature update" OR GPT OR ChatGPT OR Midjourney OR "Stable Diffusion" OR Bard OR Claude OR "Gemini AI" OR "OpenAI API"`,
        language: 'en',
        sortBy: 'publishedAt',
        pageSize: 20,
        apiKey: process.env.NEWSAPI_KEY,
      }
    });

    // Optional extra filtering before saving to DB
    const toolKeywords = [
      'ai tool', 'ai tools', 'artificial intelligence tool',
      'gpt', 'chatgpt', 'midjourney', 'stable diffusion',
      'bard', 'claude', 'gemini', 'openai api', 'ai feature', 'product launch'
    ];

    const filteredArticles = res.data.articles.filter(article => {
      const text = (article.title + ' ' + (article.description || '')).toLowerCase();
      return toolKeywords.some(keyword => text.includes(keyword.toLowerCase()));
    });

    let savedCount = 0;

    // Save new articles to database if not already present
    for (const article of filteredArticles) {
      const exists = await News.findOne({ url: article.url });
      if (!exists) {
        await News.create({
        title: article.title,
        description: article.description,
        url: article.url,
        source: article.source.name,
        publishedAt: new Date(article.publishedAt),
        urlToImage: article.urlToImage || "",
      });

        savedCount++;
      }
    }

    console.log(`✅ AI Tools News updated (${savedCount} new articles saved, ${filteredArticles.length} filtered total)`);
  } catch (err) {
    console.error("❌ Error fetching AI tools news:", err.message);
  }
};

module.exports = fetchLatestAIToolsNews;
