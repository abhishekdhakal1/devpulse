// Shared formatting, sanitization, and search helpers for DevPulse.

const LANGUAGE_COLORS = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Python: '#3572a5',
  Go: '#00add8',
  Rust: '#dea584',
  Java: '#b07219',
  'C++': '#f34b7d',
  C: '#8a8a8a',
  'C#': '#178600',
  Ruby: '#701516',
  PHP: '#4f5d95',
  Swift: '#f05138',
  Kotlin: '#a97bff',
  Dart: '#00b4ab',
  Shell: '#89e051',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Vue: '#41b883',
  Svelte: '#ff3e00',
  Scala: '#c22d40',
  Elixir: '#6e4a7e',
  Erlang: '#b83998',
  Haskell: '#5e5086',
  Lua: '#6b7fd7',
  Zig: '#ec915c',
  Nim: '#ffc200',
  'Jupyter Notebook': '#da5b0b',
  Astro: '#ff5a03',
  'Objective-C': '#438eff',
  'Objective-C++': '#6866fb',
  PowerShell: '#2b6fb8',
  Clojure: '#db5855',
  OCaml: '#ef7a08',
  'F#': '#b845fc',
  Julia: '#a270ba',
  Nix: '#7e7eff',
  Solidity: '#aa6746',
  Assembly: '#6e4c13',
  Perl: '#0298c3',
  R: '#198ce7',
  MATLAB: '#e16737',
  Groovy: '#4298b8',
  Dockerfile: '#5a7fa0',
  Makefile: '#427819',
  'Emacs Lisp': '#c065db',
  'Vim Script': '#199f4b',
  Markdown: '#4f8fc0',
  TeX: '#3d6117',
  HCL: '#844fba',
  'Visual Basic .NET': '#945db7',
  Elm: '#60b5cc',
  Crystal: '#000100',
  Fortran: '#4d41b1',
  COBOL: '#005ca5',
  Prolog: '#74283c',
  Racket: '#3c5caa',
  Scheme: '#1e4aec',
  'Common Lisp': '#3fb68b',
  CoffeeScript: '#244776',
  GDScript: '#355570',
  'Rich Text Format': '#5c9fd3',
  MDX: '#fcb32c',
  Blade: '#f7523f',
  Handlebars: '#f7931e',
  Pug: '#a86454',
  SCSS: '#c6538c',
  Sass: '#a53b70',
  Less: '#1d365d',
  Stylus: '#ff13af',
  WebAssembly: '#654ff0',
  QML: '#44a51c',
  Cuda: '#3a4e3a',
  GLSL: '#5686a5',
  HLSL: '#aace60',
  WGSL: '#1a5e9a',
  Move: '#4a137a',
  Cairo: '#ff4a1c',
  PureScript: '#1d222d',
  Reason: '#ff5847',
  ReScript: '#ed5051',
  V: '#4f87c4',
  Odin: '#60affe',
};

const FALLBACK_LANGUAGE_COLOR = '#94a3b8';

// Map avoids prototype lookups (e.g. "constructor", "toString", "__proto__") resolving to non-string values.
const LANGUAGE_COLOR_MAP = new Map(Object.entries(LANGUAGE_COLORS));

export function getLanguageColor(language) {
  if (typeof language !== 'string') return FALLBACK_LANGUAGE_COLOR;
  const color = LANGUAGE_COLOR_MAP.get(language.trim());
  return typeof color === 'string' ? color : FALLBACK_LANGUAGE_COLOR;
}

const numberFormatter = new Intl.NumberFormat('en-US');

export function formatNumber(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '0';
  return numberFormatter.format(num);
}

function trimTrailingZero(value) {
  return value.toFixed(1).replace(/\.0$/, '');
}

export function formatCompact(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '0';
  const sign = num < 0 ? '-' : '';
  let abs = Math.abs(num);

  // Small values round to a whole number, but 999.6 → 1000 must carry into "1k".
  if (abs < 1000) {
    const rounded = Math.round(abs);
    if (rounded < 1000) return `${sign}${rounded}`;
    abs = rounded;
  }

  const units = [
    { threshold: 1_000_000_000, suffix: 'B' },
    { threshold: 1_000_000, suffix: 'M' },
    { threshold: 1_000, suffix: 'k' },
  ];

  for (let i = 0; i < units.length; i += 1) {
    const { threshold, suffix } = units[i];
    if (abs < threshold) continue;
    const rounded = Math.round((abs / threshold) * 10) / 10;
    if (rounded >= 1000 && i > 0) {
      // Rounding carried to the next unit (e.g. 999,999 → 1000k → 1M).
      const larger = units[i - 1];
      const carried = Math.round((abs / larger.threshold) * 10) / 10;
      return `${sign}${trimTrailingZero(carried)}${larger.suffix}`;
    }
    return `${sign}${trimTrailingZero(rounded)}${suffix}`;
  }

  return `${sign}${Math.round(abs)}`;
}

// Accepts ISO strings, ms timestamps, or unix timestamps in seconds.
export function toDate(value) {
  if (value === null || value === undefined || value === '') return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  if (typeof value === 'number') {
    if (!Number.isFinite(value) || value <= 0) return null;
    const ms = value < 1e12 ? value * 1000 : value;
    const date = new Date(ms);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  if (typeof value === 'string') {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  return null;
}

export function formatRelativeTime(value, now = Date.now()) {
  const date = toDate(value);
  if (!date) return '';
  const diffMs = now - date.getTime();
  const absMs = Math.abs(diffMs);
  // Everything under a full minute (past or future) reads as "just now"; 60s rounds to "1m".
  if (absMs < 60_000) return 'just now';
  const future = diffMs < 0;
  const seconds = Math.floor(absMs / 1000);
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return future ? `in ${minutes}m` : `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return future ? `in ${hours}h` : `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return future ? `in ${days}d` : `${days}d ago`;
  if (days < 30) {
    const weeks = Math.floor(days / 7);
    return future ? `in ${weeks}w` : `${weeks}w ago`;
  }
  const months = Math.floor(days / 30);
  if (months < 12) return future ? `in ${months}mo` : `${months}mo ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatFullDate(value) {
  const date = toDate(value);
  if (!date) return '';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function truncateText(text, maxLength = 80) {
  if (typeof text !== 'string') return '';
  const trimmed = text.trim();
  if (trimmed.length <= maxLength) return trimmed;
  return `${trimmed.slice(0, Math.max(0, maxLength - 1)).trimEnd()}…`;
}

// Allows only http(s) URLs to be used as hrefs.
export function safeHttpUrl(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return trimmed;
  } catch {
    return null;
  }
}

export function getInitials(value) {
  const cleaned = typeof value === 'string' ? value.replace(/[^a-zA-Z0-9\s-]/g, ' ').trim() : '';
  if (!cleaned) return '?';
  const parts = cleaned.split(/[\s-]+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function getDomain(url) {
  const fallback = 'news.ycombinator.com';
  if (typeof url !== 'string' || !url.trim()) return fallback;
  try {
    const host = new URL(url).hostname.replace(/^www\./i, '');
    return host || fallback;
  } catch {
    return fallback;
  }
}

// Converts HN's HTML snippet into plain text via DOMParser (never injected as HTML).
export function stripHtmlText(value, maxLength = 280) {
  if (typeof value !== 'string') return '';
  const raw = value.trim();
  if (!raw) return '';

  let text = raw;
  if (typeof DOMParser !== 'undefined') {
    try {
      const doc = new DOMParser().parseFromString(raw, 'text/html');
      doc.querySelectorAll('script, style').forEach((node) => node.remove());
      text = doc.body?.textContent ?? '';
    } catch {
      text = raw.replace(/<[^>]*>/g, ' ');
    }
  } else {
    text = raw.replace(/<[^>]*>/g, ' ');
  }

  text = text.replace(/\s+/g, ' ').trim();
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return `${text.slice(0, Math.max(0, maxLength - 1)).trimEnd()}…`;
}

export function isAbortError(err) {
  return err?.name === 'AbortError';
}

// ---------------------------------------------------------------------------
// Search
// ---------------------------------------------------------------------------

export function tokenizeQuery(query) {
  return String(query ?? '')
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 8);
}

export function matchesTokens(haystack, tokens) {
  if (!Array.isArray(tokens) || tokens.length === 0) return true;
  const text = String(haystack ?? '').toLowerCase();
  return tokens.every((token) => text.includes(token));
}

export function buildRepoSearchText(repo) {
  if (!repo || typeof repo !== 'object') return '';
  return [
    repo.title,
    repo.fullName,
    repo.description,
    repo.language,
    repo.owner,
    repo.license,
    ...(Array.isArray(repo.topics) ? repo.topics : []),
  ]
    .filter((part) => typeof part === 'string' && part)
    .join(' ');
}

export function buildNewsSearchText(item) {
  if (!item || typeof item !== 'object') return '';
  return [
    item.title,
    item.author,
    getDomain(item.url),
    item.hnUrl,
    typeof item.snippet === 'string' ? stripHtmlText(item.snippet, 600) : '',
  ]
    .filter((part) => typeof part === 'string' && part)
    .join(' ');
}

export function buildBookmarkSearchText(bookmark) {
  if (!bookmark || typeof bookmark !== 'object') return '';
  if (bookmark.source === 'github') return buildRepoSearchText(bookmark);
  return buildNewsSearchText(bookmark);
}
