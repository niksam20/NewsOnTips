const mongoose = require('mongoose');

// One document per opened article. userId comes from the login token. The recommender will learn from these.
const clickSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  category: { type: String, required: true },
  url: { type: String, required: true },
  clickedAt: { type: Date, default: Date.now },
});
clickSchema.index({ userId: 1, clickedAt: -1 });

module.exports = mongoose.model('Click', clickSchema);
