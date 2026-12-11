// Tiny JSON-file store so the demo needs no database.
// Data survives `pm2 restart` because it is written to disk (data/notes.json by default).
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_FILE = path.resolve(process.env.DATA_FILE || path.join(__dirname, '..', 'data', 'notes.json'));

function load() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

function save(notes) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  const tmp = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(notes, null, 2));
  fs.renameSync(tmp, DATA_FILE); // atomic replace
}

let notes = load();

module.exports = {
  list() {
    return [...notes].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  get(id) {
    return notes.find((n) => n.id === id) || null;
  },
  create({ title, body }) {
    const now = new Date().toISOString();
    const note = { id: crypto.randomUUID(), title, body, done: false, createdAt: now, updatedAt: now };
    notes.push(note);
    save(notes);
    return note;
  },
  update(id, changes) {
    const note = notes.find((n) => n.id === id);
    if (!note) return null;
    Object.assign(note, changes, { updatedAt: new Date().toISOString() });
    save(notes);
    return note;
  },
  remove(id) {
    const before = notes.length;
    notes = notes.filter((n) => n.id !== id);
    if (notes.length === before) return false;
    save(notes);
    return true;
  },
};
