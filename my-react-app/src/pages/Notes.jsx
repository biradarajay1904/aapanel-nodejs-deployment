import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setNotes(await api.listNotes());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const note = await api.createNote({ title, body });
      setNotes((prev) => [note, ...prev]);
      setTitle('');
      setBody('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleDone(note) {
    try {
      const updated = await api.updateNote(note.id, { done: !note.done });
      setNotes((prev) => prev.map((n) => (n.id === note.id ? updated : n)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(note) {
    try {
      await api.deleteNote(note.id);
      setNotes((prev) => prev.filter((n) => n.id !== note.id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <h1>Notes</h1>
      <p className="muted">Stored by the Express API in a JSON file, so they survive pm2 restart.</p>

      <form className="note-form" onSubmit={handleAdd}>
        <input
          type="text"
          placeholder="Title"
          value={title}
          maxLength={120}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <textarea
          placeholder="Details (optional)"
          value={body}
          maxLength={2000}
          rows={3}
          onChange={(e) => setBody(e.target.value)}
        />
        <button type="submit" disabled={saving || !title.trim()}>
          {saving ? 'Saving...' : 'Add note'}
        </button>
      </form>

      {error && <p className="error-text">{error}</p>}
      {loading ? (
        <p className="muted">Loading...</p>
      ) : notes.length === 0 ? (
        <p className="muted">No notes yet.</p>
      ) : (
        <ul className="notes">
          {notes.map((note) => (
            <li key={note.id} className={note.done ? 'done' : ''}>
              <label>
                <input type="checkbox" checked={note.done} onChange={() => toggleDone(note)} />
                <Link to={`/notes/${note.id}`}>{note.title}</Link>
              </label>
              <button type="button" className="link-button" onClick={() => remove(note)}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
