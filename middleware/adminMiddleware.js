const adminMiddleware = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Access Denied: Admin only' });
  }
  next();
};

module.exports = adminMiddleware;
