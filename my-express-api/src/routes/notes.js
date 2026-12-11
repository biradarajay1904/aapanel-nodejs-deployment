const express = require('express');
const store = require('../store');

const router = express.Router();

function validate(body, { partial = false } = {}) {
  const out = {};
  if (body.title !== undefined || !partial) {
    if (typeof body.title !== 'string' || !body.title.trim()) return { error: 'title is required' };
    if (body.title.length > 120) return { error: 'title must be 120 characters or fewer' };
    out.title = body.title.trim();
  }
  if (body.body !== undefined) {
    if (typeof body.body !== 'string') return { error: 'body must be a string' };
    if (body.body.length > 2000) return { error: 'body must be 2000 characters or fewer' };
    out.body = body.body.trim();
  } else if (!partial) {
    out.body = '';
  }
  if (body.done !== undefined) {
    if (typeof body.done !== 'boolean') return { error: 'done must be true or false' };
    out.done = body.done;
  }
  return { value: out };
}

// GET /api/notes
router.get('/', (req, res) => {
  res.json(store.list());
});

// GET /api/notes/:id
router.get('/:id', (req, res) => {
  const note = store.get(req.params.id);
  if (!note) return res.status(404).json({ error: 'Note not found' });
  return res.json(note);
});

// POST /api/notes  { title, body? }
router.post('/', (req, res) => {
  const { error, value } = validate(req.body || {});
  if (error) return res.status(400).json({ error });
  return res.status(201).json(store.create(value));
});

// PATCH /api/notes/:id  { title?, body?, done? }
router.patch('/:id', (req, res) => {
  const { error, value } = validate(req.body || {}, { partial: true });
  if (error) return res.status(400).json({ error });
  const note = store.update(req.params.id, value);
  if (!note) return res.status(404).json({ error: 'Note not found' });
  return res.json(note);
});

// DELETE /api/notes/:id
router.delete('/:id', (req, res) => {
  if (!store.remove(req.params.id)) return res.status(404).json({ error: 'Note not found' });
  return res.status(204).end();
});

module.exports = router;
