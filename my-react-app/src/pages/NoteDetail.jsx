import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';

// A route with a parameter: refresh this page to prove try_files works for deep links.
export default function NoteDetail() {
  const { id } = useParams();
  const [note, setNote] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .getNote(id)
      .then(setNote)
      .catch((err) => setError(err.message));
  }, [id]);

  return (
    <section>
      <p>
        <Link to="/notes">Back to notes</Link>
      </p>
      {error && <p className="error-text">{error}</p>}
      {!error && !note && <p className="muted">Loading...</p>}
      {note && (
        <article className="note-detail">
          <h1>{note.title}</h1>
          <p className="muted">
            {note.done ? 'Done' : 'Open'} · created {new Date(note.createdAt).toLocaleString()}
          </p>
          {note.body ? <p className="note-body">{note.body}</p> : <p className="muted">No details.</p>}
        </article>
      )}
    </section>
  );
}
