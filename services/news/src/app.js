const express = require('express');
const requireAuth = require('./middleware/requireAuth');
const errorHandler = require('./middleware/errorHandler');

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '20kb' }));

// This service has no database, so it is ready as soon as it is running.
app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.get('/ready', (req, res) => res.json({ status: 'ready' }));

app.use('/api/news', requireAuth, require('./routes/news'));

app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use(errorHandler);

module.exports = app;
