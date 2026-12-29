const express = require('express');
const { CATEGORIES, MAX_PAGE, getHeadlines } = require('../services/newsService');

const router = express.Router();

router.get('/:category', async (req, res) => {
  const { category } = req.params;
  const page = Number(req.query.page ?? 1);
  if (!CATEGORIES.includes(category)) {
    return res.status(404).json({ error: 'Unknown category' });
  }
  if (!Number.isInteger(page) || page < 1 || page > MAX_PAGE) {
    return res.status(400).json({ error: `Page must be between 1 and ${MAX_PAGE}` });
  }
  res.json(await getHeadlines(category, page));
});

module.exports = router;
