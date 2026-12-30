const express = require('express');
const booksRouter = require('./routes/books');

const app = express();

// TODO (Part 2): register the logger middleware here, before everything else.

app.use(express.json());

// PROVIDED: a working example route.
app.get('/health', (req, res) => {
  res.status(200).json({ success: true, data: { status: 'ok' } });
});

app.use('/api/books', booksRouter);

// TODO (Part 2): register notFound, then errorHandler, here.
// Think about why they have to come after the routes.

module.exports = app;
