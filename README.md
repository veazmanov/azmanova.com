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

Most content is data in `site/_data/`, one entry per item, newest first:

| File | Listed on | Own page |
| --- | --- | --- |
| `events.json` | `/events`, home page | `/events/<slug>` (`site/events/event.njk`) |
| `books.json` | `/books` | `/books/<slug>` (`site/books/book.njk`) |
| `articles.json` | `/articles-and-book-chapters`, home page | — |
| `commentaries.json` | `/commentaries`, home page | — |
| `videos.json` | book and book-launch pages | — |

- To add an item, copy an entry and edit it; give events and books a unique
  `slug`. Text fields may contain HTML (`<i>`, links). `schema` is the
  item's JSON-LD for search engines.
- To add an event, copy `templates/event.json` into `events.json` (any
  position; lists and pages sort by date). Only `slug`, `title`, `type` and
  `startDate` are required; delete optional fields you don't need. Leave out
  `schema`: its JSON-LD is generated from the other fields. `type` is one of
  `Event`, `Public Lecture`, `Interview`; `video` is a YouTube embed URL.
- An event whose `url` is a page on this site (e.g. `/events/book-launch`)
  links there and gets no generated page.
- Prose pages (`index`, `about`, `research`, `events/book-launch`) are plain
  Nunjucks in `site/`. Layout, header, footer and dark-mode toggle are in
  `site/_includes/base.njk`; list rows are `site/_includes/*-row.njk`.
- Styles are one file, `site/css/style.css`; colours are CSS variables with
  a dark set. Source Serif 4 is self-hosted in `site/fonts/`.
- Page-specific JSON-LD lives under `site/_includes/metadata/` at the
  matching relative path. `site/sitemap.njk` lists every page automatically.
- Eleventy writes `site/about.njk` to `_site/about.html`, served at `/about`.
- Assets are copied unchanged. Paths are case-sensitive, including
  `/documents/Events/`. Bump `assetVersion` in `eleventy.config.js` after
  CSS, JS or font changes because Caddy caches those files for a year.

## Deploy

    ./deploy.sh   # builds and syncs _site/ to hetzner:~/html/azmanova

Caddy site block to add to caddy-config:

    azmanova.vjbe.net {
    	root * /home/elgersmav/html/azmanova
    	encode gzip
    	@trailing path_regexp trailing ^(/.+)/$
    	redir @trailing {re.trailing.1} permanent
    	redir /home / permanent
    	@versioned path /css/* /js/* /fonts/*
    	header @versioned Cache-Control "public, max-age=31536000"
    	@media path /images/* /documents/* /favicon.ico
    	header @media Cache-Control "public, max-age=2592000"
    	try_files {path} {path}.html {path}/index.html
    	file_server
    }

When it goes live on the real domain, also redirect `www.azmanova.com` →
`azmanova.com` (or the reverse; the sitemap and JSON-LD use `www`).
