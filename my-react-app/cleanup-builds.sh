#!/usr/bin/env bash
# Keep only the newest 3 backups (guide section 4.5).
# Usage:  bash cleanup-builds.sh          # dry run, only prints what would be deleted
#         bash cleanup-builds.sh --yes    # delete them
set -euo pipefail
cd "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
KEEP="${KEEP:-3}"
old=$(ls -d dist[0-9]* 2>/dev/null | sort -V | head -n -"$KEEP" || true)
if [ -z "$old" ]; then echo "Nothing to clean."; exit 0; fi
echo "Old builds:"; echo "$old"
if [ "${1:-}" = "--yes" ]; then echo "$old" | xargs -r rm -rf; echo "Deleted."; else echo "Dry run. Re-run with --yes to delete."; fi
