process.env.MONGO_URI = 'unused';
process.env.NEWS_API_KEY = 'test-key';
process.env.JWT_SECRET = 'test-secret';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const User = require('../src/models/User');
const Click = require('../src/models/Click');

const realFetch = global.fetch;
const account = { name: 'Test', email: 'Test@Example.com', password: 'password123' };
let mongo;
let token;

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await User.init();
  token = (await request(app).post('/api/auth/register').send(account)).body.token;
});

after(async () => {
  global.fetch = realFetch;
  await mongoose.disconnect();
  await mongo.stop();
});

const get = (path) => request(app).get(path).set('Authorization', `Bearer ${token}`);

test('health and readiness', async () => {
  await request(app).get('/health').expect(200);
  await request(app).get('/ready').expect(200);
});

test('registration hashes the password and does not return it', async () => {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ ...account, email: 'second@example.com' })
    .expect(201);
  assert.deepEqual(res.body.user, { name: 'Test', email: 'second@example.com' });
  assert.ok(!JSON.stringify(res.body).includes('password'));
  const user = await User.findOne({ email: 'second@example.com' });
  assert.notEqual(user.passwordHash, account.password);
});

test('registration rejects duplicates and bad input', async () => {
  const duplicate = await request(app).post('/api/auth/register').send(account).expect(409);
  assert.equal(duplicate.body.field, 'email');
  await request(app).post('/api/auth/register').send({}).expect(400);
  await request(app).post('/api/auth/register').send({ ...account, password: 'short' }).expect(400);
});

test('login accepts only the right password', async () => {
  const login = (body) => request(app).post('/api/auth/login').send(body);
  await login({ email: 'test@example.com', password: account.password }).expect(200);
  await login({ email: 'test@example.com', password: 'wrong-password' }).expect(401);
  await login({ email: 'nobody@example.com', password: account.password }).expect(401);
});

test('login rejects empty bodies, query operators and broken JSON', async () => {
  const login = (body) => request(app).post('/api/auth/login').send(body);
  await login({}).expect(400);
  await login({ email: { $ne: null }, password: account.password }).expect(400);
  await login({ email: { $foo: 1 }, password: account.password }).expect(400);
  await request(app).post('/api/auth/login').type('json').send('{bad').expect(400);
  await request(app).get('/health').expect(200);
});

test('news and clicks need a valid token', async () => {
  await request(app).get('/api/news/general').expect(401);
  await request(app).get('/api/news/general').set('Authorization', 'Bearer bad').expect(401);
  await request(app).post('/api/clicks').send({}).expect(401);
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

test('clicks are saved for the logged-in user', async () => {
  const post = (body) =>
    request(app).post('/api/clicks').set('Authorization', `Bearer ${token}`).send(body);
  await post({ title: 'A', description: 'B', category: 'sports', url: 'http://a' }).expect(201);
  await post({ title: { $gt: '' }, category: 'sports', url: 'http://a' }).expect(400);
  const click = await Click.findOne({ title: 'A' });
  const user = await User.findOne({ email: 'test@example.com' });
  assert.equal(String(click.userId), user.id);
  assert.equal(click.category, 'sports');
});
