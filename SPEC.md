# TaskBoard: the app the agent team builds

A tiny kanban board with three columns: **todo**, **doing**, **done**. No frameworks, no npm dependencies:
Node.js 20+ built-in modules only (`node:http`, `node:fs`, `node:test`).

## API (served by `server/`, JSON in and out)

| Method | Path | Body | Response |
|---|---|---|---|
| GET | `/api/health` | | `200 {"ok": true}` |
| GET | `/api/cards` | | `200 [card, ...]` (oldest first) |
| POST | `/api/cards` | `{"title": "Write tests"}` | `201 card` (column `todo`) · `400 {"error"}` if title is missing, blank or over 120 chars |
| PATCH | `/api/cards/:id` | `{"column": "doing"}` and/or `{"title": "..."}` | `200 card` · `400` bad column/title · `404` unknown id |
| DELETE | `/api/cards/:id` | | `204` · `404` unknown id |

A card is `{"id": "<string>", "title": "<string>", "column": "todo|doing|done", "createdAt": "<ISO date>"}`.

- Cards are stored in a JSON file: `DATA_FILE` env var, default `data/cards.json` (created on first write).
- The port comes from `PORT`, default `3000`.
- `GET /` and other paths serve the static files in `web/` (index.html for `/`). Unknown files: `404`.
- Invalid JSON body: `400 {"error": "invalid JSON"}`.

## Web UI (`web/`)

- One page: a header "TaskBoard", an input + "Add" button, and three columns with their card counts.
- Each card shows its title and buttons to move it left/right and to delete it.
- It talks only to the API above with `fetch`. Plain HTML, CSS and JavaScript.

## Tests (`tests/`)

- `node --test` tests that start the server on a free port with a temporary `DATA_FILE` and cover every row of the API table.

## DevOps

- `Dockerfile`: `node:22-alpine`, runs as the non-root `node` user, `EXPOSE 3000`, `npm start`.
- `.github/workflows/ci.yml`: on push and pull request, Node 22, `npm test`, then `docker build`.
