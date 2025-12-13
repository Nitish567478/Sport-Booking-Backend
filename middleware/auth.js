function adminAuth(req, res, next) {
  // if (req.headers['x-admin'] !== 'true') return res.status(403).json({ error: 'forbidden' });
  next();
}

module.exports = { adminAuth };
