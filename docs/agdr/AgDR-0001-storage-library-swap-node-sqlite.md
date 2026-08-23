---
id: AgDR-0001
timestamp: 2026-08-23T21:35:37Z
agent: claude
model: claude-sonnet-5
trigger: user-prompt
status: executed
---

# Storage library swap: better-sqlite3 → node:sqlite

> In the context of implementing Story 01's SQLite-backed task storage, facing a native-compilation failure for `better-sqlite3` with no Visual Studio Build Tools available, I decided to swap to Node's built-in `node:sqlite` module to achieve a working install with zero native-toolchain dependency, accepting that the storage layer now depends on an experimental, unflagged-only-in-recent-Node API with no formal stability guarantee.

## Context

- The approved intake (`.squad/stories/mini-task-manager/mini-task-manager/intake.md`) and Story 01 plan explicitly specified `better-sqlite3` as the storage library.
- `npm install` failed: `better-sqlite3` requires `node-gyp` to compile a native addon, and this machine has no Visual Studio Build Tools ("Desktop development with C++" workload) installed.
- The installed Node version (v25.2.1) is also new enough that a prebuilt `better-sqlite3` binary may not exist for it yet, so installing the build tools was not guaranteed to fix it outright.
- Rex (code-reviewer agent), reviewing PR #2, flagged this swap as an unrecorded technical decision per `.claude/rules/agdr-decisions.md`'s threshold and requested changes until an AgDR was filed.

## Options Considered

| Option | Pros | Cons |
|--------|------|------|
| Install Visual Studio Build Tools, keep `better-sqlite3` | Matches the plan exactly; `better-sqlite3` is a mature, stable, widely-used library | Large download (~several GB), requires admin rights, blocks progress on an otherwise-ready implementation, doesn't guarantee a working prebuilt binary exists for Node 25 |
| Swap to `node:sqlite` (`DatabaseSync`) | Ships with Node itself — zero install, zero native toolchain; near-identical synchronous API (`prepare().run()/get()/all()`, `lastInsertRowid`) meant only `db.js` + `package.json` changed, `routes/tasks.js` and tests were untouched | Experimental (`ExperimentalWarning` on every run), no semver stability guarantee; requires Node ≥ 22.5 (flagged) / unflagged from ~23.4, and nothing in `package.json` records that floor |
| Swap to `sql.js` (WASM SQLite) | No native compilation either | Async/WASM-boundary overhead, in-memory-first API (needs manual persistence to disk), a bigger rewrite of `db.js` than the API-compatible swap |

## Decision

Chosen: **swap to `node:sqlite`**, because it unblocked the story with the smallest possible code change (two files) and no environment dependency beyond the Node version already in use, and its synchronous API meant the plan's concurrency reasoning ("SQLite access is synchronous/single-threaded per process, so inserts cannot interleave") still holds even though the specific library it was written about is no longer in the codebase.

## Consequences

- `package.json` needs an explicit `"engines": { "node": ">=23.4.0" }` field (not yet added as of this AgDR) so a contributor on an older Node LTS gets a clear error instead of `ERR_UNKNOWN_BUILTIN_MODULE` with no explanation.
- The storage layer now carries Node's `ExperimentalWarning` on every server start and test run — acceptable for this learning/demo project's scope, but worth re-evaluating if `node:sqlite`'s API changes in a future Node release, or before this pattern is reused in a less disposable project.
- Story 02 (status change / edit / delete / filter) will extend `routes/tasks.js` against the same `db.js` — no further storage-layer decision needed there, since the schema and query shape are unaffected by this swap.
- The plan document (`.squad/plans/mini-task-manager/01-story-mini-task-manager.md`) still names `better-sqlite3` in its Edge Cases section; this AgDR is the record of record for why the actual dependency differs from the plan text.

## Artifacts

- PR: https://github.com/smsadek/mini-task-manager/pull/2
- Ticket: https://github.com/smsadek/mini-task-manager/issues/1
- Rex's review (CHANGES REQUESTED, item 4 of 5) flagged this decision: review `5003389543` on PR #2.
