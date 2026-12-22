#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
if [[ "${1:-}" == "--open" ]]; then
    shift
    (sleep 2 && open http://localhost:8090) &
fi
exec npm run dev -- "$@"
