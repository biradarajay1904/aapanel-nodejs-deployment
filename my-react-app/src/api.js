// All API calls go through here. The base URL comes from .env at BUILD time.
// Changing .env on the server has no effect until you run the build again.
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/+$/, '');
export const APP_NAME = import.meta.env.VITE_APP_NAME || 'My App';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    credentials: 'include',
    ...options,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error((data && data.error) || `Request failed with status ${res.status}`);
  }
  return data;
}

export const api = {
  health: () => request('/api/health'),
  listNotes: () => request('/api/notes'),
  getNote: (id) => request(`/api/notes/${encodeURIComponent(id)}`),
  createNote: (note) => request('/api/notes', { method: 'POST', body: JSON.stringify(note) }),
  updateNote: (id, changes) =>
    request(`/api/notes/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(changes) }),
  deleteNote: (id) => request(`/api/notes/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};
