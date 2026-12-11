import { NavLink, Route, Routes } from 'react-router-dom';
import { APP_NAME } from './api.js';
import Home from './pages/Home.jsx';
import Notes from './pages/Notes.jsx';
import NoteDetail from './pages/NoteDetail.jsx';
import About from './pages/About.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <div className="layout">
      <header className="topbar">
        <span className="brand">{APP_NAME}</span>
        <nav>
          <NavLink to="/" end>
            Status
          </NavLink>
          <NavLink to="/notes">Notes</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
      </header>

      <main className="content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/notes" element={<Notes />} />
          <Route path="/notes/:id" element={<NoteDetail />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <footer className="footer">React + Vite frontend, Express API behind Nginx, deployed with aaPanel</footer>
    </div>
  );
}
