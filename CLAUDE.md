# Mini Task Manager — Claude Code project context

This repo is a deliberate exercise in a full delivery lifecycle: **Squad-Kit**
for specification/planning, **ApexYard** for governance/review/merge gates,
**Claude Code** as implementer. The task manager app itself is secondary —
the point is completing the lifecycle correctly. If you are a Claude Code
session reading this for the first time, read this whole file before making
any change.

## Ground rules (apply to every session working in this repo)

1. Do not write application code before spec/plan artifacts exist and are
   human-approved. (Already satisfied — see "Current status" below.)
2. Do not invent Squad-Kit or ApexYard commands. Only use commands confirmed
   by `--help`, the ApexYard skill's own `SKILL.md`, or its docs. If unsure,
   stop and ask the human.
3. Do not `git push`, open a PR, run `gh pr merge`, deploy, or delete
   anything without the human explicitly approving that specific action
   first.
4. Never commit secrets. `.squad/secrets.yaml`, `.env*`, `*.db` are
   gitignored — confirm before any commit that touches `.gitignore`.
5. If a Squad-Kit convention and an ApexYard convention conflict, explain
   the conflict to the human before proceeding — don't silently resolve it.
6. Work one small step at a time. Show output. Wait for human confirmation
   before moving to the next step.
7. Never weaken, skip, or bypass an ApexYard gate to make something pass.
   A gate blocking you is expected to happen at least once by design (see
   Phase 6 below) — that's a feature of the exercise, not a bug to route
   around.

These mirror the Hard Rules from the human's original operating-plan
document (not reproduced in full here — it lives only in the chat session
that ran Phases 1–4; ask the human if you need the exact original wording).

## Where the spec lives

- Approved story intake (user stories, acceptance criteria, assumptions,
  constraints, out-of-scope): [`.squad/stories/mini-task-manager/mini-task-manager/intake.md`](.squad/stories/mini-task-manager/mini-task-manager/intake.md)
- Plan overview: [`.squad/plans/mini-task-manager/00-overview.md`](.squad/plans/mini-task-manager/00-overview.md)
- **Story 01** (build this first — create + list vertical slice, includes
  exact file-by-file tasks, edge cases, test plan, done criteria):
  [`.squad/plans/mini-task-manager/01-story-mini-task-manager.md`](.squad/plans/mini-task-manager/01-story-mini-task-manager.md)
- **Story 02** (status change / edit / delete / filter — do not start until
  Story 01 is implemented, tested, and human-reviewed):
  [`.squad/plans/mini-task-manager/02-story-mini-task-manager.md`](.squad/plans/mini-task-manager/02-story-mini-task-manager.md)
- Requirement → AC → plan task → test traceability: [`TRACEABILITY.md`](TRACEABILITY.md)

Both story plans are already human-approved. Story 01 ends with an explicit
`STOP HERE. Report to the user and wait for confirmation before proceeding
to Story 02.` — honor that literally.

## ApexYard governance state

- Ops fork: `smsadek/apexyard`, cloned at the parent of this directory's
  grandparent (`apexyard/`). This repo is registered in
  `apexyard.projects.yaml` as `mini-task-manager`, `workspace:
  workspace/mini-task-manager`, tier P2, solo team, GitHub Issues tracker.
- First implementation ticket: **GitHub issue #1** —
  https://github.com/smsadek/mini-task-manager/issues/1 — "[Feature] Task
  creation and listing (create + list vertical slice)", scoped to exactly
  Story 01 above, with acceptance criteria copied verbatim from the intake.
- Active-ticket marker already written: `apexyard/.claude/session/tickets/mini-task-manager`
  → ticket #1, suggested branch `feature/GH-1-task-creation-and-listing-create-list`.
  The branch itself has **not** been created yet — do that before editing
  code.
- Merge gate (per ApexYard's README, confirmed, not assumed): needs
  **two markers** — Rex (code-reviewer agent) approval AND explicit human
  approval via `/approve-merge <pr>`. Plan approval alone does not
  authorize merging.

## Current status / next step

Phases 1–4 of the human's operating plan are complete: environment
verified, this repo scaffolded and pushed, Squad-Kit story+plan approved,
ApexYard forked/configured/registered, ticket #1 created and started.

**Next: Phase 5** — implement Story 01 only (create + list), following its
file-by-file task list exactly, add its specified tests, run them, then
stop and report to the human before touching Story 02. Do not push or open
a PR without explicit approval (see Ground Rule 3) — that happens in
Phase 6, deliberately including one intentional, safe governance-gate
failure to demonstrate the gate actually works, before final approval and
merge.
