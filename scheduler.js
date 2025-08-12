const cron = require('node-cron');
const fetchLatestAINews = require('./newsFetcher');

const startScheduler = () => {
  // Runs every hour
  cron.schedule('0 * * * *', () => {
    console.log("⏳ Scheduled fetch running...");
    fetchLatestAINews();
  });

  // Run immediately on start
  fetchLatestAINews();
};

module.exports = startScheduler;
