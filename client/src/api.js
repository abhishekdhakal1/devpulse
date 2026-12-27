// Lightweight fetch wrapper for the DevPulse API.
// API_BASE is empty in development (Vite proxies /api -> http://localhost:5001).
export const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, { status = 0, payload = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload;
  }
}

async function request(path, { method = 'GET', body, signal, timeoutMs = 20000 } = {}) {
  const controller = new AbortController();
  let timedOut = false;

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const handleExternalAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener('abort', handleExternalAbort, { once: true });
  }

  const headers = { Accept: 'application/json' };
  let payload;
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  const abortError = () => new DOMException('The request was aborted.', 'AbortError');
  const timeoutError = () =>
    new ApiError('The server took too long to respond. Please try again.');

  // The timer/listener cleanup wraps BOTH the fetch and reading the response body, so the
  // total timeout also covers a server that sends headers and then stalls mid-body.
  try {
    let response;
    try {
      response = await fetch(`${API_BASE}${path}`, {
        method,
        headers,
        body: payload,
        signal: controller.signal,
      });
    } catch (err) {
      if (signal?.aborted) throw abortError();
      if (timedOut) throw timeoutError();
      throw new ApiError('Network error — could not reach the DevPulse server.');
    }

    let text;
    try {
      text = await response.text();
    } catch (err) {
      if (signal?.aborted) throw abortError();
      if (timedOut) throw timeoutError();
      throw new ApiError('The server returned an unreadable response.');
    }

    let data = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = null;
      }
    }

    if (!response.ok) {
      const message =
        data && typeof data.error === 'string' && data.error
          ? data.error
          : `Request failed with status ${response.status}.`;
      throw new ApiError(message, { status: response.status, payload: data });
    }

    if (data === null || typeof data !== 'object') {
      throw new ApiError('The server returned an unexpected response.');
    }

    return data;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener?.('abort', handleExternalAbort);
  }
}

export function fetchFeed({ refresh = false, signal } = {}) {
  return request(`/api/feed${refresh ? '?refresh=1' : ''}`, { signal, timeoutMs: 25000 });
}

export function fetchBookmarks({ signal } = {}) {
  return request('/api/bookmarks', { signal, timeoutMs: 15000 });
}

export function addBookmark(item, { signal } = {}) {
  return request('/api/bookmarks', {
    method: 'POST',
    body: { item },
    signal,
    timeoutMs: 15000,
  });
}

export function removeBookmark(id, { signal } = {}) {
  return request(`/api/bookmarks/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    signal,
    timeoutMs: 15000,
  });
}
