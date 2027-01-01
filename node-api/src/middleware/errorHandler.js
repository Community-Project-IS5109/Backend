export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  const status = Number.isInteger(error.status) ? error.status : 500;
  const expose = status < 500 || error.expose === true;
  const message = expose
    ? error.message
    : "An unexpected server error occurred.";

  if (status >= 500) console.error(error);
  res.status(status).json({
    error: message,
    ...(expose && error.code ? { code: error.code } : {}),
  });
}
