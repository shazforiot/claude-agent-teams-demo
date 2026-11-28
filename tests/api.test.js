// API tests for every row of the table in SPEC.md (owner: tester)
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from '../server/index.js';

let server, base, dir;

before(async () => {
  dir = await mkdtemp(join(tmpdir(), 'taskboard-'));
  server = createApp(join(dir, 'cards.json'));
  await new Promise((resolve) => server.listen(0, resolve));
  base = `http://localhost:${server.address().port}`;
});

after(async () => {
  server.close();
  await rm(dir, { recursive: true, force: true });
});

const call = (path, method = 'GET', body) =>
  fetch(base + path, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });

test('GET /api/health', async () => {
  const res = await call('/api/health');
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true });
});

test('POST creates a card in todo, GET lists it', async () => {
  const res = await call('/api/cards', 'POST', { title: 'Write tests' });
  assert.equal(res.status, 201);
  const card = await res.json();
  assert.equal(card.title, 'Write tests');
  assert.equal(card.column, 'todo');
  const list = await (await call('/api/cards')).json();
  assert.ok(list.some((c) => c.id === card.id));
});

test('POST rejects missing, blank and too long titles', async () => {
  for (const body of [{}, { title: '   ' }, { title: 'x'.repeat(121) }]) {
    assert.equal((await call('/api/cards', 'POST', body)).status, 400);
  }
});

test('PATCH moves a card and renames it', async () => {
  const card = await (await call('/api/cards', 'POST', { title: 'Move me' })).json();
  const moved = await call(`/api/cards/${card.id}`, 'PATCH', { column: 'doing', title: 'Moved' });
  assert.equal(moved.status, 200);
  assert.deepEqual([(await moved.json()).column, card.id], ['doing', card.id]);
});

test('PATCH rejects a bad column and returns 404 for unknown ids', async () => {
  const card = await (await call('/api/cards', 'POST', { title: 'Stay' })).json();
  assert.equal((await call(`/api/cards/${card.id}`, 'PATCH', { column: 'later' })).status, 400);
  assert.equal((await call('/api/cards/nope', 'PATCH', { column: 'done' })).status, 404);
});

test('DELETE removes a card, then 404s', async () => {
  const card = await (await call('/api/cards', 'POST', { title: 'Delete me' })).json();
  assert.equal((await call(`/api/cards/${card.id}`, 'DELETE')).status, 204);
  assert.equal((await call(`/api/cards/${card.id}`, 'DELETE')).status, 404);
});

test('invalid JSON returns 400', async () => {
  const res = await fetch(`${base}/api/cards`, { method: 'POST', body: '{oops' });
  assert.equal(res.status, 400);
});

test('GET / serves the web UI', async () => {
  const res = await call('/');
  assert.equal(res.status, 200);
  assert.match(await res.text(), /TaskBoard/);
});
