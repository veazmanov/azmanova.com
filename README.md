# azmanova.com

Eleventy 3 site based on the 2026-11-10 snapshot of the original ASP.NET Core site.

## Local development

Use Node.js 22 and run `npm ci` after cloning.

    npm run dev       # http://localhost:8090 with live reload
    ./dev.sh --open   # also open the browser
    npm run build     # generate _site/

For production URL and cache rules, run `npm run watch` and start
`caddy run --config Caddyfile.dev --adapter caddyfile` in another terminal
instead of running the Eleventy preview server.

## Editing

- Edit the Nunjucks pages in `site/`. Front matter controls the title,
  description, active navigation section, breadcrumbs and optional scripts.
- Edit shared markup in `site/_includes/base.njk`. Page-specific JSON-LD
  lives under `site/_includes/metadata/` at the matching relative path.
- Eleventy writes `site/about.njk` to `_site/about.html`, served at `/about`.
  `site/sitemap.njk` lists every page automatically.
- Events live in `site/_data/events.json`, newest first. Each entry is
  listed on `/events` and gets its own page at `/events/<slug>`, built by
  `site/events/event.njk`. To add an event, copy an entry and give it a
  unique `slug`; `schema` is its JSON-LD for search engines.
- Assets are copied unchanged. Paths are case-sensitive, including
  `/documents/Events/`. Bump `assetVersion` in `eleventy.config.js` after
  CSS or JS changes because Caddy caches those files for a year.

## Deploy

    ./deploy.sh   # builds and syncs _site/ to hetzner:~/html/azmanova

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
