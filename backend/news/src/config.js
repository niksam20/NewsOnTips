require('dotenv').config({ quiet: true });

const required = ['NEWS_API_KEY', 'JWT_SECRET'];
const missing = required.filter((name) => !process.env[name]);
if (missing.length > 0) {
  throw new Error(`Missing environment variables: ${missing.join(', ')}. See .env.example.`);
}

module.exports = {
  port: Number(process.env.PORT) || 3002,
  newsApiKey: process.env.NEWS_API_KEY,
  jwtSecret: process.env.JWT_SECRET,
};
