#!/usr/bin/env bash
# One-command frontend deploy (guide sections 4.2 and 4.3).
# Builds into dist_new while the live dist keeps serving visitors, then swaps:
#   old dist -> distN (backup),  dist_new -> dist (live)
# Usage:  bash /www/wwwroot/app.test/deploy-frontend.sh
set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BRANCH="${BRANCH:-main}"

cd "$APP_DIR"

if [ ! -f .env ]; then
  echo "Missing .env in $APP_DIR. Create it first: cp .env.example .env  (then edit it)"
  exit 1
fi

echo "==> Pulling $BRANCH"
git pull origin "$BRANCH"

echo "==> Installing packages"
npm ci

echo "==> Building into dist_new (live dist untouched)"
rm -rf dist_new
npm run build -- --outDir dist_new

# next backup number = highest existing distN + 1 (starts at 2)
last=$(ls -d dist[0-9]* 2>/dev/null | sed 's/^dist//' | sort -n | tail -1 || true)
n=$(( ${last:-1} + 1 ))

if [ -d dist ]; then
  mv dist "dist$n"
  echo "==> Previous build saved as dist$n"
fi
mv dist_new dist

echo "==> Deployed commit $(git rev-parse --short HEAD). Builds on disk:"
ls -d dist*
