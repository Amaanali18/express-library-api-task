# Task: Build a Library API

A small library needs an API to manage its books and track who has borrowed them. The project is set up for you. Your job is to complete every `TODO` in the `src` folder.

You will practise routing, middleware, validation, error handling, and reading and writing files with Node.js.

## Rules

- Use only Node.js and Express. Do not install other packages.
- Do not use a database or Mongoose. Store the data in the JSON file.
- Use `fs/promises` with `async`/`await`, not `readFileSync` or `writeFileSync`.
- Do not change anything in the `tests` folder.

Follow the setup steps in [README.md](README.md) before you begin.

## The book object

```json
{
  "id": 1,
  "title": "The Hobbit",
  "author": "J. R. R. Tolkien",
  "genre": "Fantasy",
  "year": 1937,
  "available": true,
  "borrowedBy": null
}
```

The server controls `id`, `available` and `borrowedBy`. If a client sends them when creating or updating a book, ignore them.

## Response format

Every response is JSON in one of these formats, except a successful delete, which has no body.

```json
{ "success": true, "data": {} }
```

```json
{ "success": false, "message": "Book not found" }
```

The book list also includes a `count`:

```json
{ "success": true, "count": 2, "data": [] }
```

Unless stated otherwise, you can choose the wording of error messages. Make them helpful.

## Endpoints

| Method | URL | Purpose | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/api/books` | List books | 200 | 400 |
| GET | `/api/books/stats` | Library totals | 200 | |
| GET | `/api/books/:id` | Get one book | 200 | 404 |
| POST | `/api/books` | Add a book | 201 | 400 |
| PATCH | `/api/books/:id` | Update a book | 200 | 400, 404 |
| DELETE | `/api/books/:id` | Delete a book | 204 | 404, 409 |
| POST | `/api/books/:id/borrow` | Borrow a book | 200 | 400, 404, 409 |
| POST | `/api/books/:id/return` | Return a book | 200 | 404, 409 |

## Part 1: File store (15 marks)

File: `src/utils/fileStore.js`

- `readBooks()` returns the array of books from the file. If the file does not exist, it returns `[]`. Any other error should be thrown.
- `writeBooks(books)` saves the array as JSON indented with 2 spaces.

## Part 2: Middleware (20 marks)

Files: `src/middleware/logger.js`, `notFound.js`, `errorHandler.js` and `src/app.js`

- **Logger:** print one line per request in the format `GET /api/books?genre=Fantasy 200 12ms`. Use `req.originalUrl`.
- **Not found:** unknown URLs return 404 in the standard error format.
- **Error handler:** use `err.status` if it is set. Otherwise return 500 with exactly the message `Internal server error`, and log the real error on the server.

Register all three in `src/app.js`, in the correct order.

## Part 3: CRUD (30 marks)

Files: `src/routes/books.js`, `src/controllers/booksController.js` and `src/middleware/validateBook.js`

- Build the list, get, create, update and delete endpoints.
- A new book gets the highest existing `id` plus 1, or `1` if there are no books. It starts with `available: true` and `borrowedBy: null`.
- An `id` that matches no book, including one like `abc`, returns 404.
- Changes must still be there after you restart the server.

**Validation rules**

- `title`, `author` and `genre` must be strings that are not empty or only spaces.
- `year` must be a whole number from 1000 to the current year. The string `"1965"` is not valid.
- For POST, all four fields are required.
- For PATCH, at least one of the four is required, and only the fields that were sent are changed.
- Anything invalid returns 400 and saves nothing.

## Part 4: Filters and stats (15 marks)

`GET /api/books` accepts these optional query parameters, which can be combined:

- `genre`: exact match, ignoring upper and lower case
- `available`: `true` or `false`; any other value returns 400
- `search`: matches part of the title or author, ignoring upper and lower case

If nothing matches, return 200 with an empty list.

`GET /api/books/stats` returns:

```json
{
  "success": true,
  "data": {
    "total": 5,
    "available": 3,
    "borrowed": 2,
    "byGenre": { "Biography": 1, "Fantasy": 2, "Technology": 2 }
  }
}
```

## Part 5: Borrow and return (10 marks)

- **Borrow:** the body is `{ "borrowedBy": "Meera" }`, and the name must be a string that is not empty or only spaces. Set `available` to `false` and save the name. If the book is already borrowed, return 409.
- **Return:** no body is needed. Set `available` to `true` and `borrowedBy` to `null`. If the book is not borrowed, return 409.
- **Delete:** go back to your delete endpoint and return 409 if the book is currently borrowed.

## Code quality (10 marks)

- Clear names, and no large blocks of repeated code
- Routes, controllers and middleware kept in their own files
- Several small commits with meaningful messages

## Checking your work

Run `npm test`. To run a single part:

```bash
node --test --test-name-pattern="Part 1"
```

Also try the API yourself with Postman, Thunder Client or a similar tool. Using the API changes `data/books.json`. To restore the sample books:

```bash
git restore --source=origin/main data/books.json
```

## Bonus (no extra marks)

These have no tests, and the existing tests must still pass.

- Add pagination with `?page=1&limit=10`.
- Add sorting with `?sort=year&order=desc`.
- Two requests that save at the same time can overwrite each other's changes. Find out why, and fix it.

## Submission

1. Check that `npm test` passes, or note in your README which parts are incomplete.
2. Push your work to a repository on your own GitHub account. Do not commit `node_modules`.
3. Send the repository link to your instructor.

You should be able to explain any line of code you submit.
