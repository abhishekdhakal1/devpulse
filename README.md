# DevPulse — Developer News & GitHub Trend Tracker

DevPulse is a full-stack developer dashboard that brings trending GitHub repositories and top Hacker News stories into one clean, light-themed interface. The soft pale-blue canvas, navy typography, and yellow, blue, and coral accents are borrowed from the design reference mockup. Browse the **Trending Repos**, **Tech News**, and **Saved Bookmarks** tabs, search live across all of them, and bookmark items with one click — bookmarks persist server-side in a local JSON file.

## Tech Stack

| Layer | Technology | Installed version |
| --- | --- | --- |
| Frontend | React 19 + Vite 8 | react 19.3.1, vite 8.4.6 |
| Styling | Tailwind CSS v4 via `@tailwindcss/vite` | tailwindcss 4.3.5, @tailwindcss/vite 4.3.5 |
| Icons | lucide-react | 1.96.0 |
| Backend | Node.js + Express 5 + cors | express 5.3.0, cors 2.8.6 |
| Persistence | JSON file (`server/bookmarks.json`) | — |
| Dev orchestration | concurrently (monorepo root) | 10.1.0 |

No database, API keys, or external services beyond the public GitHub and Hacker News APIs are used.

## Features

- **Three dashboard tabs** — "Trending Repos" (ranked 2-column cards), "Tech News" (ranked story list), and "Saved Bookmarks" (newest saved first), with per-tab counts and accessible keyboard navigation (arrow keys, Home/End).
- **Live client-side search** — multi-token, case-insensitive AND matching, scoped to the active tab:
  - Repos: title, full name, description, language, owner, license, topics.
  - News: title, author, domain, HN URL, plain-text snippet.
  - Bookmarks: the same fields based on the bookmark's source.
- **One-click bookmarks** — optimistic add/remove with rollback on failure, per-item pending state, disabled until the saved list has loaded, and a 404 on delete treated as "already removed".
- **Server-side persistence** — bookmarks are validated, sanitized, and written atomically to `server/bookmarks.json`; they survive restarts and are shared across browsers.
- **Resilient feed** — per-source in-memory cache (5 min TTL), manual refresh (`?refresh=1`) that bypasses cache, in-flight request deduplication, 15 s failure cooldown when stale data exists, stale-if-error fallback, and 10 s upstream timeouts.
- **Clear states** — loading skeletons, retryable error panels, empty and no-search-match states, a cached/partial-data notice banner, and auto-dismissing toasts (success, warning, error, info).
- **Live header and stats** — status pill with relative "last updated" time (ticks every 30 s), refresh button, and overview cards for repo count, news count, bookmark breakdown, and top language.
- **Clean, light UI** — pale blue canvas, navy ink, yellow/blue/coral accents, rounded white cards with soft shadows, mobile-first layout, accessible tabs/panels, skip-to-content link, focus rings, reduced-motion support, safe external links (`noopener noreferrer`), and avatars with initials fallback.

## Architecture

```
Browser (React SPA)
   │  fetch /api/...        dev: Vite proxies /api → http://localhost:5001
   ▼                         prod: Express serves client/dist on :5001
Express API (server/index.js)
   ├── GET /api/feed ──► per-source memory cache ──► GitHub Search API + HN Firebase API
   ├── GET/POST/DELETE /api/bookmarks ──► serialized queue ──► server/bookmarks.json
   └── /api/health
```

The client is a single-page app; all filtering happens in the browser. The server only exposes normalized, ready-to-render feed items and bookmark CRUD. In development, Vite (5173) proxies `/api` to Express (5001). In production, Express serves the built SPA from `client/dist` with an SPA fallback, so everything runs on port 5001.

## Folder Structure

```
devpulse-app/
├── package.json              # Root scripts, concurrently dev runner
├── package-lock.json
├── .gitignore
├── README.md
├── client/
│   ├── .env.example          # Optional VITE_API_URL
│   ├── index.html            # Light document shell, inline SVG favicon
│   ├── package.json
│   ├── vite.config.js        # React + Tailwind plugins, /api proxy, ports 5173/4173
│   └── src/
│       ├── main.jsx
│       ├── App.jsx           # Feed/bookmark state, optimistic toggles, tabs, search
│       ├── api.js            # fetch wrapper, timeouts, ApiError
│       ├── utils.js          # Formatting, safe URLs, search indexing, HN text strip
│       ├── index.css         # Tailwind v4 entry + theme/animations
│       ├── hooks/
│       │   ├── useNow.js     # 30 s clock for relative timestamps
│       │   └── useToasts.js  # Toast queue (max 4 visible)
│       └── components/
│           ├── Header.jsx
│           ├── StatsStrip.jsx
│           ├── Tabs.jsx
│           ├── SearchBar.jsx
│           ├── Panels.jsx    # Repos / News / Bookmarks panels
│           ├── RepoCard.jsx
│           ├── NewsCard.jsx
│           ├── BookmarkCard.jsx
│           ├── BookmarkButton.jsx
│           ├── Avatar.jsx
│           ├── Skeletons.jsx
│           ├── States.jsx    # Empty + error states
│           └── Toasts.jsx
└── server/
    ├── package.json
    ├── index.js              # Express API, cache, normalization, validation, JSON store
    ├── bookmarks.json        # Local bookmark store (tracked, starts as [])
    └── package-lock.json
```

`node_modules/` and `client/dist/` are generated and ignored by git. `reference/` holds local design-reference images (like `ui.png`) and is also gitignored so it is never pushed. `server/bookmarks.json` is intentionally tracked.

## Prerequisites

- **Node.js 20.19+ or 22.12+** (required by Vite 8; Node 22/24 LTS recommended). Tested on **Node 23.11.1 / npm 10.9.2**.
- npm (bundled with Node).
- Network access to `api.github.com` and `hacker-news.firebaseio.com`.
- **No API keys or tokens are needed.**

## Setup & Run

```bash
cd devpulse-app          # if not already in the project root
npm install              # root tooling (concurrently)
npm run install:all      # installs server, client, then root dependencies
npm run dev              # starts API (:5001) and Vite dev server (:5173)
```

Open **http://localhost:5173**. The backend listens on **http://127.0.0.1:5001**; the API base is `http://localhost:5001/api`, and Vite proxies `/api` from 5173 to 5001.

### Production mode

```bash
npm run build            # builds client/dist
npm run start            # Express on :5001, serving client/dist + /api
```

Open **http://localhost:5001**. The server checks for `client/dist/index.html` at boot, so build before starting (restart the server after a rebuild).

### Preview the client build with the API proxy

```bash
npm run preview --prefix client   # http://localhost:4173, proxies /api → :5001
```

`vite preview` requires a prior `npm run build`.

All root scripts (**`dev`**, **`dev:server`**, **`dev:client`**, **`build`**, **`start`**, **`install:all`**) are listed in [Scripts Reference](#scripts-reference). There are no test or lint scripts configured.

## Environment Variables

Server variables are read directly from `process.env` (no `dotenv` loader), so export them in your shell or process manager. Client variables live in `client/.env` (copy `client/.env.example`); `.env*` files are gitignored except `.env.example`. There is no root `.env.example`.

| Variable | Scope | Default | Purpose |
| --- | --- | --- | --- |
| `PORT` | Server | `5001` | API (and production SPA) port |
| `HOST` | Server | `127.0.0.1` | Bind address. Set `0.0.0.0` to expose on the LAN — only intentionally |
| `CORS_ORIGIN` | Server | `http://localhost:5173,http://localhost:4173,http://127.0.0.1:5173,http://127.0.0.1:4173` | Comma-separated allowlist override. `*` reflects any origin. Requests with no `Origin` header are always allowed |
| `VITE_API_URL` | Client | empty (relative `/api`) | Full API origin for builds where `/api` is not proxied, e.g. `http://localhost:5001` |
| `VITE_API_PROXY_TARGET` | Vite config (`client/vite.config.js`) | `http://localhost:5001` | Target for the dev and preview `/api` proxy. Read from `process.env` when Vite starts — set it in the shell, not in `client/.env` |

Example — run the API on a different port:

```bash
PORT=5002 npm run dev:server
# in another terminal:
VITE_API_PROXY_TARGET=http://localhost:5002 npm run dev:client
```

## API Endpoints

Base URL: `http://localhost:5001/api`. All responses are JSON. Errors use the shape `{ "error": "message" }` (the feed 502 adds `errors` and `fetchedAt`).

### `GET /api/health`

Liveness check. **200**

```json
{ "ok": true, "service": "devpulse-server", "version": "1.0.0", "uptime": 42, "timestamp": "2026-12-27T11:45:03.585Z" }
```

### `GET /api/feed`

Returns normalized GitHub repos and Hacker News stories. Query `refresh=1` (also `true` or `yes`, case-insensitive) bypasses the cache and cooldown; any other value is ignored.

```json
{
  "repos": [{
    "id": "gh-132750724", "source": "github", "title": "codecrafters-io/build-your-own-x",
    "fullName": "codecrafters-io/build-your-own-x", "url": "https://github.com/codecrafters-io/build-your-own-x",
    "description": "Master programming by recreating your favorite technologies from scratch.",
    "owner": "codecrafters-io", "avatarUrl": "https://avatars.githubusercontent.com/u/58904235?v=4",
    "stars": 571358, "forks": 53233, "language": "Markdown", "topics": ["awesome-list", "free"],
    "openIssues": 679, "license": null, "homepage": "https://codecrafters.io", "archived": false,
    "updatedAt": "2026-12-27T11:42:30Z", "pushedAt": "2026-12-22T06:37:35Z"
  }],
  "news": [{
    "id": "hn-51071146", "source": "hackernews", "title": "Dav1d 1.6.0 Concorde",
    "url": "https://jbkempf.com/blog/2026/dav1d-1.6.0/", "hnUrl": "https://news.ycombinator.com/item?id=51071146",
    "author": "ksec", "score": 146, "comments": 29, "snippet": null, "timestamp": 1798354128, "isTextPost": false
  }],
  "fetchedAt": "2026-12-27T11:45:05.649Z", "stale": false, "errors": {}, "totalCount": 13246,
  "sources": {
    "github": { "fetchedAt": "2026-12-27T11:45:04.179Z", "stale": false },
    "hackernews": { "fetchedAt": "2026-12-27T11:45:05.649Z", "stale": false }
  }
}
```

- `repos[]`: `id` (`gh-<id>`), `source`, `title`, `fullName`, `url`, `description`, `owner`, `avatarUrl`, `stars`, `forks`, `language`, `topics`, `openIssues`, `license`, `homepage`, `archived`, `updatedAt`, `pushedAt`.
- `news[]`: `id` (`hn-<id>`), `source`, `title`, `url` (external URL, or the HN item page for text posts), `hnUrl`, `author`, `score`, `comments`, `snippet` (raw HN HTML text, trimmed to 1200 chars, or `null`; the client renders it as plain text), `timestamp` (Unix seconds), `isTextPost`.
- `totalCount`: GitHub search `total_count` (repos with 5k+ stars), or `null` when repos are unavailable.
- `sources`: only the sources that returned data, each with `fetchedAt` and `stale`.
- `errors`: object keyed by `github` and/or `hackernews` with a user-safe message.
- `fetchedAt`: newest source timestamp normally; when stale, the oldest stale source timestamp.

**Caching and failure behavior**

- Each source is cached in memory for **5 minutes** (`FEED_TTL_MS`). The cache resets on server restart.
- Concurrent requests share one in-flight fetch per source.
- Each upstream request times out after **10 s**.
- On upstream failure with cached data, the API returns **200** with the stale data, `stale: true`, `sources.<name>.stale: true`, and `errors.<name>`.
- After a failure, stale data is served without retrying upstream for **15 s** (failure cooldown). `?refresh=1` bypasses this.
- If one source fails with no cache but the other succeeds, the API returns **200** with `[]` for the failed source and an `errors` entry.
- If **both** sources fail with no cached data, the API returns **502**:

```json
{
  "error": "Unable to load feed data from GitHub and Hacker News right now. Please try again shortly.",
  "errors": { "github": "GitHub API rate limit reached. Try again in a minute.", "hackernews": "Could not reach Hacker News." },
  "fetchedAt": "2026-12-27T11:45:05.649Z"
}
```

- Unexpected server errors return **500** `{ "error": "Unexpected server error while building the feed." }`.

### `GET /api/bookmarks`

Returns saved bookmarks in stored order (newest saved first). **200**

```json
{
  "bookmarks": [
    {
      "id": "hn-51071146",
      "source": "hackernews",
      "title": "Dav1d 1.6.0 Concorde",
      "url": "https://jbkempf.com/blog/2026/dav1d-1.6.0/",
      "hnUrl": "https://news.ycombinator.com/item?id=51071146",
      "author": "ksec",
      "score": 146,
      "comments": 29,
      "snippet": null,
      "timestamp": 1798354128,
      "isTextPost": false,
      "savedAt": "2026-12-27T11:45:10.000Z"
    }
  ]
}
```

GitHub bookmarks mirror the repo feed fields above plus `savedAt`. If the store file is missing it is created on boot as `[]`; a corrupt file is backed up and treated as empty (see [Bookmark persistence](#bookmark-persistence)).

### `POST /api/bookmarks`

Accepts either a wrapped body `{ "item": FeedItem }` or a raw feed item. If an `item` property is present it must be an object and is used as the candidate.

- **201 Created** — `{ "bookmark": { ...sanitizedItem, "savedAt": "ISO timestamp" } }` (new item is prepended).
- **200 OK** — duplicate `id`; returns the already-stored bookmark unchanged (idempotent).
- **400 Bad Request** — validation error, e.g. `{ "error": "Bookmark \"source\" must be either \"github\" or \"hackernews\"." }`.

```bash
curl -X POST http://localhost:5001/api/bookmarks \
  -H 'Content-Type: application/json' \
  -d '{"item":{"id":"hn-51071146","source":"hackernews","title":"Dav1d 1.6.0 Concorde","url":"https://jbkempf.com/blog/2026/dav1d-1.6.0/","author":"ksec","score":146,"comments":29,"timestamp":1798354128}}'
```

**Validation rules** (`server/index.js`)

| Field | Rule |
| --- | --- |
| Body | Plain JSON object, max 1 MB |
| `id` | Required non-empty string, trimmed, max 200 chars (e.g. `gh-132750724`, `hn-51071146`) |
| `source` | Required: exactly `github` or `hackernews` |
| `title` | Required non-empty string; stored trimmed, max 500 chars |
| URLs (`url`, `hnUrl`, `avatarUrl`, `homepage`) | Must parse as `http:` or `https:`, max 2048 chars; otherwise stored as `null` |
| `description`, `snippet` | Max 2000 chars (whitespace-trimmed); `null` if empty |
| `topics` | Max 20 unique strings, each max 60 chars |
| Numbers (`stars`, `forks`, `openIssues`, `score`, `comments`, `timestamp`) | Coerced to non-negative integers, default `0` |
| Dates (`updatedAt`, `pushedAt`) | Valid date string normalized to ISO, otherwise `null` |
| `owner` / `author`, `language` / `license` | Max 120 / 60 chars; unknown fields are dropped (whitelisted per source) |

For HN bookmarks, a missing/invalid `url` falls back to `hnUrl`, and `hnUrl` falls back to `https://news.ycombinator.com/item?id=<id>`.

### `DELETE /api/bookmarks/:id`

- **200 OK** — `{ "removed": true, "id": "gh-132750724" }`
- **404 Not Found** — `{ "error": "Bookmark not found" }`

```bash
curl -X DELETE http://localhost:5001/api/bookmarks/gh-132750724
```

### Error format and fallbacks

All API errors return `{ "error": "..." }`:

| Status | Case |
| --- | --- |
| 400 | Validation failure; malformed JSON `{ "error": "Invalid JSON body." }`; bad params |
| 404 | Unknown `/api/*` route `{ "error": "Not found" }`; missing bookmark |
| 413 | Request body over 1 MB `{ "error": "Request body is too large." }` |
| 415 | Unsupported encoding/charset `{ "error": "Unsupported request encoding." }` |
| 500 | Unhandled server/storage error `{ "error": "Internal server error." }` |
| 502 | Feed unavailable (both sources failed, no cache) |

Unknown `/api/*` paths always return JSON `{ "error": "Not found" }`, never the SPA HTML. Other Express/router 4xx errors keep their status with a generic `{ "error": "Bad request." }` or `{ "error": "Request failed." }`.

## Bookmark Persistence

- **File**: `server/bookmarks.json`, a JSON array of bookmark objects. It is tracked in git and starts as `[]`.
- **Atomic, serialized writes**: reads and writes run through a promise-chain lock (so concurrent `POST`/`DELETE` calls cannot lose updates), and each write goes to a unique temp file that is renamed over `bookmarks.json`.
- **Corrupt file recovery**: invalid JSON or an unexpected shape is renamed to `server/bookmarks.json.corrupt-<timestamp>-<pid>-<random>` — the ISO timestamp with `:` and `.` replaced by `-`, the process ID, and 6 random characters, e.g. `bookmarks.json.corrupt-2026-12-27T11-45-03-123Z-12345-a1b2c3` — then the server starts from an empty list. Backups are gitignored. An empty file means an empty list; invalid or duplicate entries are dropped on load.
- **IO errors** (e.g. permissions) are not masked as an empty list; requests fail with 500 and existing data is left untouched.
- At startup, a missing file is created and an existing file is read once to surface/repair corruption early.

## External Data Sources

### Hacker News Firebase API

- `https://hacker-news.firebaseio.com/v0/topstories.json` — returns an array of story IDs.
- `https://hacker-news.firebaseio.com/v0/item/{id}.json` — returns one item.

The server takes the first **15** IDs, fetches item details in parallel, skips items that are `dead`, `deleted`, not `type === "story"`, or lack a string `title`, and keeps the first **10** valid stories in rank order. Fields used: `id`, `by`, `time`, `type`, `title`, `url` (optional; absent for Ask HN/text posts), `score`, `descendants`, `text`, and the `dead`/`deleted` flags. `url` falls back to `https://news.ycombinator.com/item?id={id}`; `text` becomes `snippet` and `isTextPost` is `true` when no external URL exists.

### GitHub Search API

```
https://api.github.com/search/repositories?q=stars:%3E5000&sort=stars&order=desc&per_page=10
```

Requests are sent with `User-Agent: DevPulse-App`, `Accept: application/vnd.github+json`, and `X-GitHub-Api-Version: 2022-11-28`. The server keeps up to **10** repositories with stars above 5,000, sorted by stars descending (and exposes GitHub's `total_count` as `totalCount`). Fields used: `id`, `full_name` (fallback `name`), `html_url`, `description`, `owner.login`, `owner.avatar_url`, `stargazers_count`, `forks_count`, `language`, `topics`, `open_issues_count`, `license.spdx_id`, `homepage`, `archived`, `updated_at`, `pushed_at`.

Both APIs are called **unauthenticated**. GitHub's Search API allows roughly **10 requests per minute per IP** for unauthenticated clients; the 5-minute cache, 15 s failure cooldown, and stale-if-error behavior keep normal usage well below that. HTTP 403/429 responses from GitHub are mapped to a rate-limit message (when `x-ratelimit-remaining` is `0`, the status is 429, or GitHub's message mentions a rate limit) or a refusal message, and stale cached repos are served if available. The server does **not** read a `GITHUB_TOKEN` or any other credential.

## CORS & Security Notes

- **CORS allowlist**: browser origins must match `CORS_ORIGIN` (or the localhost/127.0.0.1 5173 and 4173 defaults). Disallowed origins receive no CORS headers, so browsers block the response. `*` in `CORS_ORIGIN` reflects any origin.
- **No-Origin requests allowed**: curl, same-origin, and server-to-server requests without an `Origin` header always work.
- **Loopback by default**: the server binds to `127.0.0.1`, keeping bookmark write endpoints off the LAN. Setting `HOST=0.0.0.0` exposes them — do this only intentionally, ideally behind a reverse proxy with authentication. The API has **no authentication or rate limiting**.
- **No secrets**: no API keys, tokens, or credentials are required or stored. `.env` files are gitignored (`!.env.example` preserved).
- **Input sanitization**: bookmark writes are whitelisted per source, length-limited, type-coerced, and URLs are restricted to `http:`/`https:`. Request bodies are capped at 1 MB, and `x-powered-by` is disabled.
- **Safe rendering**: outbound links are restricted to `http(s)` URLs and open with `target="_blank" rel="noopener noreferrer"`. HN snippets are converted to plain text with `DOMParser` (never injected as HTML), and all other text is rendered through React's escaping.
- **Corrupt-data safety**: bookmarks are written atomically; unreadable/corrupt files are preserved as backups rather than overwritten, and IO errors surface as 500 instead of silently resetting the list.

## How It Works

1. On mount, `App.jsx` requests `GET /api/feed` and `GET /api/bookmarks` in parallel; the server serves fresh per-source cache or fetches, normalizes, and caches each upstream.
2. The UI indexes items for client-side token search, filters the active tab, and re-renders relative timestamps every 30 s.
3. Bookmark clicks update the UI optimistically, call `POST`/`DELETE /api/bookmarks`, then reconcile with the response or roll back with an error toast.
4. Refresh calls `GET /api/feed?refresh=1`; a failed refresh keeps existing data and marks it stale.

## Scripts Reference

| Package | Script | Command / behavior |
| --- | --- | --- |
| root | `dev` | `concurrently -n server,client -c blue,green "npm run dev --prefix server" "npm run dev --prefix client"` |
| root | `dev:server` | `npm run dev --prefix server` (API with file watching) |
| root | `dev:client` | `npm run dev --prefix client` (Vite on 5173) |
| root | `build` | `npm run build --prefix client` (outputs `client/dist`) |
| root | `start` | `npm run start --prefix server` (serves `client/dist` when present) |
| root | `install:all` | `npm install --prefix server && npm install --prefix client && npm install` |
| server | `dev` | `node --watch index.js` |
| server | `start` | `node index.js` |
| client | `dev` | `vite --host localhost --port 5173` |
| client | `build` | `vite build` |
| client | `preview` | `vite preview --host localhost --port 4173` (run via `npm run preview --prefix client`; proxies `/api`) |

## Troubleshooting

| Symptom | Cause / Fix |
| --- | --- |
| `EADDRINUSE` on 5001 | Another process uses the port. Run `PORT=5002 npm run dev:server` and `VITE_API_PROXY_TARGET=http://localhost:5002 npm run dev:client` |
| Vite fails on port 5173 | The dev server uses `strictPort: true`; stop the conflicting process or edit `client/vite.config.js` (and add the new origin to `CORS_ORIGIN` if calling the API directly) |
| UI shows "GitHub API rate limit reached" / cached banner | Unauthenticated GitHub search limit hit. Cached repos are served with `stale: true` and `errors.github`; wait for the limit window to reset, click Refresh (`?refresh=1`) to force a retry. There is no token bypass in this app |
| Feed shows 502 | Both GitHub and Hacker News failed with no cached data. Check network access and retry |
| `Failed to fetch` / proxy errors in dev | Ensure the API is running on the port Vite proxies to (default 5001), or set `VITE_API_PROXY_TARGET` before starting Vite |
| Bookmarks file corrupt | Server logs the backup filename and continues with an empty list. Stop the server, restore the backup from `server/bookmarks.json.corrupt-*` as `server/bookmarks.json` (or inspect it) |
| Reset bookmarks | Stop the server, then write `printf '[]\n' > server/bookmarks.json` (or delete the file; it is recreated empty on boot) |
| Preview or production shows no UI | Run `npm run build` first; for `npm run start`, build before launching the server |
| CORS error from a custom origin | Add the origin to `CORS_ORIGIN` (comma-separated) and restart the server — env vars are read at boot |

## Developed by Abhishek Dhakal

Electronics Engineer & Full-Stack Developer · Kathmandu, Nepal

- GitHub: [@abhishekdhakal1](https://github.com/abhishekdhakal1)
- Profile: [github.com/abhishekdhakal1/abhishekdhakal1](https://github.com/abhishekdhakal1/abhishekdhakal1)
- LinkedIn: [linkedin.com/in/abhishekdhakal1](https://linkedin.com/in/abhishekdhakal1)
- Email: [abhishekdhakal1826@gmail.com](mailto:abhishekdhakal1826@gmail.com)
