// Checks the request body for POST and PATCH. See the validation rules in TASK.md.
function validateBook(req, res, next) {
  // TODO (Part 3): respond with 400 if the body is invalid, otherwise call next().
  // Hint: req.body is undefined when the client sends no JSON body.
  // Hint: req.method tells you whether the fields are required (POST) or optional (PATCH).
  next();
}

module.exports = validateBook;
