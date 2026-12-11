#!/usr/bin/env bash
# Roll back the frontend to an earlier build (guide section 4.4).
# Usage:
#   bash rollback-frontend.sh          # restore the newest backup (highest distN)
#   bash rollback-frontend.sh dist3    # restore a specific backup
# The faulty build is parked as dist_bad. Delete it later with: rm -rf dist_bad
set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$APP_DIR"

target="${1:-}"
if [ -z "$target" ]; then
  last=$(ls -d dist[0-9]* 2>/dev/null | sed 's/^dist//' | sort -n | tail -1 || true)
  if [ -z "$last" ]; then echo "No backups (distN folders) found."; exit 1; fi
  target="dist$last"
fi

if [ ! -d "$target" ]; then echo "$target does not exist. Available:"; ls -d dist* ; exit 1; fi
if [ -d dist_bad ]; then echo "dist_bad already exists. Remove it first: rm -rf dist_bad"; exit 1; fi

mv dist dist_bad
mv "$target" dist
echo "==> Restored $target as dist. Faulty build parked as dist_bad. Refresh the browser with Ctrl + F5."
ls -d dist*
