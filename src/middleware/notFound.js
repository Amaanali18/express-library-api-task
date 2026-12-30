// Runs when no route matched the request.
function notFound(req, res, next) {
  // TODO (Part 2): respond with 404 and the standard error format.
  next();
}

module.exports = notFound;
