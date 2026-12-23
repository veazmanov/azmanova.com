#!/usr/bin/env bash
#
# deploy.sh
#
# Deploys the static azmanova.com site to the Hetzner host.
# The matching Caddy site block is in README.md.
#

set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" &>/dev/null && pwd)"

REMOTE_HOST="hetzner"
REMOTE_DIR="~/html/azmanova"
SITE_DIR="${SCRIPT_DIR}/_site"

cd "$SCRIPT_DIR"
npm run build

for file in index.html about.html css/style.css fonts/fonts.css; do
    if [[ ! -f "${SITE_DIR}/${file}" ]]; then
        echo "Error: missing local file: ${SITE_DIR}/${file}" >&2
        exit 1
    fi
done

echo "==> Ensuring remote directory exists..."
ssh "$REMOTE_HOST" "mkdir -p $REMOTE_DIR"

echo "==> Uploading site files..."
rsync -avz --delete --exclude '.DS_Store' "${SITE_DIR}/" "${REMOTE_HOST}:${REMOTE_DIR}/"

echo "==> Deployment complete!"
echo "https://azmanova.vjbe.net"
