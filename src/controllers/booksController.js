// Each controller reads the request, uses fileStore to load or save books,
// and sends a response. TASK.md describes what each one must do.
//
// Express 5 passes errors thrown in async functions to your error handler,
// so you do not need try/catch in every controller.

// GET /api/books
async function listBooks(req, res) {
  // TODO (Part 3): return all books.
  // TODO (Part 4): support ?genre=, ?available= and ?search=
  res.status(501).json({ success: false, message: 'Not implemented yet' });
}

// GET /api/books/stats
async function getStats(req, res) {
  // TODO (Part 4)
  res.status(501).json({ success: false, message: 'Not implemented yet' });
}

// GET /api/books/:id
async function getBook(req, res) {
  // TODO (Part 3)
  res.status(501).json({ success: false, message: 'Not implemented yet' });
}

// POST /api/books
async function createBook(req, res) {
  // TODO (Part 3)
  res.status(501).json({ success: false, message: 'Not implemented yet' });
}

// PATCH /api/books/:id
async function updateBook(req, res) {
  // TODO (Part 3)
  res.status(501).json({ success: false, message: 'Not implemented yet' });
}

// DELETE /api/books/:id
async function deleteBook(req, res) {
  // TODO (Part 3)
  res.status(501).json({ success: false, message: 'Not implemented yet' });
}

// POST /api/books/:id/borrow
async function borrowBook(req, res) {
  // TODO (Part 5)
  res.status(501).json({ success: false, message: 'Not implemented yet' });
}

// POST /api/books/:id/return
async function returnBook(req, res) {
  // TODO (Part 5)
  res.status(501).json({ success: false, message: 'Not implemented yet' });
}

module.exports = {
  listBooks,
  getStats,
  getBook,
  createBook,
  updateBook,
  deleteBook,
  borrowBook,
  returnBook,
};
