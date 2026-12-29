const express = require('express');
const mongoose = require('mongoose');
const requireAuth = require('./middleware/requireAuth');
const errorHandler = require('./middleware/errorHandler');

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '20kb' }));

// /health: the process is running. /ready: it can also reach the database.
app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.get('/ready', (req, res) => {
  const ready = mongoose.connection.readyState === 1;
  res.status(ready ? 200 : 503).json({ status: ready ? 'ready' : 'not ready' });
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/news', requireAuth, require('./routes/news'));
app.use('/api/clicks', requireAuth, require('./routes/clicks'));

app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use(errorHandler);

module.exports = app;
