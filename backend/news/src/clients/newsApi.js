const config = require('../config');

const CATEGORIES = [
  'general', 'business', 'entertainment', 'health', 'science', 'sports', 'technology',
];
const PAGE_SIZE = 12;
const MAX_PAGE = 10;

// NewsAPI's free plan has a small daily limit, so each page is reused for a while.
const CACHE_MS = 15 * 60 * 1000;
const cache = new Map();

function newsError(message) {
  return Object.assign(new Error(message), { status: 502, expose: true });
}

async function getHeadlines(category, page) {
  const key = `${category}:${page}`;
  const cached = cache.get(key);
  if (cached && Date.now() - cached.savedAt < CACHE_MS) return cached.result;

  const params = new URLSearchParams({ country: 'us', category, page, pageSize: PAGE_SIZE });
  let response;
  let data;
  try {
    response = await fetch(`https://newsapi.org/v2/top-headlines?${params}`, {
      headers: { 'X-Api-Key': config.newsApiKey },
      signal: AbortSignal.timeout(10000),
    });
    data = await response.json();
  } catch (err) {
    console.error('NewsAPI request failed:', err.message);
    throw newsError('News is unavailable right now');
  }
  if (!response.ok) {
    console.error('NewsAPI error:', response.status, data.code);
    throw newsError(
      response.status === 429 ? 'Daily news limit reached, try again later' : 'News is unavailable right now'
    );
  }

  const result = {
    articles: data.articles.map((a) => ({
      title: a.title || '',
      description: a.description || '',
      url: a.url,
      imageUrl: a.urlToImage,
      author: a.author,
      source: a.source?.name || '',
      publishedAt: a.publishedAt,
    })),
    hasMore: page < MAX_PAGE && page * PAGE_SIZE < data.totalResults,
  };
  cache.set(key, { savedAt: Date.now(), result });
  return result;
}

module.exports = { CATEGORIES, MAX_PAGE, getHeadlines };
