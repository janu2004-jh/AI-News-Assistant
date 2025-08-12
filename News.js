const mongoose = require('mongoose');

const NewsSchema = new mongoose.Schema({
  title: String,
  description: String,
  url: String,
  source: String,
  publishedAt: Date,
  urlToImage: String // <-- This line is REQUIRED
});

module.exports = mongoose.model('News', NewsSchema);
