export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  const status = Number.isInteger(error.status) ? error.status : 500;
  const message =
    status >= 500 ? "An unexpected server error occurred." : error.message;

  if (status >= 500) console.error(error);
  res.status(status).json({
    error: message,
    ...(status < 500 && error.code ? { code: error.code } : {}),
  });
}
