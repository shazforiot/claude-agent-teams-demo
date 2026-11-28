// TaskBoard API + static web server (owner: backend)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createStore, COLUMNS } from './store.js';

const WEB_DIR = fileURLToPath(new URL('../web/', import.meta.url));
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml' };

const send = (res, status, body) => {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(body === undefined ? '' : JSON.stringify(body));
};

const validTitle = (t) => typeof t === 'string' && t.trim().length > 0 && t.trim().length <= 120;

async function readJson(req) {
  let raw = '';
  for await (const chunk of req) raw += chunk;
  if (!raw) return {};
  return JSON.parse(raw); // throws on invalid JSON
}

async function serveStatic(req, res) {
  const path = normalize(req.url === '/' ? '/index.html' : req.url.split('?')[0]);
  const file = join(WEB_DIR, path);
  if (!file.startsWith(WEB_DIR)) return send(res, 404, { error: 'not found' });
  try {
    const data = await readFile(file);
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream' });
    res.end(data);
  } catch {
    send(res, 404, { error: 'not found' });
  }
}

export function createApp(dataFile = process.env.DATA_FILE || 'data/cards.json') {
  const store = createStore(dataFile);

  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      if (!url.pathname.startsWith('/api/')) return serveStatic(req, res);

      if (url.pathname === '/api/health' && req.method === 'GET') return send(res, 200, { ok: true });

      if (url.pathname === '/api/cards') {
        if (req.method === 'GET') return send(res, 200, await store.list());
        if (req.method === 'POST') {
          const body = await readJson(req);
          if (!validTitle(body.title)) return send(res, 400, { error: 'title is required (1-120 characters)' });
          return send(res, 201, await store.add(body.title.trim()));
        }
      }

      const match = url.pathname.match(/^\/api\/cards\/([\w-]+)$/);
      if (match) {
        const id = match[1];
        if (req.method === 'PATCH') {
          const body = await readJson(req);
          const changes = {};
          if (body.column !== undefined) {
            if (!COLUMNS.includes(body.column)) return send(res, 400, { error: `column must be one of ${COLUMNS.join(', ')}` });
            changes.column = body.column;
          }
          if (body.title !== undefined) {
            if (!validTitle(body.title)) return send(res, 400, { error: 'title is required (1-120 characters)' });
            changes.title = body.title.trim();
          }
          const card = await store.update(id, changes);
          return card ? send(res, 200, card) : send(res, 404, { error: 'card not found' });
        }
        if (req.method === 'DELETE') {
          return (await store.remove(id)) ? send(res, 204) : send(res, 404, { error: 'card not found' });
        }
      }

      send(res, 404, { error: 'not found' });
    } catch (err) {
      if (err instanceof SyntaxError) return send(res, 400, { error: 'invalid JSON' });
      console.error(err);
      send(res, 500, { error: 'internal error' });
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 3000;
  createApp().listen(port, () => console.log(`TaskBoard running on http://localhost:${port}`));
}
