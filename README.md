# Express Library API: Student Task

Build a REST API for a small library using only **Node.js** and **Express**. There is no database: books are stored in a JSON file.

**Read [TASK.md](TASK.md) for the full instructions.**

## Setup

You need Node.js 22 or newer (`node -v` shows your version).

```bash
npm install
npm run dev
```

Open <http://localhost:3000/health>. You should see `{"success":true,"data":{"status":"ok"}}`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the server and restarts it when you change a file in `src` |
| `npm start` | Starts the server once |
| `npm test` | Checks your work |

Most tests fail at the start. That is expected: they pass as you complete each part.

## Project structure

```text
data/books.json                     Sample books
src/server.js                       Starts the server (provided)
src/app.js                          Express app and middleware order
src/routes/books.js                 Book routes
src/controllers/booksController.js  Logic for each route
src/middleware/                     Logger, validation, 404 and error handling
src/utils/fileStore.js              Reads and writes the JSON file
tests/books.test.js                 Tests (do not change)
```
