const express = require('express');
const cors = require('cors');
const connectDB = require('./database');
const newsRoutes = require('./routes/news');
const startScheduler = require('./scheduler');
require('dotenv').config();

const app = express();
app.use(cors());

connectDB();
app.use('/news', newsRoutes);

// Start cron job
startScheduler();

app.listen(process.env.PORT, () => {
  console.log(`🚀 Server running on port ${process.env.PORT}`);
});
