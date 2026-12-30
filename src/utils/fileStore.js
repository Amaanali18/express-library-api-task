const fs = require('node:fs/promises');
const path = require('node:path');

// PROVIDED: the tests set DATA_FILE so that they never touch your real data.
const DATA_FILE =
  process.env.DATA_FILE || path.join(__dirname, '..', '..', 'data', 'books.json');

// Returns the array of books stored in DATA_FILE.
async function readBooks() {
  // TODO (Part 1): read the file and parse the JSON.
  // If the file does not exist (error code 'ENOENT'), return an empty array.
  throw new Error('readBooks is not implemented yet');
}

// Saves the given array of books to DATA_FILE.
async function writeBooks(books) {
  // TODO (Part 1): write the array as JSON, indented with 2 spaces.
  throw new Error('writeBooks is not implemented yet');
}

module.exports = { readBooks, writeBooks };
