// Role-based access control middleware
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      console.warn(
        `[ROLE] requestId=${req.requestId || 'n/a'} ${req.method} ${req.originalUrl} denied reason=no-user`
      );
      return res.status(401).json({ message: 'Not authorized' });
    }

    if (!roles.includes(req.user.role)) {
      console.warn(
        `[ROLE] requestId=${req.requestId || 'n/a'} ${req.method} ${req.originalUrl} denied reason=role-mismatch user=${req.user._id} role=${req.user.role} required=${roles.join(',')}`
      );
      return res.status(403).json({
        message: `Role '${req.user.role}' is not authorized to access this resource`,
      });
    }

    next();
  };
};

module.exports = { authorize };
