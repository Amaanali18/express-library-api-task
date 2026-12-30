// PROVIDED: do not change this file. Run it with: npm test
const { test, describe, before, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'library-api-'));
const dataFile = path.join(tempDir, 'books.json');
process.env.DATA_FILE = dataFile; // must be set before the app is loaded

const app = require('../src/app');
const store = require('../src/utils/fileStore');

const seed = [
  { id: 1, title: 'The Hobbit', author: 'J. R. R. Tolkien', genre: 'Fantasy', year: 1937, available: true, borrowedBy: null },
  { id: 2, title: 'Clean Code', author: 'Robert C. Martin', genre: 'Technology', year: 2008, available: false, borrowedBy: 'Aarav' },
  { id: 5, title: 'Refactoring', author: 'Martin Fowler', genre: 'Technology', year: 1999, available: true, borrowedBy: null },
];
const newBook = { title: 'Dune', author: 'Frank Herbert', genre: 'Sci-Fi', year: 1965 };

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

beforeEach(() => fs.writeFileSync(dataFile, JSON.stringify(seed)));

after(() => {
  server.close();
  server.closeAllConnections();
  fs.rmSync(tempDir, { recursive: true, force: true });
});

const saved = () => JSON.parse(fs.readFileSync(dataFile, 'utf8'));

async function request(method, url, body) {
  const options = { method };
  if (body !== undefined) {
    options.headers = { 'Content-Type': 'application/json' };
    options.body = typeof body === 'string' ? body : JSON.stringify(body);
  }
  const res = await fetch(baseUrl + url, options);
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = undefined; // empty or non-JSON response
  }
  return { status: res.status, text, json };
}

function assertError(res, status) {
  assert.equal(res.status, status);
  assert.equal(res.json?.success, false, 'expected a JSON body with success: false');
  assert.equal(typeof res.json.message, 'string', 'expected a message string');
  assert.ok(res.json.message.length > 0, 'message must not be empty');
}

const ids = (res) => {
  assert.equal(res.status, 200);
  return res.json.data.map((book) => book.id);
};

test('Setup: GET /health works', async () => {
  assert.equal((await request('GET', '/health')).status, 200);
});

describe('Part 1: file store', () => {
  test('readBooks returns the saved books', async () => {
    assert.deepEqual(await store.readBooks(), seed);
  });
  test('readBooks returns [] when the file is missing', async () => {
    fs.rmSync(dataFile);
    assert.deepEqual(await store.readBooks(), []);
  });
  test('readBooks rejects when the file contains broken JSON', async () => {
    fs.writeFileSync(dataFile, '{ broken');
    await assert.rejects(store.readBooks(), SyntaxError);
  });
  test('writeBooks saves JSON indented with 2 spaces', async () => {
    await store.writeBooks([seed[0]]);
    const text = fs.readFileSync(dataFile, 'utf8');
    assert.equal(text.trim(), JSON.stringify([seed[0]], null, 2));
  });
});

describe('Part 2: middleware', () => {
  test('unknown routes return a JSON 404', async () => {
    assertError(await request('GET', '/nope'), 404);
  });
  test('malformed JSON returns a JSON 400', async () => {
    assertError(await request('POST', '/api/books', '{ "title": '), 400);
  });
  test('unexpected errors return a JSON 500 without leaking details', async (t) => {
    t.mock.method(console, 'error', () => {});
    fs.writeFileSync(dataFile, '{ broken');
    const res = await request('GET', '/api/books');
    assertError(res, 500);
    assert.equal(res.json.message, 'Internal server error');
  });
  test('logger prints method, URL, status and duration', async (t) => {
    const lines = [];
    t.mock.method(console, 'log', (...args) => lines.push(args.join(' ')));
    await request('GET', '/health?a=1');
    await new Promise((resolve) => setTimeout(resolve, 50));
    assert.ok(
      lines.some((line) => /^GET \/health\?a=1 200 \d+(\.\d+)?ms$/.test(line)),
      `no matching log line, got: ${JSON.stringify(lines)}`
    );
  });
});

describe('Part 3: CRUD', () => {
  test('GET /api/books returns all books with a count', async () => {
    const res = await request('GET', '/api/books');
    assert.equal(res.status, 200);
    assert.deepEqual(res.json, { success: true, count: 3, data: seed });
  });
  test('GET /api/books/:id returns one book', async () => {
    const res = await request('GET', '/api/books/2');
    assert.equal(res.status, 200);
    assert.deepEqual(res.json, { success: true, data: seed[1] });
  });
  test('GET /api/books/:id returns 404 for unknown ids', async () => {
    assertError(await request('GET', '/api/books/999'), 404);
    assertError(await request('GET', '/api/books/abc'), 404);
  });
  test('POST creates and saves a book', async () => {
    const res = await request('POST', '/api/books', newBook);
    const expected = { id: 6, ...newBook, available: true, borrowedBy: null };
    assert.equal(res.status, 201);
    assert.deepEqual(res.json, { success: true, data: expected });
    assert.deepEqual(saved(), [...seed, expected]);
  });
  test('POST gives the first book id 1', async () => {
    fs.writeFileSync(dataFile, '[]');
    const res = await request('POST', '/api/books', newBook);
    assert.equal(res.status, 201);
    assert.equal(res.json.data.id, 1);
  });
  test('POST ignores fields the client may not set', async () => {
    const res = await request('POST', '/api/books', {
      ...newBook, id: 99, available: false, borrowedBy: 'X', extra: 1,
    });
    assert.equal(res.status, 201);
    assert.deepEqual(res.json.data, { id: 6, ...newBook, available: true, borrowedBy: null });
  });
  test('POST rejects invalid books', async () => {
    const invalid = [
      undefined,
      {},
      { ...newBook, title: undefined },
      { ...newBook, author: '   ' },
      { ...newBook, genre: 42 },
      { ...newBook, year: '1965' },
      { ...newBook, year: 1965.5 },
      { ...newBook, year: 999 },
      { ...newBook, year: new Date().getFullYear() + 1 },
    ];
    for (const body of invalid) {
      assertError(await request('POST', '/api/books', body), 400);
    }
    assert.deepEqual(saved(), seed);
  });
  test('PATCH updates only the fields that were sent', async () => {
    const res = await request('PATCH', '/api/books/1', { year: 1938, id: 50, available: false });
    assert.equal(res.status, 200);
    assert.deepEqual(res.json.data, { ...seed[0], year: 1938 });
    assert.deepEqual(saved()[0], { ...seed[0], year: 1938 });
  });
  test('PATCH rejects invalid or empty updates', async () => {
    for (const body of [undefined, {}, { title: '' }, { year: 'old' }, { available: false }]) {
      assertError(await request('PATCH', '/api/books/1', body), 400);
    }
    assert.deepEqual(saved(), seed);
  });
  test('PATCH returns 404 for an unknown id', async () => {
    assertError(await request('PATCH', '/api/books/999', { year: 2000 }), 404);
  });
  test('DELETE removes the book and returns an empty 204', async () => {
    const res = await request('DELETE', '/api/books/1');
    assert.equal(res.status, 204);
    assert.equal(res.text, '');
    assert.deepEqual(saved(), [seed[1], seed[2]]);
  });
  test('DELETE returns 404 for an unknown id', async () => {
    assertError(await request('DELETE', '/api/books/999'), 404);
  });
});

describe('Part 4: filters and stats', () => {
  test('filters by genre, ignoring case', async () => {
    assert.deepEqual(ids(await request('GET', '/api/books?genre=technology')), [2, 5]);
  });
  test('filters by availability', async () => {
    assert.deepEqual(ids(await request('GET', '/api/books?available=true')), [1, 5]);
    assert.deepEqual(ids(await request('GET', '/api/books?available=false')), [2]);
  });
  test('rejects other values of available', async () => {
    assertError(await request('GET', '/api/books?available=maybe'), 400);
  });
  test('searches title and author, ignoring case', async () => {
    assert.deepEqual(ids(await request('GET', '/api/books?search=MARTIN')), [2, 5]);
    assert.deepEqual(ids(await request('GET', '/api/books?search=hobbit')), [1]);
  });
  test('combines filters and counts the results', async () => {
    const res = await request('GET', '/api/books?genre=Technology&available=true&search=martin');
    assert.deepEqual(ids(res), [5]);
    assert.equal(res.json.count, 1);
  });
  test('returns an empty list when nothing matches', async () => {
    const res = await request('GET', '/api/books?search=zzz');
    assert.equal(res.status, 200);
    assert.deepEqual(res.json, { success: true, count: 0, data: [] });
  });
  test('GET /api/books/stats returns the totals', async () => {
    const res = await request('GET', '/api/books/stats');
    assert.equal(res.status, 200);
    assert.deepEqual(res.json, {
      success: true,
      data: { total: 3, available: 2, borrowed: 1, byGenre: { Fantasy: 1, Technology: 2 } },
    });
  });
});

describe('Part 5: borrow and return', () => {
  test('borrows an available book', async () => {
    const res = await request('POST', '/api/books/1/borrow', { borrowedBy: 'Meera' });
    const expected = { ...seed[0], available: false, borrowedBy: 'Meera' };
    assert.equal(res.status, 200);
    assert.deepEqual(res.json.data, expected);
    assert.deepEqual(saved()[0], expected);
  });
  test('borrowing requires a name', async () => {
    for (const body of [undefined, {}, { borrowedBy: ' ' }, { borrowedBy: 7 }]) {
      assertError(await request('POST', '/api/books/1/borrow', body), 400);
    }
  });
  test('a borrowed book cannot be borrowed again', async () => {
    assertError(await request('POST', '/api/books/2/borrow', { borrowedBy: 'Meera' }), 409);
    assert.deepEqual(saved(), seed);
  });
  test('returns a borrowed book', async () => {
    const res = await request('POST', '/api/books/2/return');
    const expected = { ...seed[1], available: true, borrowedBy: null };
    assert.equal(res.status, 200);
    assert.deepEqual(res.json.data, expected);
    assert.deepEqual(saved()[1], expected);
  });
  test('an available book cannot be returned', async () => {
    assertError(await request('POST', '/api/books/1/return'), 409);
  });
  test('a borrowed book cannot be deleted', async () => {
    assertError(await request('DELETE', '/api/books/2'), 409);
    assert.deepEqual(saved(), seed);
  });
  test('unknown ids return 404', async () => {
    assertError(await request('POST', '/api/books/999/borrow', { borrowedBy: 'Meera' }), 404);
    assertError(await request('POST', '/api/books/999/return'), 404);
  });
});
