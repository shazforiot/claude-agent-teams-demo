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

It should look like a product, not a homework page. Plain HTML, CSS and JavaScript, no frameworks, no CDN.

- Header: an app icon (`web/favicon.svg`, also the tab icon), "TaskBoard", the tagline "Built by a team of 5 AI agents",
  a progress bar "3 of 8 done" and a light/dark theme toggle (remembered in `localStorage`, defaults to the OS setting).
- A wide "What needs doing?" input with an accent "Add card" button (coral `#D97757`). Enter adds the card.
- Three columns with a coloured dot and a count pill: To do (indigo), Doing (amber), Done (green, titles struck through).
- Cards: title, a short id (`#29aa`) and age ("5m ago"), a coloured left edge, a soft shadow and a pop-in animation.
  On hover: move left / move right / delete buttons.
- Drag a card onto another column to move it. Double-click a title to rename it (Enter saves, Escape cancels).
- An empty column shows "Drop a card here". API errors appear in a small toast at the bottom.
- Works in both themes, stacks into one column under 860 px, respects `prefers-reduced-motion`.
- It talks only to the API above with `fetch`.

## Tests (`tests/`)

- `node --test` tests that start the server on a free port with a temporary `DATA_FILE` and cover every row of the API table.

## DevOps

- `Dockerfile`: `node:22-alpine`, runs as the non-root `node` user, `EXPOSE 3000`, `npm start`.
- `.github/workflows/ci.yml`: on push and pull request, Node 22, `npm test`, then `docker build`.
