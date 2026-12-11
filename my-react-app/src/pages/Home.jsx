import { useCallback, useEffect, useState } from 'react';
import { API_BASE_URL, api } from '../api.js';

// Deployment check page: proves the browser -> Nginx -> PM2 -> Express chain works.
export default function Home() {
  const [state, setState] = useState({ loading: true, data: null, error: null });

  const check = useCallback(async () => {
    setState({ loading: true, data: null, error: null });
    try {
      const data = await api.health();
      setState({ loading: false, data, error: null });
    } catch (err) {
      setState({ loading: false, data: null, error: err.message });
    }
  }, []);

  useEffect(() => {
    check();
  }, [check]);

  const { loading, data, error } = state;
  const statusClass = loading ? 'pending' : error ? 'down' : 'up';
  const statusText = loading ? 'Checking...' : error ? 'API not reachable' : 'API is up';

  return (
    <section>
      <h1>Deployment status</h1>

      <div className={`status-card ${statusClass}`}>
        <span className="dot" aria-hidden="true" />
        <strong>{statusText}</strong>
        <button type="button" onClick={check} disabled={loading}>
          Check again
        </button>
      </div>

      <table className="kv">
        <tbody>
          <tr>
            <th>Frontend origin</th>
            <td>{window.location.origin}</td>
          </tr>
          <tr>
            <th>API base URL (from .env at build time)</th>
            <td>{API_BASE_URL}</td>
          </tr>
          {data && (
            <>
              <tr>
                <th>API name / version</th>
                <td>
                  {data.name} {data.version}
                </td>
              </tr>
              <tr>
                <th>API environment</th>
                <td>{data.env}</td>
              </tr>
              <tr>
                <th>API uptime</th>
                <td>{data.uptimeSeconds} s</td>
              </tr>
            </>
          )}
          {error && (
            <tr>
              <th>Error</th>
              <td className="error-text">{error}</td>
            </tr>
          )}
        </tbody>
      </table>

      {error && (
        <div className="hint">
          <strong>If the API is not reachable, check in this order:</strong>
          <ol>
            <li>
              On the server: <code>pm2 list</code> shows <code>my-api</code> as online.
            </li>
            <li>
              <code>curl http://127.0.0.1:5000/api/health</code> answers on the server.
            </li>
            <li>The reverse proxy on the API site points to http://127.0.0.1:5000.</li>
            <li>
              The backend <code>CORS_ORIGIN</code> contains exactly <code>{window.location.origin}</code>.
            </li>
            <li>The hosts file on the computer running the browser maps both test domains.</li>
          </ol>
        </div>
      )}

      <p className="muted">
        Deep-link test: open <a href="/about">/about</a> or <a href="/some/deep/route">/some/deep/route</a> and
        press F5. If Nginx shows its own 404 page, the <code>try_files</code> rule is missing.
      </p>
    </section>
  );
}
