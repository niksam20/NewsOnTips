// Express recognises error handlers by their four arguments.
// eslint-disable-next-line no-unused-vars
module.exports = function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  if (status >= 500) console.error(`${req.method} ${req.path}:`, err.message);
  // Only errors marked as safe (err.expose) show their message to the client.
  res.status(status).json({ error: err.expose ? err.message : 'Internal server error' });
};
