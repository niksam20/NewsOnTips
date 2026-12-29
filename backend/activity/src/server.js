const mongoose = require('mongoose');
const config = require('./config');
const app = require('./app');

async function start() {
  await mongoose.connect(config.mongoUri, {
    dbName: config.mongoDb,
    serverSelectionTimeoutMS: 5000,
  });
  console.log('MongoDB connected');

  const server = app.listen(config.port, () => {
    console.log(`activity service listening on port ${config.port}`);
  });

  // Docker and Kubernetes send SIGTERM before stopping a container.
  for (const signal of ['SIGTERM', 'SIGINT']) {
    process.once(signal, () => {
      server.close(async () => {
        await mongoose.disconnect();
        process.exit(0);
      });
    });
  }
}

start().catch((err) => {
  console.error('Could not start:', err.message);
  process.exit(1);
});
