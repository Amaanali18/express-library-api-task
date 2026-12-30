// Express recognises an error handler by its four parameters, so keep all four.
function errorHandler(err, req, res, next) {
  // TODO (Part 2): respond in the standard error format.
  // Use err.status if it is set (express.json() sets 400 for malformed JSON).
  // Otherwise use 500 with the message 'Internal server error', and log the
  // real error on the server instead of sending it to the client.
  next(err);
}

module.exports = errorHandler;
