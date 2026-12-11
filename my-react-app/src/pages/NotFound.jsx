import { Link, useLocation } from 'react-router-dom';

export default function NotFound() {
  const { pathname } = useLocation();
  return (
    <section>
      <h1>Page not found</h1>
      <p>
        React Router has no page for <code>{pathname}</code>. Seeing this React page (and not the Nginx 404 page)
        means <code>try_files</code> is set up correctly.
      </p>
      <Link to="/">Go to the status page</Link>
    </section>
  );
}
