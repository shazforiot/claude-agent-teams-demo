# TaskBoard: project rules (every teammate reads this)

Read `SPEC.md` first. It is the contract between all teammates.

## File ownership (never edit files you don't own; message the owner instead)

| Teammate | Owns |
|---|---|
| backend | `server/**` |
| frontend | `web/**` |
| tester | `tests/**` |
| devops | `Dockerfile`, `.dockerignore`, `.github/workflows/**` |
| lead | `README.md`, `package.json`, merging and the final check |

## Rules

- Node.js 20+ built-in modules only. Do not add npm dependencies.
- ES modules (`import`), 2-space indent, small functions.
- The API contract in `SPEC.md` is fixed. If you need a change, message the lead first.
- `npm test` must pass before a task is marked complete (a `TaskCompleted` hook enforces this).
- Commands: `npm test`, `npm start` (http://localhost:3000).
