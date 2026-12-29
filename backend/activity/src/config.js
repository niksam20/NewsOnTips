require('dotenv').config({ quiet: true });

const required = ['MONGO_URI', 'JWT_SECRET'];
const missing = required.filter((name) => !process.env[name]);
if (missing.length > 0) {
  throw new Error(`Missing environment variables: ${missing.join(', ')}. See .env.example.`);
}

module.exports = {
  port: Number(process.env.PORT) || 3003,
  mongoUri: process.env.MONGO_URI,
  mongoDb: process.env.MONGO_DB || 'newsontips_activity',
  jwtSecret: process.env.JWT_SECRET,
};
