# Traceability — Mini Task Manager

Hand-maintained (squad-kit has no built-in traceability report). Links
each user story in the intake to its acceptance criteria, the plan
task(s) that implement it, and the test(s) that verify it.

Source intake: `.squad/stories/mini-task-manager/mini-task-manager/intake.md`

| Requirement (user story) | Acceptance criterion | Plan task | Test |
|---|---|---|---|
| 1. Create task (title + description) | Create AC #1: `POST /api/tasks` creates task, status `New`, id, `createdAt` | Story 01, Backend Task 3 (`routes/tasks.js POST /`) | `tasks.api.test.js` — "valid title" case |
| 1. Create task | Create AC #2: blank/missing title → `400`, no row created | Story 01, Backend Task 3 | `tasks.api.test.js` — "blank title" case |
| 1. Create task | Create AC #3: description optional | Story 01, Backend Task 3 | `tasks.api.test.js` — "valid title" case (asserts default) |
| 1. Create task | Create AC #4: appears in list without reload | Story 01, Frontend Task 7 (`public/app.js` form handler) | Manual smoke (Story 01 Verification Step 4) |
| 2. List tasks | List AC #1: `GET /api/tasks` newest first | Story 01, Backend Task 3 (`GET /`) | `tasks.api.test.js` — "multiple inserts, order" case |
| 2. List tasks | List AC #2: renders title/description/status | Story 01, Frontend Task 7 | Manual smoke |
| 2. List tasks | List AC #3: empty state | Story 01, Frontend Task 5 + 7 | `tasks.api.test.js` — "fresh db" case (API side); manual smoke (UI side) |
| 3. Status change | Status AC #1: `PATCH` accepts only New/In Progress/Done | Story 02, Backend Task 1 | `tasks.api.test.js` — "status happy path" + "invalid status" cases |
| 3. Status change | Status AC #2: reflected without reload | Story 02, Frontend Task 3 | Manual smoke (Story 02 Verification Step 3) |
| 4. Edit task | Edit AC #1: `PATCH` updates title/description | Story 02, Backend Task 1 | `tasks.api.test.js` — status happy-path case also covers partial update shape |
| 4. Edit task | Edit AC #2: same title validation as create | Story 02, Backend Task 1 | `tasks.api.test.js` — "blank title" PATCH case |
| 4. Edit task | Edit AC #3: nonexistent id → 404 | Story 02, Backend Task 1 | `tasks.api.test.js` — "nonexistent id" PATCH case |
| 5. Delete task | Delete AC #1: `DELETE` removes permanently | Story 02, Backend Task 2 | `tasks.api.test.js` — "delete happy path" case |
| 5. Delete task | Delete AC #2: nonexistent id → 404 | Story 02, Backend Task 2 | `tasks.api.test.js` — "delete nonexistent id" case |
| 5. Delete task | Delete AC #3: disappears without reload | Story 02, Frontend Task 5 | Manual smoke |
| 6. Filter by status | Filter AC #1: control for New/In Progress/Done/All | Story 02, Frontend Task 6 | Manual smoke |
| 6. Filter by status | Filter AC #2: client-side, no network call | Story 02, Frontend Task 6 (`filterTasks` pure helper) | `filterTasks.test.js` — all 3 cases |

## Out-of-scope items (intake, not tracked here)

Auth, notifications, deployment/CI-CD, advanced permissions, due
dates/priorities/tags/search, pagination, bulk operations — explicitly
excluded per the intake's `## Out of scope` section.
