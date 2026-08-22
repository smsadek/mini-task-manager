# Story 02 — Status change, edit, delete, and filter

## Prerequisites

- Story 01 completed: `server.js`, `db.js`, `routes/tasks.js`,
  `public/index.html`, `public/style.css`, `public/app.js`, and
  `test/tasks.api.test.js` exist and `npm test` passes. This story adds
  to the same files rather than creating a parallel structure.
- No other dependencies.

---

## Story Goal

Complete the remaining CRUD surface on top of Story 01's create+list
slice:

1. Change a task's `status` between `New`, `In Progress`, and `Done`.
2. Edit a task's `title`/`description`.
3. Delete a task.
4. Filter the visible list by status (client-side, no extra network call).

All changes must be reflected in the UI without a full page reload,
matching Story 01's existing pattern.

---

## Context — Read These Files First

1. [`01-story-mini-task-manager.md`](01-story-mini-task-manager.md) — read
   the `routes/tasks.js` (Task 3) and `public/app.js` (Task 7)
   specifications; this story's handlers and UI logic extend those same
   files with the same conventions (trimmed-title validation, JSON error
   shape `{ error: string }`, `renderTasks(tasks)` reused for re-render).
2. `routes/tasks.js` — once Story 01 is implemented, confirm the exact
   route path prefix (`/api/tasks`, mounted in `server.js`) and the
   existing `POST`/`GET` handler style before adding `PATCH`/`DELETE`
   handlers in the same file, so status codes and error-body shape stay
   consistent.
3. `public/app.js` — confirm the exact name and signature of the
   `renderTasks` function from Story 01 before calling it from the new
   status/edit/delete/filter handlers.

---

## Backend Tasks

### 1 — Status/edit endpoint

**File: `routes/tasks.js`** — add a `PATCH /:id` handler.

- Look up the task by `req.params.id`. If no row matches, respond `404`
  with `{ error: 'task not found' }`.
- Accept a body that may include `status`, `title`, and/or `description`.
  Reject a body with none of the three present: `400 { error: 'no fields to update' }`.
- If `status` is present, it must be exactly one of `'New'`,
  `'In Progress'`, `'Done'`; otherwise `400 { error: 'invalid status' }`
  and no update is applied.
- If `title` is present, apply the same trim-and-require-non-empty rule
  as `POST /` (Story 01 Task 3); blank title → `400 { error: 'title is required' }`.
- If `description` is present, store it as given (trimmed or not — match
  whatever `POST /` does for consistency).
- Apply only the fields provided (partial update — do not overwrite
  fields absent from the body) via `UPDATE tasks SET ... WHERE id = ?`
  built from the present fields.
- Respond `200` with the updated row.

### 2 — Delete endpoint

**File: `routes/tasks.js`** — add a `DELETE /:id` handler.

- Look up the task by `id`. If no row matches, respond `404`
  with `{ error: 'task not found' }`.
- Otherwise delete the row and respond `204` with no body.

---

## Frontend Tasks

### 3 — Status control per task row

**File: `public/app.js`** (extends the render/task-row logic from Story
01 Task 7)

- Each rendered task row gets a status control (a `<select>` with the
  three status values, current value selected). On `change`, `PATCH
  /api/tasks/:id` with `{ status: <new value> }`; on success, update that
  task's status locally and re-render via the existing `renderTasks`
  function (or update just that row's DOM) — no full reload.
- On a non-2xx response, revert the control to the previous value and
  surface the server's `error` message near that row.

### 4 — Edit UI

**File: `public/app.js`** / **File: `public/index.html`**

- Add an "Edit" affordance per task row (button) that reveals inline
  editable `title`/`description` fields (or a lightweight prompt-style
  form — keep it simple, no modal library). On save, `PATCH
  /api/tasks/:id` with the changed `title`/`description`; on success
  re-render; on `400` show the error inline and keep the fields editable
  with the attempted values.

### 5 — Delete UI

**File: `public/app.js`**

- Add a "Delete" button per task row. Before calling the API, use the
  browser's built-in `confirm('Delete this task?')` — this is UX polish
  per the intake's assumptions, not an API requirement. On confirm,
  `DELETE /api/tasks/:id`; on `204`, remove the task from the local array
  and re-render; on `404` (already deleted, e.g. stale UI), still remove
  it locally and show a brief notice rather than erroring loudly.

### 6 — Filter control

**File: `public/index.html`** / **File: `public/app.js`**

- Add a filter control (e.g. a `<select>` with `All`, `New`,
  `In Progress`, `Done`) above the task list.
- Keep the full fetched task array in a module-level variable (e.g.
  `let allTasks = []`, populated by the `GET /api/tasks` call and updated
  after every create/status/edit/delete). On filter change, derive the
  visible subset via a pure helper —
  `function filterTasks(tasks, status) { return status === 'All' ? tasks : tasks.filter(t => t.status === status); }`
  — and pass the result to `renderTasks`. This performs no network call,
  per the intake's acceptance criterion.
- Export `filterTasks` (e.g. `module.exports` guarded by
  `typeof module !== 'undefined'`, or a named export if Story 01 set up
  ES modules) so Task 7 (Test Plan) can unit-test it directly without a
  DOM.

---

## Edge Cases & Failure Modes

- **`PATCH` with an invalid `status` string** (e.g. `"done"` lowercase,
  or `"Archived"`) → `400 { error: 'invalid status' }`, row unchanged.
  Enforced in `routes/tasks.js` `PATCH /:id` (Task 1).
- **`PATCH` with an empty body `{}`** → `400 { error: 'no fields to update' }`,
  row unchanged (Task 1).
- **`PATCH`/`DELETE` on a nonexistent id** → `404 { error: 'task not found' }`
  (Tasks 1–2).
- **`PATCH` with blank title but valid status** → the whole request is
  rejected with `400` (title validation fails first); no partial update
  is applied. Document this as "all-or-nothing" validation — the client
  must not assume status is applied when title is also invalid.
- **Double-delete race** (two tabs delete the same task) → second
  `DELETE` gets `404`; frontend (Task 5) treats `404` the same as success
  for delete (task is gone either way) rather than surfacing an error.
- **Filtering with zero tasks matching the selected status** → `renderTasks`
  shows the existing empty-state element (reused from Story 01), scoped
  to "no tasks match this filter" if distinguishable, otherwise the same
  generic empty-state text is acceptable.

---

## Test Plan

**File: `test/tasks.api.test.js`** (extends Story 01's suite — same
ephemeral-port/temp-DB setup described there).

1. **`PATCH /api/tasks/:id` status happy path** → create a task, `PATCH`
   `{ status: 'In Progress' }`, expect `200` and the updated `status` in
   the response; confirm via a follow-up `GET`.
2. **`PATCH` with invalid status** → expect `400`, and a follow-up `GET`
   shows the task's status unchanged.
3. **`PATCH` with blank title** → expect `400`, task unchanged.
4. **`PATCH` on a nonexistent id** → expect `404`.
5. **`PATCH` with empty body** → expect `400`.
6. **`DELETE /api/tasks/:id` happy path** → create a task, `DELETE` it,
   expect `204`; follow-up `GET /api/tasks/:id`-equivalent (i.e. the task
   is absent from `GET /api/tasks`) confirms removal.
7. **`DELETE` on a nonexistent id** → expect `404`.

**Create file: `test/filterTasks.test.js`** — unit test for the pure
`filterTasks` helper from `public/app.js` Task 6 (no server, no DOM):
8. `filterTasks(tasks, 'All')` returns all tasks unchanged.
9. `filterTasks(tasks, 'Done')` returns only tasks with `status === 'Done'`.
10. `filterTasks([], 'New')` returns `[]`.

---

## Verification Steps

1. **Automated tests:** `npm test` — all cases from Story 01 and this
   story pass.
2. **Backend runs:** `npm start`.
3. **Manual smoke:** in the browser, change a task's status via the
   dropdown and confirm it updates without reload; edit a task's title
   and confirm the change persists after a manual page refresh (proves
   the `PATCH` actually wrote to SQLite, not just local state); delete a
   task and confirm it disappears; select each filter option and confirm
   only matching-status tasks are visible.

---

## Done Criteria

- [ ] `PATCH /api/tasks/:id` changes status to one of the three allowed
      values; any other value returns `400` (intake: Status change AC #1)
- [ ] Status change reflected without full page reload (intake: Status
      change AC #2)
- [ ] `PATCH /api/tasks/:id` updates title/description with the same
      validation as create (intake: Edit AC #1–2)
- [ ] Editing a nonexistent id returns `404` (intake: Edit AC #3)
- [ ] `DELETE /api/tasks/:id` removes the task permanently (intake:
      Delete AC #1)
- [ ] Deleting a nonexistent id returns `404` (intake: Delete AC #2)
- [ ] Deleted task disappears from the list without a full page reload
      (intake: Delete AC #3)
- [ ] Frontend filter control for New / In Progress / Done / All (intake:
      Filter AC #1)
- [ ] Filtering is client-side against already-fetched data, no extra
      network call (intake: Filter AC #2)
- [ ] `npm test` passes (all cases in Test Plan above)
