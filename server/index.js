// DevPulse API server
// - GET  /api/health
// - GET  /api/feed          (normalized GitHub + Hacker News, 5 min in-memory cache, stale-if-error)
// - GET  /api/bookmarks     (persisted to ./bookmarks.json next to this file)
// - POST /api/bookmarks     (idempotent by item id)
// - DELETE /api/bookmarks/:id
// - Serves ../client/dist (when built) with SPA fallback on non-API GET routes.
import express from 'express';
import cors from 'cors';
import { promises as fs } from 'node:fs';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 5001;
// Bind to loopback by default so local bookmark write endpoints are not exposed to the LAN.
// Override with HOST=0.0.0.0 (or a specific interface) when intentional.
const HOST = (process.env.HOST || '127.0.0.1').trim() || '127.0.0.1';
const CLIENT_DIST = path.resolve(__dirname, '..', 'client', 'dist');
const BOOKMARKS_FILE = path.join(__dirname, 'bookmarks.json');

// Browser origins allowed to call the API cross-origin. Override with a comma-separated
// CORS_ORIGIN list (use CORS_ORIGIN="*" to reflect any origin). Requests without an Origin
// header (curl, same-origin, server-to-server) are always allowed.
const DEFAULT_CORS_ORIGINS = [
  'http://localhost:5173',
  'http://localhost:4173',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:4173',
];
const CORS_ORIGIN_ENV =
  typeof process.env.CORS_ORIGIN === 'string' ? process.env.CORS_ORIGIN.trim() : '';
const ALLOWED_CORS_ORIGINS = new Set(
  (CORS_ORIGIN_ENV || DEFAULT_CORS_ORIGINS.join(','))
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
);

const FEED_TTL_MS = 5 * 60 * 1000;
const FAILURE_COOLDOWN_MS = 15 * 1000;
const UPSTREAM_TIMEOUT_MS = 10 * 1000;
const FEED_ITEM_LIMIT = 10;
const HN_CANDIDATE_COUNT = 15;

const GITHUB_SEARCH_URL =
  'https://api.github.com/search/repositories?q=stars:%3E5000&sort=stars&order=desc&per_page=10';
const HN_API_BASE = 'https://hacker-news.firebaseio.com/v0';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

class UpstreamError extends Error {
  constructor(message) {
    super(message);
    this.name = 'UpstreamError';
  }
}

function isTimeoutError(err) {
  return err?.name === 'TimeoutError' || err?.name === 'AbortError';
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function toCount(value) {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.floor(num);
}

// ---------------------------------------------------------------------------
// Upstream fetchers + normalizers
// ---------------------------------------------------------------------------

function normalizeRepo(repo) {
  const fullName = typeof repo.full_name === 'string' && repo.full_name.trim()
    ? repo.full_name.trim()
    : String(repo.name ?? '').trim();

  return {
    id: `gh-${repo.id}`,
    source: 'github',
    title: fullName,
    fullName,
    url: repo.html_url ?? null,
    description: typeof repo.description === 'string' && repo.description.trim() ? repo.description.trim() : null,
    owner: repo.owner?.login ?? null,
    avatarUrl: repo.owner?.avatar_url ?? null,
    stars: toCount(repo.stargazers_count),
    forks: toCount(repo.forks_count),
    language: repo.language ?? null,
    topics: Array.isArray(repo.topics)
      ? repo.topics.filter((t) => typeof t === 'string' && t.trim()).map((t) => t.trim())
      : [],
    openIssues: toCount(repo.open_issues_count),
    license: repo.license?.spdx_id ?? null,
    homepage: typeof repo.homepage === 'string' && repo.homepage.trim() ? repo.homepage.trim() : null,
    archived: Boolean(repo.archived),
    updatedAt: repo.updated_at ?? null,
    pushedAt: repo.pushed_at ?? null,
  };
}

async function fetchGithubRepos() {
  let res;
  try {
    res = await fetch(GITHUB_SEARCH_URL, {
      headers: {
        'User-Agent': 'DevPulse-App',
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
      },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
  } catch (err) {
    console.error('[devpulse-server] GitHub request error:', err?.message || err);
    throw new UpstreamError(
      isTimeoutError(err)
        ? 'GitHub request timed out. Please try again.'
        : 'Could not reach the GitHub API.'
    );
  }

  if (!res.ok) {
    let detail = '';
    try {
      const body = await res.json();
      detail = typeof body?.message === 'string' ? body.message : '';
    } catch {
      /* non-JSON error body */
    }
    const remaining = res.headers.get('x-ratelimit-remaining');
    console.error(`[devpulse-server] GitHub API responded ${res.status} (remaining=${remaining}): ${detail}`);

    if (res.status === 403 || res.status === 429) {
      const rateLimited = res.status === 429 || remaining === '0' || /rate limit/i.test(detail);
      throw new UpstreamError(
        rateLimited
          ? 'GitHub API rate limit reached. Try again in a minute.'
          : 'The GitHub API refused this request.'
      );
    }
    throw new UpstreamError(`GitHub API request failed (HTTP ${res.status}).`);
  }

  let payload;
  try {
    payload = await res.json();
  } catch {
    throw new UpstreamError('The GitHub API returned an unexpected response.');
  }

  if (!payload || !Array.isArray(payload.items)) {
    throw new UpstreamError('The GitHub API returned an unexpected response.');
  }

  const repos = payload.items
    .filter((repo) => repo && (typeof repo.id === 'number' || typeof repo.id === 'string') && repo.full_name)
    .slice(0, FEED_ITEM_LIMIT)
    .map(normalizeRepo);

  if (repos.length === 0) {
    throw new UpstreamError('GitHub returned no repositories.');
  }

  return {
    data: repos,
    totalCount: Number.isFinite(payload.total_count) ? payload.total_count : null,
  };
}

function normalizeStory(item) {
  const hnUrl = `https://news.ycombinator.com/item?id=${item.id}`;
  const hasExternalUrl = typeof item.url === 'string' && item.url.trim() !== '';

  return {
    id: `hn-${item.id}`,
    source: 'hackernews',
    title: typeof item.title === 'string' && item.title.trim() ? item.title.trim() : '(untitled)',
    url: hasExternalUrl ? item.url.trim() : hnUrl,
    hnUrl,
    author: typeof item.by === 'string' && item.by.trim() ? item.by.trim() : null,
    score: toCount(item.score),
    comments: toCount(item.descendants),
    snippet: typeof item.text === 'string' && item.text.trim() ? item.text.trim().slice(0, 1200) : null,
    timestamp: toCount(item.time),
    isTextPost: !hasExternalUrl,
  };
}

async function fetchHackerNews() {
  let ids;
  try {
    const res = await fetch(`${HN_API_BASE}/topstories.json`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    if (!res.ok) {
      console.error(`[devpulse-server] Hacker News topstories responded ${res.status}`);
      throw new UpstreamError('Hacker News is temporarily unavailable.');
    }
    ids = await res.json();
  } catch (err) {
    if (err instanceof UpstreamError) throw err;
    console.error('[devpulse-server] Hacker News topstories error:', err?.message || err);
    throw new UpstreamError(
      isTimeoutError(err)
        ? 'Hacker News request timed out. Please try again.'
        : 'Could not reach Hacker News.'
    );
  }

  if (!Array.isArray(ids)) {
    throw new UpstreamError('Hacker News returned an unexpected response.');
  }

  const candidateIds = ids
    .filter((id) => Number.isInteger(id) && id > 0)
    .slice(0, HN_CANDIDATE_COUNT);

  if (candidateIds.length === 0) {
    throw new UpstreamError('Hacker News returned no stories.');
  }

  const settled = await Promise.allSettled(
    candidateIds.map(async (id) => {
      const res = await fetch(`${HN_API_BASE}/item/${id}.json`, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
  );

  const stories = [];
  for (let i = 0; i < settled.length && stories.length < FEED_ITEM_LIMIT; i += 1) {
    const outcome = settled[i];
    if (outcome.status === 'rejected') {
      console.error(
        `[devpulse-server] Hacker News item ${candidateIds[i]} failed:`,
        outcome.reason?.message || outcome.reason
      );
      continue;
    }
    const item = outcome.value;
    if (item == null || item.dead || item.deleted || item.type !== 'story' || typeof item.title !== 'string') {
      continue;
    }
    stories.push(normalizeStory(item));
  }

  if (stories.length === 0) {
    throw new UpstreamError('Hacker News is temporarily unavailable.');
  }

  return { data: stories };
}

// ---------------------------------------------------------------------------
// Feed cache (per-source, stale-if-error, request dedupe, failure cooldown)
// ---------------------------------------------------------------------------

const sourceState = {
  github: {
    label: 'GitHub',
    fallbackError: 'Could not load trending repositories from GitHub.',
    data: null,
    fetchedAt: 0,
    totalCount: null,
    lastError: null,
    lastFailureAt: 0,
    pending: null,
  },
  hackernews: {
    label: 'Hacker News',
    fallbackError: 'Could not load stories from Hacker News.',
    data: null,
    fetchedAt: 0,
    totalCount: null,
    lastError: null,
    lastFailureAt: 0,
    pending: null,
  },
};

async function refreshSource(key, loader) {
  const state = sourceState[key];
  if (state.pending) return state.pending;

  const attempt = (async () => {
    try {
      const result = await loader();
      state.data = result.data;
      state.fetchedAt = Date.now();
      state.totalCount = result.totalCount ?? null;
      state.lastError = null;
      state.lastFailureAt = 0;
      return { ok: true };
    } catch (err) {
      const message = err instanceof UpstreamError ? err.message : state.fallbackError;
      state.lastError = message;
      state.lastFailureAt = Date.now();
      console.error(`[devpulse-server] ${state.label} request failed:`, err?.message || err);
      return { ok: false, error: message };
    } finally {
      state.pending = null;
    }
  })();

  state.pending = attempt;
  return attempt;
}

async function resolveSource(key, loader, { refresh, now }) {
  const state = sourceState[key];
  const hasData = Array.isArray(state.data);
  const isFresh = hasData && now - state.fetchedAt < FEED_TTL_MS;

  if (isFresh && !refresh) {
    return {
      data: state.data,
      fetchedAt: state.fetchedAt,
      stale: false,
      error: null,
      totalCount: state.totalCount,
    };
  }

  // When stale cached data exists, avoid hammering a struggling/rate-limited upstream during
  // a short cooldown (explicit ?refresh=1 calls always bypass this). With no cached data we
  // try again right away so a user pressing "Retry" gets a fresh attempt.
  if (!refresh && hasData && state.lastError && now - state.lastFailureAt < FAILURE_COOLDOWN_MS) {
    return {
      data: state.data,
      fetchedAt: state.fetchedAt,
      stale: true,
      error: state.lastError,
      totalCount: state.totalCount,
    };
  }

  const outcome = await refreshSource(key, loader);

  if (outcome.ok) {
    return {
      data: state.data,
      fetchedAt: state.fetchedAt,
      stale: false,
      error: null,
      totalCount: state.totalCount,
    };
  }

  if (hasData) {
    return {
      data: state.data,
      fetchedAt: state.fetchedAt,
      stale: true,
      error: outcome.error,
      totalCount: state.totalCount,
    };
  }

  return { data: null, fetchedAt: null, stale: false, error: outcome.error, totalCount: null };
}

// ---------------------------------------------------------------------------
// Bookmarks persistence
// ---------------------------------------------------------------------------

const BOOKMARK_STRING_LIMITS = {
  description: 2000,
  url: 2048,
  snippet: 2000,
};

function cleanString(value, maxLength) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.length > maxLength ? trimmed.slice(0, maxLength) : trimmed;
}

function cleanUrl(value, maxLength = BOOKMARK_STRING_LIMITS.url) {
  const str = cleanString(value, maxLength);
  if (!str) return null;
  try {
    const parsed = new URL(str);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return str;
  } catch {
    return null;
  }
}

function cleanDateTime(value) {
  if (typeof value !== 'string') return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function cleanTopics(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  const topics = [];
  for (const raw of value) {
    const topic = cleanString(raw, 60);
    if (!topic || seen.has(topic)) continue;
    seen.add(topic);
    topics.push(topic);
    if (topics.length >= 20) break;
  }
  return topics;
}

// Validates basic fields for both incoming payloads and persisted entries.
function hasValidBookmarkCore(candidate) {
  if (!isPlainObject(candidate)) return false;
  if (typeof candidate.id !== 'string' || !candidate.id.trim() || candidate.id.trim().length > 200) return false;
  if (candidate.source !== 'github' && candidate.source !== 'hackernews') return false;
  if (typeof candidate.title !== 'string' || !candidate.title.trim()) return false;
  return true;
}

// Whitelists and scrubs fields so we only persist the expected feed-item shape.
function sanitizeBookmarkItem(input) {
  const base = {
    id: input.id.trim(),
    source: input.source,
    title: input.title.trim().slice(0, 500),
  };

  if (input.source === 'github') {
    return {
      ...base,
      fullName: cleanString(input.fullName ?? input.title, 200) ?? base.title,
      url: cleanUrl(input.url),
      description: cleanString(input.description, BOOKMARK_STRING_LIMITS.description),
      owner: cleanString(input.owner, 120),
      avatarUrl: cleanUrl(input.avatarUrl),
      stars: toCount(input.stars),
      forks: toCount(input.forks),
      language: cleanString(input.language, 60),
      topics: cleanTopics(input.topics),
      openIssues: toCount(input.openIssues),
      license: cleanString(input.license, 60),
      homepage: cleanUrl(input.homepage),
      archived: Boolean(input.archived),
      updatedAt: cleanDateTime(input.updatedAt),
      pushedAt: cleanDateTime(input.pushedAt),
    };
  }

  const numericId = base.id.replace(/^hn-/, '');
  const fallbackHnUrl = `https://news.ycombinator.com/item?id=${
    /^\d+$/.test(numericId) ? numericId : encodeURIComponent(base.id)
  }`;
  const explicitUrl = cleanUrl(input.url);
  const hnUrl = cleanUrl(input.hnUrl) ?? fallbackHnUrl;

  return {
    ...base,
    url: explicitUrl ?? hnUrl,
    hnUrl,
    author: cleanString(input.author, 120),
    score: toCount(input.score),
    comments: toCount(input.comments),
    snippet: cleanString(input.snippet, BOOKMARK_STRING_LIMITS.snippet),
    timestamp: toCount(input.timestamp),
    isTextPost: Boolean(input.isTextPost),
  };
}

function parseBookmarkPayload(body) {
  if (!isPlainObject(body)) {
    return { error: 'Request body must be a JSON object containing a feed item.' };
  }

  let candidate = body;
  if (Object.prototype.hasOwnProperty.call(body, 'item')) {
    if (!isPlainObject(body.item)) {
      return { error: 'The "item" field must be a feed item object.' };
    }
    candidate = body.item;
  }

  if (typeof candidate.id !== 'string' || !candidate.id.trim()) {
    return { error: 'Bookmark item must include a non-empty string "id".' };
  }
  if (candidate.id.trim().length > 200) {
    return { error: 'Bookmark "id" is too long.' };
  }
  if (candidate.source !== 'github' && candidate.source !== 'hackernews') {
    return { error: 'Bookmark "source" must be either "github" or "hackernews".' };
  }
  if (typeof candidate.title !== 'string' || !candidate.title.trim()) {
    return { error: 'Bookmark item must include a non-empty string "title".' };
  }

  return { item: sanitizeBookmarkItem(candidate) };
}

function parseStoredBookmark(entry) {
  if (!hasValidBookmarkCore(entry)) return null;
  const item = sanitizeBookmarkItem(entry);
  return {
    ...item,
    savedAt: cleanDateTime(entry.savedAt) ?? new Date().toISOString(),
  };
}

// Moves a corrupt bookmarks file aside instead of silently overwriting it on the next write.
// Always called under the bookmarks lock. A concurrent reader that already saw the corrupt
// content needs no backup of its own (rename reports ENOENT once the file has moved).
async function backupCorruptBookmarks(reason) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupPath = `${BOOKMARKS_FILE}.corrupt-${stamp}-${process.pid}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
  try {
    await fs.rename(BOOKMARKS_FILE, backupPath);
    console.error(
      `[devpulse-server] bookmarks.json ${reason}; preserved it at ${path.basename(backupPath)} and treating it as empty.`
    );
    return backupPath;
  } catch (err) {
    if (err?.code === 'ENOENT') return null;
    // Never replace data we could not read/preserve; let callers fail with a server error.
    console.error('[devpulse-server] Could not back up unreadable bookmarks.json:', err?.message || err);
    throw err;
  }
}

async function readBookmarks() {
  let raw;
  try {
    raw = await fs.readFile(BOOKMARKS_FILE, 'utf8');
  } catch (err) {
    if (err?.code === 'ENOENT') return [];
    // Permission/IO errors must not masquerade as an empty list (a later write would erase data).
    console.error('[devpulse-server] Could not read bookmarks.json:', err?.message || err);
    throw err;
  }

  if (!raw.trim()) return [];

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    console.error('[devpulse-server] bookmarks.json is not valid JSON:', err?.message || err);
    await backupCorruptBookmarks('is not valid JSON');
    return [];
  }

  let rawList = null;
  if (Array.isArray(parsed)) rawList = parsed;
  else if (isPlainObject(parsed) && Array.isArray(parsed.bookmarks)) rawList = parsed.bookmarks;

  if (!rawList) {
    console.error('[devpulse-server] bookmarks.json has an unexpected shape.');
    await backupCorruptBookmarks('has an unexpected shape');
    return [];
  }

  const seen = new Set();
  const bookmarks = [];
  for (const entry of rawList) {
    const bookmark = parseStoredBookmark(entry);
    if (!bookmark || seen.has(bookmark.id)) continue;
    seen.add(bookmark.id);
    bookmarks.push(bookmark);
  }
  return bookmarks;
}

async function writeBookmarks(list) {
  await fs.mkdir(path.dirname(BOOKMARKS_FILE), { recursive: true });
  const tmpFile = `${BOOKMARKS_FILE}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}.tmp`;
  const payload = `${JSON.stringify(list, null, 2)}\n`;
  try {
    await fs.writeFile(tmpFile, payload, 'utf8');
    await fs.rename(tmpFile, BOOKMARKS_FILE);
  } catch (err) {
    try {
      await fs.unlink(tmpFile);
    } catch {
      /* ignore cleanup failure */
    }
    throw err;
  }
}

async function ensureBookmarksFile() {
  try {
    await fs.access(BOOKMARKS_FILE);
  } catch (err) {
    if (err?.code !== 'ENOENT') {
      console.error('[devpulse-server] bookmarks.json is not accessible:', err?.message || err);
      return;
    }
    try {
      await writeBookmarks([]);
    } catch (writeErr) {
      console.error('[devpulse-server] Could not create bookmarks.json:', writeErr?.message || writeErr);
    }
  }
}

// Serializes read-modify-write cycles so concurrent POST/DELETE requests never lose updates.
let bookmarkQueue = Promise.resolve();
function withBookmarksLock(task) {
  const run = bookmarkQueue.then(task, task);
  bookmarkQueue = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}

// ---------------------------------------------------------------------------
// Express app
// ---------------------------------------------------------------------------

const app = express();
app.disable('x-powered-by');
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (ALLOWED_CORS_ORIGINS.has('*') || ALLOWED_CORS_ORIGINS.has(origin)) {
        return callback(null, true);
      }
      // Omit CORS headers for disallowed origins; browsers will block the response.
      return callback(null, false);
    },
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'devpulse-server',
    version: '1.0.0',
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/feed', async (req, res) => {
  const refreshParam = Array.isArray(req.query.refresh) ? req.query.refresh[0] : req.query.refresh;
  const refresh = ['1', 'true', 'yes'].includes(String(refreshParam ?? '').toLowerCase());
  const now = Date.now();

  try {
    const [github, hackernews] = await Promise.all([
      resolveSource('github', fetchGithubRepos, { refresh, now }),
      resolveSource('hackernews', fetchHackerNews, { refresh, now }),
    ]);

    const errors = {};
    if (github.error) errors.github = github.error;
    if (hackernews.error) errors.hackernews = hackernews.error;

    const hasRepos = Array.isArray(github.data);
    const hasNews = Array.isArray(hackernews.data);

    if (!hasRepos && !hasNews) {
      return res.status(502).json({
        error: 'Unable to load feed data from GitHub and Hacker News right now. Please try again shortly.',
        errors,
        fetchedAt: new Date().toISOString(),
      });
    }

    const sources = {};
    const allTimes = [];
    const staleTimes = [];
    if (hasRepos) {
      sources.github = { fetchedAt: new Date(github.fetchedAt).toISOString(), stale: github.stale };
      allTimes.push(github.fetchedAt);
      if (github.stale) staleTimes.push(github.fetchedAt);
    }
    if (hasNews) {
      sources.hackernews = { fetchedAt: new Date(hackernews.fetchedAt).toISOString(), stale: hackernews.stale };
      allTimes.push(hackernews.fetchedAt);
      if (hackernews.stale) staleTimes.push(hackernews.fetchedAt);
    }

    const stale = Boolean(github.stale || hackernews.stale);
    // When serving stale data, report the age of the oldest stale source so the UI
    // never claims "updated just now" for cached content.
    const representativeFetchedAt = stale
      ? Math.min(...staleTimes)
      : Math.max(...allTimes);

    return res.json({
      repos: hasRepos ? github.data : [],
      news: hasNews ? hackernews.data : [],
      fetchedAt: new Date(representativeFetchedAt || now).toISOString(),
      stale,
      errors,
      totalCount: hasRepos ? github.totalCount ?? null : null,
      sources,
    });
  } catch (err) {
    console.error('[devpulse-server] Unexpected /api/feed error:', err);
    return res.status(500).json({ error: 'Unexpected server error while building the feed.' });
  }
});

app.get('/api/bookmarks', async (_req, res, next) => {
  try {
    // Serialized with mutations so corrupt-file recovery/backups never race a write.
    const bookmarks = await withBookmarksLock(() => readBookmarks());
    res.json({ bookmarks });
  } catch (err) {
    next(err);
  }
});

app.post('/api/bookmarks', async (req, res, next) => {
  const { item, error } = parseBookmarkPayload(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  try {
    const result = await withBookmarksLock(async () => {
      const list = await readBookmarks();
      const existing = list.find((bookmark) => bookmark.id === item.id);
      if (existing) return { status: 200, bookmark: existing };

      const bookmark = { ...item, savedAt: new Date().toISOString() };
      await writeBookmarks([bookmark, ...list]);
      return { status: 201, bookmark };
    });

    return res.status(result.status).json({ bookmark: result.bookmark });
  } catch (err) {
    return next(err);
  }
});

app.delete('/api/bookmarks/:id', async (req, res, next) => {
  const id = typeof req.params.id === 'string' ? req.params.id : '';
  if (!id) {
    return res.status(400).json({ error: 'Bookmark id is required.' });
  }

  try {
    const result = await withBookmarksLock(async () => {
      const list = await readBookmarks();
      const index = list.findIndex((bookmark) => bookmark.id === id);
      if (index === -1) return { removed: false };
      list.splice(index, 1);
      await writeBookmarks(list);
      return { removed: true };
    });

    if (!result.removed) {
      return res.status(404).json({ error: 'Bookmark not found' });
    }
    return res.json({ removed: true, id });
  } catch (err) {
    return next(err);
  }
});

// Unknown API routes always return JSON (never the SPA shell).
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Serve the production client build when it exists. API routes are registered above.
const hasClientBuild = existsSync(path.join(CLIENT_DIST, 'index.html'));
if (hasClientBuild) {
  app.use(express.static(CLIENT_DIST, { index: false, maxAge: '1h' }));

  // Express 5 wildcard syntax; SPA fallback for client-side routes.
  app.get('/{*splat}', (req, res, next) => {
    if (req.path === '/api' || req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(CLIENT_DIST, 'index.html'));
  });
}

// Final fallback for anything else.
app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error-handling middleware (body-parser errors + unexpected failures).
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, next) => {
  if (res.headersSent) return next(err);

  if (err?.type === 'entity.parse.failed' || (err instanceof SyntaxError && err?.status === 400)) {
    return res.status(400).json({ error: 'Invalid JSON body.' });
  }
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request body is too large.' });
  }
  if (err?.type === 'encoding.unsupported' || err?.type === 'charset.unsupported') {
    return res.status(415).json({ error: 'Unsupported request encoding.' });
  }

  // Express/router client errors (e.g. malformed percent-encoding in a URL param → URIError 400).
  const clientStatus = Number.isInteger(err?.status)
    ? err.status
    : Number.isInteger(err?.statusCode)
      ? err.statusCode
      : null;
  if (clientStatus !== null && clientStatus >= 400 && clientStatus <= 499) {
    return res
      .status(clientStatus)
      .json({ error: clientStatus === 400 ? 'Bad request.' : 'Request failed.' });
  }

  console.error('[devpulse-server] Unhandled error:', err);
  return res.status(500).json({ error: 'Internal server error.' });
});

await ensureBookmarksFile();
// Surface/repair a corrupt or unreadable bookmarks file at boot (non-fatal: requests report errors).
try {
  await withBookmarksLock(() => readBookmarks());
} catch (err) {
  console.error('[devpulse-server] Startup bookmarks check failed:', err?.message || err);
}

const server = app.listen(PORT, HOST, () => {
  console.log(`[devpulse-server] DevPulse API listening on http://${HOST}:${PORT}`);
  console.log(`[devpulse-server] Bookmarks file: ${BOOKMARKS_FILE}`);
  console.log(
    `[devpulse-server] Allowed CORS origins: ${
      ALLOWED_CORS_ORIGINS.size ? [...ALLOWED_CORS_ORIGINS].join(', ') : '(none)'
    }`
  );
  if (hasClientBuild) {
    console.log(`[devpulse-server] Serving client build from ${CLIENT_DIST}`);
  }
});

function shutdown(signal) {
  console.log(`[devpulse-server] ${signal} received, shutting down...`);
  server.close(() => process.exit(0));
  server.closeIdleConnections?.();
  setTimeout(() => {
    server.closeAllConnections?.();
    process.exit(0);
  }, 3000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
