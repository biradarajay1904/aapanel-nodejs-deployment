# my-react-app

ReactJS (Vite) frontend, set up to be deployed on aaPanel as a static site served from `dist` (aaPanel 8.0.8 deployment guide, sections 3 and 4). Backend: [my-express-api](../my-express-api).

## Pages

| Route | Purpose |
| --- | --- |
| `/` | Deployment status: calls `/api/health` and shows frontend origin, API URL, API version |
| `/notes` | Notes list (create, tick, delete) through the API |
| `/notes/:id` | One note: refresh it to test the Nginx `try_files` rule |
| `/about` | Page that exists only in React Router |
| anything else | The app's own "Page not found" (proves `try_files` works) |

## Configuration

`.env` (copy from `.env.example`) is read **at build time**. Values are public, never put secrets here.

| Variable | Localhost aaPanel | Real domain later |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://api.test` | `https://api.yourdomain.com` |
| `VITE_APP_NAME` | `My App` | your app name |

## Files

| File | Purpose |
| --- | --- |
| `deploy-frontend.sh` | Pull, `npm ci`, build into `dist_new`, old `dist` becomes `distN`, `dist_new` becomes `dist` |
| `rollback-frontend.sh` | Restore the newest (or a named) `distN`, park the faulty build as `dist_bad` |
| `cleanup-builds.sh` | Keep only the latest 3 backups (dry run by default) |
| `docs/LOCALHOST-AAPANEL-STEPS.md` | Full aaPanel steps for running on localhost without a domain |

## Run locally (without aaPanel)

Start the backend first (`npm run dev` in my-express-api), then:

```bash
npm install
cp .env.example .env         # Windows: copy .env.example .env
# set VITE_API_BASE_URL=http://localhost:5000 in .env
npm run dev                  # http://localhost:5173
```

## Deploy on aaPanel (short version)

```bash
cd /www/wwwroot/app.test                      # or your frontend domain folder
git clone -b main https://github.com/YOUR_GITHUB_USERNAME/my-react-app.git .
npm ci
cp .env.example .env && nano .env
npm run build
```

Then in aaPanel: **Conf > Directory > Running directory** = `/dist`, and in **Conf > Config** add:

```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

Later updates: `bash deploy-frontend.sh`. Rollback: `bash rollback-frontend.sh`. Full steps: [docs/LOCALHOST-AAPANEL-STEPS.md](docs/LOCALHOST-AAPANEL-STEPS.md).
