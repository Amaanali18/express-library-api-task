// Logs one line per request, for example: GET /api/books 200 12ms
function logger(req, res, next) {
  // TODO (Part 2): the status code is only known once the response has been sent.
  // Hint: res.on('finish', () => { ... })
  next();
}

module.exports = logger;
