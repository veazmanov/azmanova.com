#!/usr/bin/env bash
#
# dev.sh
#
# Serves site/ locally with Caddy, using the same URL rules as production
# (extensionless URLs, redirects, cache headers). Ctrl+C to stop.
#
#   ./dev.sh          serve on http://localhost:8090
#   ./dev.sh --open   ...and open it in the browser
#

set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" &>/dev/null && pwd)"
cd "$SCRIPT_DIR"

URL="http://localhost:8090"

if ! command -v caddy &>/dev/null; then
    echo "Error: caddy not found. Install it with: brew install caddy" >&2
    exit 1
fi

if lsof -nP -iTCP:8090 -sTCP:LISTEN &>/dev/null; then
    echo "Port 8090 is already in use; is the site already running? (${URL})" >&2
    exit 1
fi

if [[ "${1:-}" == "--open" ]]; then
    (sleep 1 && open "$URL") &
fi

echo "==> Serving site/ at ${URL} (Ctrl+C to stop)"
exec caddy run --config Caddyfile.dev --adapter caddyfile
