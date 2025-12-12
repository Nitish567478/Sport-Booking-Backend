// Placeholder admin auth middleware.
// In real world you would verify JWT/session.
// For this assignment we just allow all admin calls.

function adminAuth(req, res, next) {
  // Example: check header "x-admin" === "true"
  // if (req.headers['x-admin'] !== 'true') return res.status(403).json({ error: 'forbidden' });
  next();
}

module.exports = { adminAuth };
