const express = require('express');
const books = require('../data/books');

const router = express.Router();

router.get('/', (req, res) => {
  const { author } = req.query;

  if (author) {
    const search = String(author).toLowerCase();
    const filteredBooks = books.filter((book) =>
      book.author.toLowerCase().includes(search)
    );
    return res.json(filteredBooks);
  }

  return res.json(books);
});

router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  const book = books.find((item) => item.id === id);

  if (!book) {
    return res.status(404).json({ message: 'Book not found' });
  }

  return res.json(book);
});

module.exports = router;
