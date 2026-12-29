const express = require('express');
const Click = require('../models/Click');
const { CATEGORIES } = require('../services/newsService');

const router = express.Router();

router.post('/', async (req, res) => {
  const { title, description = '', category, url } = req.body || {};
  const valid =
    [title, url].every((v) => typeof v === 'string' && v !== '') &&
    typeof description === 'string' &&
    CATEGORIES.includes(category);
  if (!valid) return res.status(400).json({ error: 'Invalid article' });

  await Click.create({ userId: req.userId, title, description, category, url });
  res.status(201).json({ status: 'saved' });
});

module.exports = router;
