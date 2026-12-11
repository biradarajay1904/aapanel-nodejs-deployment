// Entry file started by PM2 (see ecosystem.config.js or: pm2 start server.js --name my-api)
// dotenv reads .env from the current working directory, so always start PM2 from the project folder.
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const notesRouter = require('./src/routes/notes');
const pkg = require('./package.json');

const app = express();

const PORT = Number(process.env.PORT) || 5000;
// 127.0.0.1 = only Nginx on the same machine can reach the app (guide section 5.1).
// Set HOST=0.0.0.0 only if you need to reach it directly during local development.
const HOST = process.env.HOST || '127.0.0.1';

// We sit behind the Nginx reverse proxy, so trust the X-Forwarded-* headers it sends.
app.set('trust proxy', 1);

// CORS_ORIGIN may hold one origin or a comma-separated list, written exactly as the
// browser sends it: scheme + host (+ port), no trailing slash.
// Example: CORS_ORIGIN=http://app.test,http://localhost:5173
const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Requests without an Origin header (curl, server-to-server) are allowed.
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(null, false);
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '100kb' }));

// Small request log; PM2 writes it to ~/.pm2/logs/<name>-out.log
app.use((req, res, next) => {
  const started = Date.now();
  res.on('finish', () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - started}ms ip=${req.ip}`);
  });
  next();
});

// Health route: the simple URL used to test the whole chain (guide steps 5.8 and 5.11).
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    name: pkg.name,
    version: pkg.version,
    env: process.env.NODE_ENV || 'development',
    uptimeSeconds: Math.round(process.uptime()),
    time: new Date().toISOString(),
  });
});

app.use('/api/notes', notesRouter);

// Unknown API routes
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

app.get('/', (req, res) => {
  res.json({ message: `${pkg.name} is running. Try GET /api/health` });
});

// Central error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({
    error: status === 500 && process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
  });
});

app.listen(PORT, HOST, () => {
  console.log(`API listening on http://${HOST}:${PORT} (NODE_ENV=${process.env.NODE_ENV || 'development'})`);
  console.log(`CORS allowed origins: ${allowedOrigins.length ? allowedOrigins.join(', ') : '(none set)'}`);
});
