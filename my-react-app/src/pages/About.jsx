export default function About() {
  return (
    <section>
      <h1>About</h1>
      <p>
        This page exists only in React Router. There is no <code>about.html</code> on the server. If you refreshed
        this page and it still loads, the Nginx rule <code>try_files $uri $uri/ /index.html;</code> is working.
      </p>
      <ul>
        <li>Frontend: React + Vite, served by Nginx from the dist folder.</li>
        <li>Backend: Express on 127.0.0.1:5000, kept alive by PM2, reached through an Nginx reverse proxy.</li>
        <li>Releases: each new build replaces dist, the previous build is kept as dist2, dist3 and so on.</li>
      </ul>
    </section>
  );
}
