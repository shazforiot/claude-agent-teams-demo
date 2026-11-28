// TaskBoard web UI (owner: frontend). Talks only to the API in SPEC.md.
const COLUMNS = ['todo', 'doing', 'done'];
const LABELS = { todo: 'To do', doing: 'Doing', done: 'Done' };
const board = document.querySelector('#board');
const tpl = document.querySelector('#card-tpl');

async function api(path, options = {}) {
  const res = await fetch(`/api${path}`, { headers: { 'Content-Type': 'application/json' }, ...options });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || `HTTP ${res.status}`);
  return res.status === 204 ? null : res.json();
}

function toast(msg) {
  const el = document.querySelector('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => el.classList.remove('show'), 2600);
}

const run = (fn) => fn().catch((e) => toast(e.message)).finally(render);

function ago(iso) {
  const s = Math.max(0, (Date.now() - new Date(iso)) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

function cardEl(card) {
  const i = COLUMNS.indexOf(card.column);
  const el = tpl.content.firstElementChild.cloneNode(true);
  const title = el.querySelector('.title');
  title.textContent = card.title;
  el.querySelector('.id').textContent = `#${card.id.slice(0, 4)}`;
  el.querySelector('.age').textContent = ago(card.createdAt);
  el.querySelector('[data-move="-1"]').disabled = i === 0;
  el.querySelector('[data-move="1"]').disabled = i === COLUMNS.length - 1;

  el.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.dataset.delete !== undefined) run(() => api(`/cards/${card.id}`, { method: 'DELETE' }));
    else run(() => move(card.id, COLUMNS[i + Number(btn.dataset.move)]));
  });
  // double-click the title to rename it (Enter saves, Escape cancels)
  title.addEventListener('dblclick', () => { title.contentEditable = 'true'; title.focus(); getSelection().selectAllChildren(title); });
  title.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); title.blur(); }
    if (e.key === 'Escape') { title.textContent = card.title; title.blur(); }
  });
  title.addEventListener('blur', () => {
    if (title.contentEditable !== 'true') return;
    title.contentEditable = 'false';
    const next = title.textContent.trim();
    if (next && next !== card.title) run(() => api(`/cards/${card.id}`, { method: 'PATCH', body: JSON.stringify({ title: next }) }));
    else title.textContent = card.title;
  });
  el.addEventListener('dragstart', (e) => { e.dataTransfer.setData('text/plain', card.id); el.classList.add('dragging'); });
  el.addEventListener('dragend', () => el.classList.remove('dragging'));
  return el;
}

const move = (id, column) => api(`/cards/${id}`, { method: 'PATCH', body: JSON.stringify({ column }) });

function columnEl(col, cards) {
  const section = document.createElement('section');
  section.className = 'column';
  section.dataset.col = col;
  section.innerHTML = `<h2>${LABELS[col]} <span class="count">${cards.length}</span></h2><div class="list"></div>`;
  const list = section.querySelector('.list');
  if (cards.length) list.append(...cards.map(cardEl));
  else list.innerHTML = '<div class="empty">Drop a card here</div>';
  section.addEventListener('dragover', (e) => { e.preventDefault(); section.classList.add('over'); });
  section.addEventListener('dragleave', (e) => { if (!section.contains(e.relatedTarget)) section.classList.remove('over'); });
  section.addEventListener('drop', (e) => {
    e.preventDefault();
    section.classList.remove('over');
    const id = e.dataTransfer.getData('text/plain');
    if (id) run(() => move(id, col));
  });
  return section;
}

async function render() {
  let cards = [];
  try { cards = await api('/cards'); } catch (e) { toast(e.message); }
  board.replaceChildren(...COLUMNS.map((col) => columnEl(col, cards.filter((c) => c.column === col))));
  const done = cards.filter((c) => c.column === 'done').length;
  document.querySelector('#done-count').textContent = done;
  document.querySelector('#total-count').textContent = cards.length;
  document.querySelector('#bar-fill').style.width = cards.length ? `${(done / cards.length) * 100}%` : '0';
}

document.querySelector('#add').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.querySelector('#title');
  const title = input.value;
  input.value = '';
  run(() => api('/cards', { method: 'POST', body: JSON.stringify({ title }) }));
});

document.querySelector('#theme').addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch { }
});

render();
