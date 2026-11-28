// JSON file store for TaskBoard cards (owner: backend)
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { randomUUID } from 'node:crypto';

export const COLUMNS = ['todo', 'doing', 'done'];

export function createStore(file) {
  async function load() {
    try {
      return JSON.parse(await readFile(file, 'utf8'));
    } catch (err) {
      if (err.code === 'ENOENT') return [];
      throw err;
    }
  }

  async function save(cards) {
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, JSON.stringify(cards, null, 2));
  }

  return {
    list: load,
    async add(title) {
      const cards = await load();
      const card = { id: randomUUID(), title, column: 'todo', createdAt: new Date().toISOString() };
      cards.push(card);
      await save(cards);
      return card;
    },
    async update(id, changes) {
      const cards = await load();
      const card = cards.find((c) => c.id === id);
      if (!card) return null;
      Object.assign(card, changes);
      await save(cards);
      return card;
    },
    async remove(id) {
      const cards = await load();
      const left = cards.filter((c) => c.id !== id);
      if (left.length === cards.length) return false;
      await save(left);
      return true;
    },
  };
}
