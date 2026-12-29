const config = require('./config');
const app = require('./app');

const server = app.listen(config.port, () => {
  console.log(`news service listening on port ${config.port}`);
});

// Docker and Kubernetes send SIGTERM before stopping a container.
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.once(signal, () => server.close(() => process.exit(0)));
}
