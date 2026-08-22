# mini-task-manager — plan overview

Entry point for the **mini-task-manager** feature. Stories execute in order by their `NN` prefix.

## Stories

| NN | File | Title | Tracker id | Depends on |
|----|------|-------|------------|------------|
| 01 | [01-story-mini-task-manager.md](01-story-mini-task-manager.md) | Task creation and listing (create + list vertical slice) | — | None |
| 02 | [02-story-mini-task-manager.md](02-story-mini-task-manager.md) | Status change, edit, delete, and filter | — | Story 01 |

## Dependency notes

Story 02 extends the same files Story 01 creates (`routes/tasks.js`,
`public/app.js`) rather than introducing parallel structure — it must not
start until Story 01 is implemented, tested, and reviewed. Story 01 ends
with an explicit stop-and-confirm point per the project's operating plan
(Phase 5: thin vertical slice first, human review before continuing).
