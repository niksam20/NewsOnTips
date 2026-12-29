process.env.MONGO_URI = 'unused';
process.env.JWT_SECRET = 'test-secret';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const User = require('../src/models/User');

const account = { name: 'Test', email: 'Test@Example.com', password: 'password123' };
let mongo;

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await User.init();
  await request(app).post('/api/auth/register').send(account).expect(201);
});

after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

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
