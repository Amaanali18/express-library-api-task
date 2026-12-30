const express = require('express');
const books = require('../controllers/booksController');

const router = express.Router();

// PROVIDED: one route as an example.
router.get('/', books.listBooks);

// TODO (Parts 3 to 5): add the remaining routes from the endpoint table in TASK.md.
// Use the validateBook middleware on the create and update routes.
// Careful: the order of '/stats' and '/:id' matters.

module.exports = router;
