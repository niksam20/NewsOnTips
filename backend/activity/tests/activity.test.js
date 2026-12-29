process.env.MONGO_URI = 'unused';
process.env.JWT_SECRET = 'test-secret';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const Click = require('../src/models/Click');

const token = jwt.sign({}, 'test-secret', { subject: 'user-1' });
const article = { title: 'A', description: 'B', category: 'sports', url: 'http://a' };
let mongo;

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

const post = (body) =>
  request(app).post('/api/clicks').set('Authorization', `Bearer ${token}`).send(body);

test('health and readiness', async () => {
  await request(app).get('/health').expect(200);
  await request(app).get('/ready').expect(200);
});

test('clicks need a valid token', async () => {
  const forged = jwt.sign({}, 'other-secret', { subject: 'user-1' });
  await request(app).post('/api/clicks').send(article).expect(401);
  await request(app).post('/api/clicks').set('Authorization', `Bearer ${forged}`).send(article).expect(401);
});

test('clicks are saved for the logged-in user', async () => {
  await post({ ...article, userId: 'someone-else' }).expect(201);
  const click = await Click.findOne({ title: 'A' });
  assert.equal(click.userId, 'user-1');
  assert.equal(click.category, 'sports');
});

test('bad clicks are rejected', async () => {
  await post({}).expect(400);
  await post({ ...article, title: { $gt: '' } }).expect(400);
  await post({ ...article, category: 'Not a category!' }).expect(400);
});
