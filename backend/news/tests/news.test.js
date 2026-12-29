process.env.NEWS_API_KEY = 'test-key';
process.env.JWT_SECRET = 'test-secret';

const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const request = require('supertest');
const app = require('../src/app');

const realFetch = global.fetch;
after(() => {
  global.fetch = realFetch;
});

const token = jwt.sign({}, 'test-secret', { subject: 'user-1' });
const get = (path) => request(app).get(path).set('Authorization', `Bearer ${token}`);

test('health and readiness', async () => {
  await request(app).get('/health').expect(200);
  await request(app).get('/ready').expect(200);
});

test('news needs a valid token', async () => {
  const forged = jwt.sign({}, 'other-secret', { subject: 'user-1' });
  await request(app).get('/api/news/general').expect(401);
  await request(app).get('/api/news/general').set('Authorization', `Bearer ${forged}`).expect(401);
});

test('news is paged, cached and hides the API key', async () => {
  const calls = [];
  global.fetch = async (url) => {
    calls.push(new URL(url).searchParams.get('page'));
    return Response.json({ totalResults: 13, articles: [{ title: 'A', url: 'http://a', source: { name: 'S' } }] });
  };
  const first = await get('/api/news/entertainment').expect(200);
  assert.equal(first.body.articles[0].title, 'A');
  assert.equal(first.body.hasMore, true);
  await get('/api/news/entertainment?page=1').expect(200);
  const second = await get('/api/news/entertainment?page=2').expect(200);
  assert.equal(second.body.hasMore, false);
  assert.deepEqual(calls, ['1', '2']);
  assert.ok(!JSON.stringify(first.body).includes('test-key'));
});

test('news rejects bad requests and reports provider failures', async () => {
  await get('/api/news/unknown').expect(404);
  await get('/api/news/general?page=0').expect(400);
  global.fetch = async () => Response.json({ code: 'rateLimited' }, { status: 429 });
  const res = await get('/api/news/health').expect(502);
  assert.match(res.body.error, /limit/);
});
