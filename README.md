# azmanova.com

Static copy of azmanova.com, taken on 2026-11-10 from the old ASP.NET Core
(Kestrel/Azure) site. Edit the HTML in `site/` directly.

- `site/` is the web root. Pages are `about.html` etc., but every link uses the old
  extensionless URLs (`/about`), so the server must try `{path}.html`.
- URLs are case-sensitive: PDFs live in `/documents/Events/` (capital E).
- Removed from the original: the Azure Application Insights telemetry script.
- Fixed: 3 event PDF links that 404'd on the live site (`/documents/events/` → `Events`).
- Lighthouse fixes (2026-11-10): accessible contrast colours (theme greens/greys
  darkened slightly), labels on icon links and video embeds, zoom allowed, image
  width/height, JPEGs recompressed (q80), working Popper.js, favicon added.

**Editing CSS or JS?** Caddy caches `/css/*` and `/js/*` for a year, so bump the
`?v=20261110` query on the links (find-and-replace across `site/`) or visitors
keep the old file.

## Preview locally

    ./dev.sh          # http://localhost:8090
    ./dev.sh --open   # ...and open it in the browser

## Deploy

    ./deploy.sh   # rsyncs site/ to hetzner:~/html/azmanova

Caddy site block to add to caddy-config:

    azmanova.vjbe.net {
    	root * /home/elgersmav/html/azmanova
    	encode gzip
    	@trailing path_regexp trailing ^(/.+)/$
    	redir @trailing {re.trailing.1} permanent
    	redir /home / permanent
    	@versioned path /css/* /js/*
    	header @versioned Cache-Control "public, max-age=31536000"
    	@media path /images/* /documents/* /favicon.ico
    	header @media Cache-Control "public, max-age=2592000"
    	try_files {path} {path}.html {path}/index.html
    	file_server
    }

When it goes live on the real domain, also redirect `www.azmanova.com` →
`azmanova.com` (or the reverse; the sitemap and JSON-LD use `www`).
