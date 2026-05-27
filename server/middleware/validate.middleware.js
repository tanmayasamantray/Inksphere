const { validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.warn(
      `[VALIDATION] requestId=${req.requestId || 'n/a'} ${req.method} ${req.originalUrl} errors=${JSON.stringify(
        errors.array().map((err) => ({ field: err.path, message: err.msg }))
      )}`
    );

    return res.status(400).json({
      message: 'Validation failed',
      errors: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }
  next();
};

module.exports = { validate };
