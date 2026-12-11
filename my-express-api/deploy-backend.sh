#!/usr/bin/env bash
# Update the backend on the server (guide section 6.1).
# Usage (from anywhere):  bash /www/wwwroot/api.test/deploy-backend.sh
set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BRANCH="${BRANCH:-main}"
PM2_NAME="${PM2_NAME:-my-api}"

cd "$APP_DIR"
echo "==> Deploying $PM2_NAME from $APP_DIR (branch $BRANCH)"
echo "==> Current commit: $(git rev-parse --short HEAD)"

git pull origin "$BRANCH"
npm ci --omit=dev

if pm2 describe "$PM2_NAME" > /dev/null 2>&1; then
  pm2 restart "$PM2_NAME" --update-env
else
  pm2 start ecosystem.config.js
fi
pm2 save

echo "==> Now running commit: $(git rev-parse --short HEAD)"
sleep 2
PORT_VALUE="$(grep -E '^PORT=' .env 2>/dev/null | cut -d= -f2 || true)"
curl -fsS "http://127.0.0.1:${PORT_VALUE:-5000}/api/health" && echo || {
  echo "Health check failed. Read: pm2 logs $PM2_NAME --err --lines 100"; exit 1; }
