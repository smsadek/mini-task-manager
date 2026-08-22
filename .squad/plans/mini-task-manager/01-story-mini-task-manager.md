# Story 01 — Task creation and listing (create + list vertical slice)

## Prerequisites

- None. This is the first implementation story in a greenfield repository.
- Repo scan confirms no existing application code and no sibling plans to
  use as precedent (`.squad/plans/` contains only this feature's blank
  `00-overview.md`). No prior pattern to follow — this story establishes
  the baseline structure for Story 02 to extend.

---

## Story Goal

Stand up the minimal working slice of the Mini Task Manager: a user can
create a task (title + optional description) and see it appear in a list,
with no page reload. This story delivers:

1. A running Express server serving a static frontend and a JSON API.
2. `POST /api/tasks` — create a task (always starts as status `"New"`).
3. `GET /api/tasks` — list all tasks, newest first.
4. A minimal frontend: a create form and a list view wired to those two
   endpoints via `fetch()`.

**Not in scope for this story** (deferred to Story 02): status change,
edit, delete, filter-by-status. The `status` field and column must exist
now (so Story 02 doesn't need a schema migration), but no endpoint or UI
to change it is built yet.

---

## Context — Read These Files First

1. `.gitignore` — already contains `node_modules/`, `*.db`, `.env*`, and
   `.squad/secrets.yaml` patterns (set up in Phase 2). Confirm the new
   `data/` SQLite file this story creates is covered by the existing
   `*.db` rule before committing.
2. `.squad/stories/mini-task-manager/mini-task-manager/intake.md` — the
   `Create` and `List` subsections under `## Acceptance criteria` (and the
   `Assumptions`/`Constraints` under `## Extra notes`) are the source of
   truth for this story's `## Done Criteria` below.

---

## Backend Tasks

### 1 — Project manifest

**Create file: `package.json`**

```json
{
  "name": "mini-task-manager",
  "version": "0.1.0",
  "private": true,
  "type": "commonjs",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "test": "node --test"
  },
  "dependencies": {
    "better-sqlite3": "^11.0.0",
    "express": "^4.19.0"
  }
}
```

### 2 — Database module

**Create file: `db.js`**

- Require `better-sqlite3` and `node:path`/`node:fs`.
- Resolve DB path from `process.env.DB_PATH`, defaulting to
  `path.join(__dirname, 'data', 'tasks.db')`. This env override is what
  lets the test suite (Task 8) point at a throwaway file.
- Ensure the parent directory of the resolved path exists
  (`fs.mkdirSync(dir, { recursive: true })`) before opening the database —
  a fresh checkout has no `data/` folder.
- Open the database and run, at module load:
  ```sql
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'New',
    createdAt TEXT NOT NULL
  )
  ```
- Export the open database handle (`module.exports = db`).

### 3 — Tasks router

**Create file: `routes/tasks.js`**

- `const express = require('express'); const router = express.Router(); const db = require('../db');`
- `POST /` handler:
  - Read `title`, `description` from `req.body`.
  - Trim `title`; if empty/undefined after trim, respond `400` with
    `{ error: 'title is required' }` and do not touch the database.
  - `description` defaults to `''` when omitted/blank.
  - Insert with `status = 'New'`, `createdAt = new Date().toISOString()`.
  - Respond `201` with the created row (including the generated `id`).
- `GET /` handler:
  - `SELECT * FROM tasks ORDER BY id DESC` (id order matches creation
    order for an autoincrement PK and avoids timestamp-collision ties
    that `createdAt` string ordering could hit).
  - Respond `200` with the array (empty array when no rows).
- `module.exports = router;`

### 4 — Server entry point

**Create file: `server.js`**

- `const express = require('express');`
- `const app = express();`
- `app.use(express.json());`
- `app.use(express.static(path.join(__dirname, 'public')));`
- `app.use('/api/tasks', require('./routes/tasks'));`
- Add a JSON error handler for malformed request bodies: Express's
  `express.json()` throws a `SyntaxError` on bad JSON, which by default
  reaches Express's default error handler and returns HTML — add
  `app.use((err, req, res, next) => { if (err instanceof SyntaxError) return res.status(400).json({ error: 'invalid JSON' }); next(err); })`
  after the routes, so API clients always get JSON back.
- Listen on `process.env.PORT || 3000`.
- Only call `app.listen(...)` when the module is run directly
  (`require.main === module`), and export `app` unconditionally — Task 8's
  tests import `app` without binding it to a real port.

---

## Frontend Tasks

### 5 — HTML shell

**Create file: `public/index.html`**

- A form with a `title` text input (required attribute), a `description`
  textarea (optional), and a submit button.
- An empty `<ul id="task-list">` (or `<div>`) container below the form for
  rendered tasks.
- A placeholder empty-state element, e.g. `<p id="empty-state" hidden>No tasks yet</p>`.
- `<link rel="stylesheet" href="/style.css">` and `<script src="/app.js" defer></script>`.

### 6 — Styling

**Create file: `public/style.css`**

- Minimal, readable styling for the form and task list (spacing, a card
  or row style per task, a visible status badge). No framework.

### 7 — Frontend logic

**Create file: `public/app.js`**

- On `DOMContentLoaded`: `fetch('/api/tasks')`, render each task (title,
  description, status) into `#task-list`; toggle `#empty-state` based on
  whether the array is empty.
- Extract rendering into a `renderTasks(tasks)` function so Story 02 can
  reuse it after status/edit/delete/filter actions without duplicating
  the empty-state logic.
- Form `submit` handler: `preventDefault()`, `POST` `{ title, description }`
  as JSON to `/api/tasks`. On success (`201`), re-fetch or locally prepend
  the returned task and call `renderTasks` again — no full page reload.
  On `400`, show the server's `error` message near the form (e.g. set
  `textContent` on a `#form-error` element) instead of failing silently.
  Clear the form fields on success.

---

## Edge Cases & Failure Modes

- **Blank/whitespace-only title** → `400 { error: 'title is required' }`,
  no row inserted. Enforced in `routes/tasks.js` `POST /` handler (Task 3).
- **`description` omitted** → stored as `''`, not an error (Task 3).
- **Malformed JSON body** (e.g. truncated/invalid) → `express.json()`
  throws; the error-handling middleware in `server.js` (Task 4) converts
  it to `400 { error: 'invalid JSON' }` instead of an HTML 500 page.
- **`data/` directory missing on first run** → `db.js` (Task 2) creates it
  via `fs.mkdirSync(..., { recursive: true })` before opening the DB, so a
  fresh clone works without manual setup.
- **Empty task list** → `GET /api/tasks` returns `[]` (not an error);
  frontend shows the `#empty-state` message instead of an empty list
  (Task 7).
- **Concurrent POSTs** → `better-sqlite3` is synchronous/single-threaded
  per process, so inserts cannot interleave or corrupt state; no extra
  locking needed.

---

## Test Plan

**Create file: `test/tasks.api.test.js`** — `node:test` + `node:assert`.

1. Before each test (or in a `before` hook), set `process.env.DB_PATH` to
   a temp file path (e.g. under `node:os` `tmpdir()`), then
   `require('../server')` fresh (use `delete require.cache` or spawn a
   fresh `db.js` per run) so each test run starts from an empty table.
   Delete the temp DB file in an `after` hook.
2. Start the exported `app` on an ephemeral port
   (`app.listen(0)`) for each test, and use the built-in `fetch` (Node 25
   has it globally) against `http://localhost:<port>/api/tasks` — no extra
   HTTP client dependency needed.
3. **`POST /api/tasks` with a valid title** → expect `201`, response body
   has `id`, `title`, `status === 'New'`, `createdAt`.
4. **`POST /api/tasks` with a blank/whitespace title** → expect `400`, and
   a follow-up `GET /api/tasks` shows no new row was created.
5. **`GET /api/tasks` on a fresh (empty) database** → expect `200` and
   `[]`.
6. **`GET /api/tasks` after multiple inserts** → expect newest-first order
   (last-created task is `result[0]`).

---

## Verification Steps

1. **Install:** `npm install` (repo root).
2. **Automated tests:** `npm test` — all `node:test` cases pass.
3. **Backend runs:** `npm start`, confirm the process logs listening on
   port 3000 (or `$env:PORT` if overridden).
4. **Manual smoke:** open `http://localhost:3000` in a browser, submit the
   create form, confirm the new task appears in the list without a page
   reload, and confirm a blank-title submission shows the error message
   instead of creating a task.

---

## Done Criteria

- [ ] `POST /api/tasks` creates a task with `status: "New"`, a generated
      `id`, and `createdAt` (intake: Create AC #1)
- [ ] Blank/missing title is rejected with `400`, no task created (intake:
      Create AC #2)
- [ ] Omitted `description` does not error (intake: Create AC #3)
- [ ] New task appears in the list without a page reload (intake: Create
      AC #4)
- [ ] `GET /api/tasks` returns all tasks, newest first (intake: List AC #1)
- [ ] Frontend renders title, description, and status per task (intake:
      List AC #2)
- [ ] Empty state shown when there are zero tasks (intake: List AC #3)
- [ ] `npm test` passes (all cases in Test Plan above)

**STOP HERE. Report to the user and wait for confirmation before proceeding to Story 02.**
