const requestLogger = (req, res, next) => {
  const start = Date.now();
  const requestId = Math.random().toString(36).slice(2, 10);

  req.requestId = requestId;

  const safeBody = req.body && Object.keys(req.body).length ? { ...req.body } : null;
  if (safeBody?.password) safeBody.password = '***';
  if (safeBody?.confirmPassword) safeBody.confirmPassword = '***';
  if (safeBody?.otp) safeBody.otp = '***';

  console.log(
    `[REQ ${requestId}] ${req.method} ${req.originalUrl} ip=${req.ip} user=${req.user?._id || 'anonymous'}`
  );

  if (safeBody) {
    console.log(`[REQ ${requestId}] body=${JSON.stringify(safeBody)}`);
  }

  res.on('finish', () => {
    const durationMs = Date.now() - start;
    console.log(
      `[RES ${requestId}] ${req.method} ${req.originalUrl} status=${res.statusCode} duration=${durationMs}ms user=${req.user?._id || 'anonymous'}`
    );
  });

  next();
};

module.exports = { requestLogger };