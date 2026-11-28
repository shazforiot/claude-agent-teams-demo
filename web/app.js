// TaskBoard web UI (owner: frontend). Talks only to the API in SPEC.md.
const COLUMNS = ['todo', 'doing', 'done'];
const LABELS = { todo: 'To do', doing: 'Doing', done: 'Done' };
const board = document.querySelector('#board');

async function api(path, options = {}) {
  const res = await fetch(`/api${path}`, { headers: { 'Content-Type': 'application/json' }, ...options });
  if (!res.ok && res.status !== 204) throw new Error((await res.json()).error);
  return res.status === 204 ? null : res.json();
}

function cardEl(card) {
  const i = COLUMNS.indexOf(card.column);
  const el = document.createElement('article');
  el.className = 'card';
  el.innerHTML = `<p></p><div class="actions">
    <button data-move="-1" ${i === 0 ? 'disabled' : ''} aria-label="Move left">&larr;</button>
    <button data-move="1" ${i === COLUMNS.length - 1 ? 'disabled' : ''} aria-label="Move right">&rarr;</button>
    <button data-delete aria-label="Delete">&times;</button></div>`;
  el.querySelector('p').textContent = card.title;
  el.addEventListener('click', async (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.dataset.delete !== undefined) await api(`/cards/${card.id}`, { method: 'DELETE' });
    else await api(`/cards/${card.id}`, { method: 'PATCH', body: JSON.stringify({ column: COLUMNS[i + Number(btn.dataset.move)] }) });
    render();
  });
  return el;
}

async function render() {
  const cards = await api('/cards');
  board.replaceChildren(...COLUMNS.map((col) => {
    const list = cards.filter((c) => c.column === col);
    const section = document.createElement('section');
    section.innerHTML = `<h2>${LABELS[col]} <span>${list.length}</span></h2>`;
    section.append(...list.map(cardEl));
    return section;
  }));
}

document.querySelector('#add').addEventListener('submit', async (e) => {
  e.preventDefault();
  const input = document.querySelector('#title');
  await api('/cards', { method: 'POST', body: JSON.stringify({ title: input.value }) });
  input.value = '';
  render();
});

render();
