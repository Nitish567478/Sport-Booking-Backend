function errorHandler(err, req, res, next) {
  console.error(err);
  if (res.headersSent) return next(err);
  res.status(500).json({ error: 'server_error', details: err.message });
}

module.exports = { errorHandler };
