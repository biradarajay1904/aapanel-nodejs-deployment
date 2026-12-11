# my-express-api

NodeJS + ExpressJS API, set up to be deployed on aaPanel with PM2 and an Nginx reverse proxy (aaPanel 8.0.8 deployment guide, section 5). Frontend: [my-react-app](../my-react-app).

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Health check: status, version, environment, uptime |
| GET | `/api/notes` | List notes |
| GET | `/api/notes/:id` | One note |
| POST | `/api/notes` | Create `{ "title": "...", "body": "..." }` |
| PATCH | `/api/notes/:id` | Update `title`, `body` or `done` |
| DELETE | `/api/notes/:id` | Delete |

Notes are kept in `data/notes.json` (no database needed, ignored by Git).

## What the code does for the deployment (guide 5.1)

- Reads `PORT` from `.env` (default 5000), the same number as the aaPanel reverse-proxy target.
- Listens on `127.0.0.1`, so only Nginx on the same machine can reach it.
- `app.set('trust proxy', 1)` because it sits behind Nginx.
- CORS allows only the origins in `CORS_ORIGIN` (comma-separated list allowed).

## Files

| File | Purpose |
| --- | --- |
| `server.js` | Entry file |
| `src/routes/notes.js`, `src/store.js` | Notes API and JSON-file storage |
| `ecosystem.config.js` | PM2 settings: name `my-api`, working folder = this repo |
| `.env.example` | Copy to `.env` on the server |
| `deploy-backend.sh` | Update on the server: pull, install, PM2 restart, health check |
| `docs/LOCALHOST-AAPANEL-STEPS.md` | Full aaPanel steps for running on localhost without a domain |

## Run locally (without aaPanel)

```bash
npm install
cp .env.example .env        # Windows: copy .env.example .env
npm run dev                 # http://127.0.0.1:5000/api/health
```

## Deploy on aaPanel (short version)

```bash
cd /www/wwwroot/api.test                      # or your API domain folder
git clone -b main https://github.com/YOUR_GITHUB_USERNAME/my-express-api.git .
npm ci --omit=dev
cp .env.example .env && nano .env && chmod 600 .env
pm2 start ecosystem.config.js
pm2 save && pm2 startup                       # run the printed command, then pm2 save again
curl http://127.0.0.1:5000/api/health
```

Then add the reverse proxy in **Website > Conf > Reverse proxy**: Proxy dir `/`, Target URL `http://127.0.0.1:5000`.

Later updates: `bash deploy-backend.sh`. Full steps: [docs/LOCALHOST-AAPANEL-STEPS.md](docs/LOCALHOST-AAPANEL-STEPS.md).
