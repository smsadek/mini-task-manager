# Story intake

Fill this template for each story you want planned. Keep it copy-paste-friendly: the planner reads **this file and the files in `attachments/`**, nothing else.

- Folder: `.squad/stories/mini-task-manager/mini-task-manager/intake.md`
- Binaries (screenshots, PDFs, exports): put them in `attachments/` next to this file and list them below.
- Do **not** rely on external links (tracker URLs, wiki, chat) — the planner cannot open them. Paste the content you want considered.

This is **not** an implementation prompt. It is the input to the plan-generation meta-prompt bundled with squad-kit (`generate-plan.md` in the installed package).

---

## Feature

- **Feature name (display):** Mini Task Manager
- **Feature slug (folder under `plans/`):** `mini-task-manager`

## Tracker (metadata only)

- **Tracker type:** `none`
- **Work item id:** `` *(used in filenames and plan tables; fill manually if empty)*
- **Work item type:** ``
- **Status:** ``
- **Assignee:** ``
- **Labels:** ``

External tracker links are **not** followed by the planner. Keep the id for naming and traceability only.

---

## Title

*(Paste the work item title verbatim. Prefilled when `squad new-story` fetched from a tracker.)*

```
Mini Task Manager
```

---

## Description

*(Paste the full work item description. Prefilled when fetched from a tracker.)*

```
A single-user, local web app for tracking small tasks. No accounts, no
multi-tenancy — one shared task list for whoever is running the app.

User stories:

1. As a user, I can create a task with a title (required) and description
   (optional) so I can capture work I need to do.
2. As a user, I can see a list of all tasks so I know what's outstanding.
3. As a user, I can change a task's status between New, In Progress, and
   Done so I can track progress.
4. As a user, I can edit a task's title/description so I can correct or
   refine it after creation.
5. As a user, I can delete a task so my list doesn't accumulate clutter.
6. As a user, I can filter the visible task list by status (New / In
   Progress / Done / All) so I can focus on what matters right now.

Architecture: HTML/CSS/vanilla JS frontend talking to a Node.js + Express
JSON REST API backend, backed by SQLite (via better-sqlite3) for storage.
```

---

## Acceptance criteria

*(Checklist, bullets, Gherkin, etc. Prefilled for Azure DevOps when the work item has acceptance criteria.)*

```
Create
- [ ] POST /api/tasks with { title, description? } creates a task with
      status "New", a generated id, and a createdAt timestamp.
- [ ] title is required and non-empty (trimmed); missing/blank title
      returns 400 with an error message, no task is created.
- [ ] description is optional; omitted or empty is stored as "" or null.
- [ ] New task appears in the list immediately after creation (no page
      reload required).

List
- [ ] GET /api/tasks returns all tasks, newest first.
- [ ] Frontend renders each task's title, description, and status.
- [ ] Empty state ("No tasks yet") shown when there are zero tasks.

Status change
- [ ] PATCH /api/tasks/:id can change status to one of New | In Progress |
      Done only; any other value returns 400.
- [ ] Status change is reflected in the list without a full page reload.

Edit
- [ ] PATCH /api/tasks/:id can update title and/or description.
- [ ] Same title validation as create (non-empty after trim).
- [ ] Editing a nonexistent id returns 404.

Delete
- [ ] DELETE /api/tasks/:id removes the task permanently.
- [ ] Deleting a nonexistent id returns 404.
- [ ] Deleted task disappears from the list without a full page reload.

Filter by status
- [ ] Frontend control to filter visible tasks by New / In Progress /
      Done / All.
- [ ] Filtering is client-side against already-fetched data (no extra
      network round trip required).
```

---

## Attachments

Place files in `attachments/` next to this `intake.md`, then list them here so the planner knows what to open.

| File (relative to this folder) | What it is |
| ------------------------------ | ---------- |
| *(e.g. `attachments/flow.png`)* | *(e.g. UX flow)* |

None.

---

## Dependencies

- **Blocked by / related ids:** None.
- **Depends on code areas or other stories:** None — first story in this repo.

## Extra notes (optional)

Assumptions (confirm/amend on review):
- Single implicit user; no login, no per-user task ownership.
- Task id: server-generated, auto-increment integer (SQLite rowid) is fine.
- List sort order: newest created first, unless the reviewer prefers a
  different default.
- No pagination needed at this scale (a handful to a few hundred tasks).
- Delete is immediate/permanent — no soft-delete, no confirmation dialog
  required at the API level (a frontend confirm() before the DELETE call
  is acceptable UX polish, not a hard requirement).
- Dev server default port: 3000, overridable via PORT env var.

Constraints:
- Storage: SQLite via `better-sqlite3` (decided 2026-08-22).
- Test framework: Node.js built-in `node:test` + `assert` (decided
  2026-08-22) — no external test dependency.
- No build step / bundler: frontend is plain HTML/CSS/JS served as static
  files by Express.

Non-functional requirements:
- App must run fully offline/local (no external API calls at runtime).
- Requests should respond well under 200ms locally (trivial CRUD over
  SQLite on a local file).
- Basic input validation on all write endpoints (see acceptance criteria);
  no other security hardening required (out of scope — no auth).

## Technical hints (optional)

- APIs, screens, services already discussed. Repos/roots: `.`. Primary language: `javascript`.
- Backend: Node.js + Express, REST JSON API under `/api/tasks`.
- Storage: SQLite file (e.g. `data/tasks.db`), accessed via
  `better-sqlite3`. DB file must stay out of git (already in
  `.gitignore` via `*.db`).
- Frontend: static HTML/CSS/vanilla JS served by Express (e.g. from
  `public/`), fetch()-based calls to the API, no framework/bundler.
- Tests: `node:test`, targeting the API layer (unit/integration against
  the Express app + a test SQLite db).

## Out of scope

- Authentication / accounts / login.
- Notifications (email, push, in-app toasts beyond basic UI feedback).
- Deployment / hosting / CI-CD configuration.
- Advanced permissions or multi-user support.
- Task due dates, priorities, tags, attachments, comments, or search
  (not requested — only title, description, status).
- Pagination, sorting options beyond the default, bulk operations.
