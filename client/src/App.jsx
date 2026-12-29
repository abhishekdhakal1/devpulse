import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle } from 'lucide-react';

import { fetchFeed, fetchBookmarks, addBookmark, removeBookmark } from './api.js';
import { useToasts } from './hooks/useToasts.js';
import { useNow } from './hooks/useNow.js';
import {
  buildBookmarkSearchText,
  buildNewsSearchText,
  buildRepoSearchText,
  isAbortError,
  matchesTokens,
  toDate,
  tokenizeQuery,
  truncateText,
} from './utils.js';

import Header from './components/Header.jsx';
import StatsStrip from './components/StatsStrip.jsx';
import Tabs from './components/Tabs.jsx';
import SearchBar from './components/SearchBar.jsx';
import Toasts from './components/Toasts.jsx';
import { BookmarksPanel, NewsPanel, ReposPanel } from './components/Panels.jsx';

const SEARCH_PLACEHOLDERS = {
  repos: 'Search repos by name, language, topic…',
  news: 'Search news by title, author, domain…',
  bookmarks: 'Search bookmarks by title, author…',
};

const EMPTY_FEED_META = {
  fetchedAt: null,
  stale: false,
  errors: {},
  totalCount: null,
};

function sanitizeBookmarkEntry(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (typeof raw.id !== 'string' || !raw.id.trim()) return null;
  if (raw.source !== 'github' && raw.source !== 'hackernews') return null;
  if (typeof raw.title !== 'string' || !raw.title.trim()) return null;
  return raw;
}

function BackgroundDecor() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -left-28 top-[-9rem] h-[30rem] w-[30rem] rounded-full bg-sun/20 blur-[110px]" />
      <div className="absolute -right-24 top-24 h-[26rem] w-[26rem] rounded-full bg-brand/10 blur-[110px]" />
      <div className="absolute bottom-[-10rem] left-1/2 h-[22rem] w-[34rem] -translate-x-1/2 rounded-full bg-coral/10 blur-[120px]" />
    </div>
  );
}

const PANEL_FOCUS_CLASS =
  'rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas';

export default function App() {
  const { toasts, addToast, dismissToast } = useToasts();
  const now = useNow(30000);

  // Feed state
  const [repos, setRepos] = useState([]);
  const [news, setNews] = useState([]);
  const [feedStatus, setFeedStatus] = useState('loading'); // loading | ready | error
  const [feedError, setFeedError] = useState('');
  const [feedMeta, setFeedMeta] = useState(EMPTY_FEED_META);
  const [refreshing, setRefreshing] = useState(false);
  const loadedFeedRef = useRef(false);
  const refreshingRef = useRef(false);
  const feedBusyRef = useRef(false);
  const feedRequestIdRef = useRef(0);
  const feedAbortRef = useRef(null);

  // Bookmark state
  const [bookmarks, setBookmarks] = useState([]);
  const [bookmarksStatus, setBookmarksStatus] = useState('loading'); // loading | ready | error
  const [bookmarksError, setBookmarksError] = useState('');
  const [pendingIds, setPendingIds] = useState(() => new Set());
  const pendingRef = useRef(new Set());
  // Incremented on every bookmark mutation so an in-flight list load can't clobber it.
  const bookmarksVersionRef = useRef(0);
  // Only the newest bookmark list request may update state.
  const bookmarksLoadSeqRef = useRef(0);
  const bookmarksLoadedRef = useRef(false);

  // UI state
  const [activeTab, setActiveTab] = useState('repos');
  const [query, setQuery] = useState('');

  const setPending = useCallback((id, isPending) => {
    if (isPending) pendingRef.current.add(id);
    else pendingRef.current.delete(id);
    setPendingIds(new Set(pendingRef.current));
  }, []);

  // -------------------------------------------------------------------------
  // Data loading
  // -------------------------------------------------------------------------

  const loadFeed = useCallback(
    async ({ refresh = false, signal } = {}) => {
      if (refresh) {
        // Never overlap a refresh with another feed request.
        if (refreshingRef.current || feedBusyRef.current) return;
        refreshingRef.current = true;
        setRefreshing(true);
      }

      // Monotonic request id: only the newest request may update state or show toasts.
      const requestId = (feedRequestIdRef.current += 1);
      const isCurrent = () => requestId === feedRequestIdRef.current;
      feedBusyRef.current = true;
      feedAbortRef.current?.abort();
      const controller = new AbortController();
      feedAbortRef.current = controller;

      let onExternalAbort = null;
      if (signal) {
        if (signal.aborted) {
          controller.abort();
        } else {
          onExternalAbort = () => controller.abort();
          signal.addEventListener('abort', onExternalAbort, { once: true });
        }
      }

      if (!refresh) {
        setFeedStatus((prev) => (prev === 'ready' ? prev : 'loading'));
      }

      try {
        const data = await fetchFeed({ refresh, signal: controller.signal });
        if (!isCurrent()) return;

        const nextRepos = Array.isArray(data?.repos)
          ? data.repos.filter((repo) => repo && typeof repo.id === 'string')
          : [];
        const nextNews = Array.isArray(data?.news)
          ? data.news.filter((item) => item && typeof item.id === 'string')
          : [];
        const nextErrors =
          data?.errors && typeof data.errors === 'object' && !Array.isArray(data.errors)
            ? data.errors
            : {};

        loadedFeedRef.current = true;
        setRepos(nextRepos);
        setNews(nextNews);
        setFeedMeta({
          fetchedAt: typeof data?.fetchedAt === 'string' ? data.fetchedAt : null,
          stale: Boolean(data?.stale),
          errors: nextErrors,
          totalCount: Number.isFinite(data?.totalCount) ? data.totalCount : null,
        });
        setFeedStatus('ready');
        setFeedError('');

        if (refresh) {
          const messages = Object.values(nextErrors).filter(
            (message) => typeof message === 'string' && message
          );
          if (messages.length > 0) {
            addToast({
              type: 'warning',
              message: data?.stale ? `Showing cached data. ${messages[0]}` : messages[0],
            });
          } else {
            addToast({
              type: 'success',
              message: 'Feed refreshed with the latest repos and stories.',
            });
          }
        }
      } catch (err) {
        if (isAbortError(err)) return;
        if (!isCurrent()) return;
        const message = err?.message || 'Could not load the DevPulse feed.';
        if (loadedFeedRef.current) {
          // Keep the data we already have and flag it as stale until the next success.
          setFeedMeta((meta) => ({
            ...meta,
            stale: true,
            errors: { ...meta.errors, refresh: message },
          }));
          addToast({ type: 'error', message });
        } else {
          setFeedError(message);
          setFeedStatus('error');
          if (refresh) addToast({ type: 'error', message });
        }
      } finally {
        if (onExternalAbort) signal?.removeEventListener?.('abort', onExternalAbort);
        if (isCurrent()) {
          feedBusyRef.current = false;
          if (feedAbortRef.current === controller) feedAbortRef.current = null;
        }
        if (refresh) {
          refreshingRef.current = false;
          setRefreshing(false);
        }
      }
    },
    [addToast]
  );

  const loadBookmarks = useCallback(
    async ({ signal } = {}) => {
      const version = bookmarksVersionRef.current;
      const loadSeq = (bookmarksLoadSeqRef.current += 1);
      const isStale = () =>
        version !== bookmarksVersionRef.current || loadSeq !== bookmarksLoadSeqRef.current;

      setBookmarksStatus((prev) => (prev === 'ready' ? prev : 'loading'));
      setBookmarksError('');
      try {
        const data = await fetchBookmarks({ signal });
        if (isStale()) return;
        const rawList = Array.isArray(data?.bookmarks) ? data.bookmarks : [];
        const seen = new Set();
        const list = [];
        for (const raw of rawList) {
          const entry = sanitizeBookmarkEntry(raw);
          if (!entry || seen.has(entry.id)) continue;
          seen.add(entry.id);
          list.push(entry);
        }
        bookmarksLoadedRef.current = true;
        setBookmarks(list);
        setBookmarksStatus('ready');
        setBookmarksError('');
      } catch (err) {
        if (isAbortError(err)) return;
        if (isStale()) return;
        const message = err?.message || 'Could not load your saved bookmarks.';
        setBookmarksError(message);
        if (bookmarksLoadedRef.current) {
          // Keep showing the bookmarks we already had; surface the failure as a notice + toast.
          setBookmarksStatus('ready');
        } else {
          setBookmarksStatus('error');
        }
        addToast({ type: 'error', message });
      }
    },
    [addToast]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadFeed({ signal: controller.signal });
    loadBookmarks({ signal: controller.signal });
    return () => controller.abort();
  }, [loadFeed, loadBookmarks]);

  const handleRefresh = useCallback(() => {
    if (feedStatus !== 'ready' || refreshingRef.current || feedBusyRef.current) return;
    loadFeed({ refresh: true });
  }, [feedStatus, loadFeed]);

  const retryFeed = useCallback(() => {
    if (feedBusyRef.current) return;
    loadFeed({});
  }, [loadFeed]);

  const retryBookmarks = useCallback(() => {
    loadBookmarks({});
  }, [loadBookmarks]);

  // -------------------------------------------------------------------------
  // Bookmarks (optimistic toggle with rollback)
  // -------------------------------------------------------------------------

  const bookmarkIdSet = useMemo(() => new Set(bookmarks.map((bookmark) => bookmark.id)), [bookmarks]);

  const toggleBookmark = useCallback(
    async (item) => {
      if (!item || typeof item.id !== 'string' || !item.id) return;
      if (bookmarksStatus !== 'ready') return;
      const id = item.id;
      if (pendingRef.current.has(id)) return;

      // Any list load started before this mutation must not overwrite its optimistic result.
      bookmarksVersionRef.current += 1;

      const label = truncateText(String(item.title ?? 'item'), 48);
      const isSaved = bookmarkIdSet.has(id);
      setPending(id, true);

      if (isSaved) {
        const removedBookmark = bookmarks.find((bookmark) => bookmark.id === id) ?? null;
        setBookmarks((list) => list.filter((bookmark) => bookmark.id !== id));
        try {
          await removeBookmark(id);
          addToast({ type: 'success', message: `Removed “${label}” from bookmarks.` });
        } catch (err) {
          if (err?.status === 404) {
            addToast({ type: 'info', message: `“${label}” was already removed.` });
          } else {
            if (removedBookmark) {
              setBookmarks((list) =>
                list.some((bookmark) => bookmark.id === id) ? list : [removedBookmark, ...list]
              );
            } else {
              loadBookmarks();
            }
            addToast({ type: 'error', message: err?.message || 'Could not remove the bookmark.' });
          }
        } finally {
          setPending(id, false);
        }
        return;
      }

      const optimistic = { ...item, savedAt: new Date().toISOString() };
      setBookmarks((list) => [optimistic, ...list.filter((bookmark) => bookmark.id !== id)]);
      try {
        const data = await addBookmark(item);
        const saved = sanitizeBookmarkEntry(data?.bookmark) ?? optimistic;
        setBookmarks((list) => [saved, ...list.filter((bookmark) => bookmark.id !== id)]);
        addToast({ type: 'success', message: `Saved “${label}” to bookmarks.` });
      } catch (err) {
        setBookmarks((list) => list.filter((bookmark) => bookmark.id !== id));
        addToast({ type: 'error', message: err?.message || 'Could not save the bookmark.' });
      } finally {
        setPending(id, false);
      }
    },
    [addToast, bookmarkIdSet, bookmarks, bookmarksStatus, loadBookmarks, setPending]
  );

  // -------------------------------------------------------------------------
  // Derived lists (ranking, sorting, search)
  // -------------------------------------------------------------------------

  const indexedRepos = useMemo(
    () =>
      repos.map((repo, index) => ({
        item: repo,
        rank: index + 1,
        haystack: buildRepoSearchText(repo),
      })),
    [repos]
  );

  const indexedNews = useMemo(
    () =>
      news.map((item, index) => ({
        item,
        rank: index + 1,
        haystack: buildNewsSearchText(item),
      })),
    [news]
  );

  const sortedBookmarks = useMemo(() => {
    const timestamp = (bookmark) => toDate(bookmark.savedAt)?.getTime() ?? 0;
    return [...bookmarks].sort((a, b) => timestamp(b) - timestamp(a));
  }, [bookmarks]);

  const indexedBookmarks = useMemo(
    () =>
      sortedBookmarks.map((bookmark) => ({
        item: bookmark,
        haystack: buildBookmarkSearchText(bookmark),
      })),
    [sortedBookmarks]
  );

  const tokens = useMemo(() => tokenizeQuery(query), [query]);
  const visibleRepos = useMemo(
    () => indexedRepos.filter((entry) => matchesTokens(entry.haystack, tokens)),
    [indexedRepos, tokens]
  );
  const visibleNews = useMemo(
    () => indexedNews.filter((entry) => matchesTokens(entry.haystack, tokens)),
    [indexedNews, tokens]
  );
  const visibleBookmarks = useMemo(
    () => indexedBookmarks.filter((entry) => matchesTokens(entry.haystack, tokens)),
    [indexedBookmarks, tokens]
  );

  const topLanguage = useMemo(() => {
    const counts = new Map();
    for (const repo of repos) {
      if (typeof repo.language === 'string' && repo.language.trim()) {
        const language = repo.language.trim();
        counts.set(language, (counts.get(language) || 0) + 1);
      }
    }
    let best = null;
    for (const [name, count] of counts.entries()) {
      if (!best || count > best.count || (count === best.count && name.localeCompare(best.name) < 0)) {
        best = { name, count };
      }
    }
    return best;
  }, [repos]);

  const bookmarkBreakdown = useMemo(() => {
    let repoCount = 0;
    let newsCount = 0;
    for (const bookmark of bookmarks) {
      if (bookmark.source === 'github') repoCount += 1;
      else if (bookmark.source === 'hackernews') newsCount += 1;
    }
    return { repoCount, newsCount };
  }, [bookmarks]);

  const trimmedQuery = query.trim();

  const resultText = useMemo(() => {
    const suffix = trimmedQuery ? ` for “${trimmedQuery}”` : '';
    if (activeTab === 'repos') {
      if (feedStatus !== 'ready' || repos.length === 0) return '';
      return `Showing ${visibleRepos.length} of ${repos.length} ${
        repos.length === 1 ? 'repository' : 'repositories'
      }${suffix}`;
    }
    if (activeTab === 'news') {
      if (feedStatus !== 'ready' || news.length === 0) return '';
      return `Showing ${visibleNews.length} of ${news.length} ${
        news.length === 1 ? 'story' : 'stories'
      }${suffix}`;
    }
    if (bookmarksStatus !== 'ready' || sortedBookmarks.length === 0) return '';
    return `Showing ${visibleBookmarks.length} of ${sortedBookmarks.length} ${
      sortedBookmarks.length === 1 ? 'bookmark' : 'bookmarks'
    }${suffix}`;
  }, [
    activeTab,
    bookmarksStatus,
    feedStatus,
    news.length,
    repos.length,
    sortedBookmarks.length,
    trimmedQuery,
    visibleBookmarks.length,
    visibleNews.length,
    visibleRepos.length,
  ]);

  const noticeMessages = useMemo(
    () => Object.values(feedMeta.errors).filter((message) => typeof message === 'string' && message.trim()),
    [feedMeta.errors]
  );
  const showNotice = feedStatus === 'ready' && (feedMeta.stale || noticeMessages.length > 0);

  const tabCounts = {
    repos: feedStatus === 'ready' ? repos.length : null,
    news: feedStatus === 'ready' ? news.length : null,
    bookmarks: bookmarksStatus === 'ready' ? sortedBookmarks.length : null,
  };

  const clearSearch = useCallback(() => setQuery(''), []);
  const browseRepos = useCallback(() => setActiveTab('repos'), []);
  const browseNews = useCallback(() => setActiveTab('news'), []);

  // Bookmark toggles stay disabled until the saved list has loaded (or failed) so an
  // optimistic toggle can never be clobbered by the initial GET.
  const bookmarkDisabledReason =
    bookmarksStatus === 'ready'
      ? null
      : bookmarksStatus === 'loading'
        ? 'Loading bookmarks…'
        : 'Bookmarks unavailable';

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  return (
    <div className="relative min-h-screen">
      <BackgroundDecor />

      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-brand focus:px-3.5 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 sm:px-6 lg:px-8">
        <Header
          status={feedStatus}
          fetchedAt={feedMeta.fetchedAt}
          stale={feedMeta.stale}
          errorCount={noticeMessages.length}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          now={now}
        />

        <main id="main" aria-busy={feedStatus === 'loading'} className="flex-1 pb-16">
          <h2 className="sr-only">Developer feed overview</h2>
          <StatsStrip
            feedLoading={feedStatus === 'loading'}
            feedError={feedStatus === 'error'}
            bookmarksLoading={bookmarksStatus === 'loading'}
            bookmarksError={bookmarksStatus === 'error'}
            reposCount={repos.length}
            newsCount={news.length}
            totalCount={feedMeta.totalCount}
            topLanguage={topLanguage}
            bookmarkRepoCount={bookmarkBreakdown.repoCount}
            bookmarkNewsCount={bookmarkBreakdown.newsCount}
          />

          {showNotice ? (
            <div
              role="status"
              className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
            >
              <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div className="min-w-0">
                <p className="font-semibold text-amber-900">
                  {feedMeta.stale ? 'Showing cached data' : 'Some sources could not be refreshed'}
                </p>
                <p className="mt-0.5 text-[13px] leading-relaxed text-amber-800">
                  {noticeMessages.join(' ') || 'Data may be slightly out of date.'}
                </p>
              </div>
            </div>
          ) : null}

          <section
            aria-label="Feed controls"
            className="mt-8 flex flex-col gap-3 rounded-3xl border border-line bg-white/85 p-3 shadow-card backdrop-blur-md lg:flex-row lg:items-center lg:justify-between"
          >
            <Tabs activeTab={activeTab} onChange={setActiveTab} counts={tabCounts} />
            <SearchBar
              value={query}
              onChange={setQuery}
              placeholder={SEARCH_PLACEHOLDERS[activeTab]}
              resultText={resultText}
            />
          </section>

          <div className="mt-5">
            <div
              id="panel-repos"
              role="tabpanel"
              aria-labelledby="tab-repos"
              hidden={activeTab !== 'repos'}
              tabIndex={0}
              className={PANEL_FOCUS_CLASS}
            >
              <ReposPanel
                status={feedStatus}
                error={feedError}
                entries={visibleRepos}
                totalItems={repos.length}
                query={query}
                onRetry={retryFeed}
                onClearSearch={clearSearch}
                bookmarkIds={bookmarkIdSet}
                pendingIds={pendingIds}
                onToggleBookmark={toggleBookmark}
                bookmarkDisabledReason={bookmarkDisabledReason}
              />
            </div>

            <div
              id="panel-news"
              role="tabpanel"
              aria-labelledby="tab-news"
              hidden={activeTab !== 'news'}
              tabIndex={0}
              className={PANEL_FOCUS_CLASS}
            >
              <NewsPanel
                status={feedStatus}
                error={feedError}
                entries={visibleNews}
                totalItems={news.length}
                query={query}
                onRetry={retryFeed}
                onClearSearch={clearSearch}
                bookmarkIds={bookmarkIdSet}
                pendingIds={pendingIds}
                onToggleBookmark={toggleBookmark}
                bookmarkDisabledReason={bookmarkDisabledReason}
              />
            </div>

            <div
              id="panel-bookmarks"
              role="tabpanel"
              aria-labelledby="tab-bookmarks"
              hidden={activeTab !== 'bookmarks'}
              tabIndex={0}
              className={PANEL_FOCUS_CLASS}
            >
              <BookmarksPanel
                status={bookmarksStatus}
                error={bookmarksError}
                entries={visibleBookmarks}
                totalItems={sortedBookmarks.length}
                query={query}
                onRetry={retryBookmarks}
                onClearSearch={clearSearch}
                onRemoveBookmark={toggleBookmark}
                onBrowseRepos={browseRepos}
                onBrowseNews={browseNews}
                pendingIds={pendingIds}
                notice={bookmarksStatus === 'ready' ? bookmarksError : ''}
              />
            </div>
          </div>
        </main>

        <footer className="border-t border-line py-6 text-xs font-medium text-muted">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p>
                <span className="font-bold text-ink">DevPulse</span>
                <span className="mx-1.5 text-slate-300">·</span>
                Developer News &amp; GitHub Trends
              </p>
              <p>
                Developed by{' '}
                <a
                  href="https://github.com/abhishekdhakal1"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-ink transition-colors hover:text-brand"
                >
                  Abhishek Dhakal
                </a>
                <span className="mx-1.5 text-slate-300">·</span>
                <a
                  href="https://github.com/abhishekdhakal1"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-brand"
                >
                  GitHub
                </a>
                <span className="mx-1.5 text-slate-300">·</span>
                <a
                  href="https://linkedin.com/in/abhishekdhakal1"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-brand"
                >
                  LinkedIn
                </a>
              </p>
            </div>
            <p className="sm:text-right">
              Data from GitHub &amp; Hacker News
              <span className="mx-1.5 hidden text-slate-300 sm:inline">·</span>
              <br className="sm:hidden" />
              Cached for 5 minutes
            </p>
          </div>
        </footer>
      </div>

      <Toasts toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
