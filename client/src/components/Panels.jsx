import { AlertCircle, Bookmark, FolderGit2, Newspaper, Search, TrendingUp } from 'lucide-react';
import RepoCard from './RepoCard.jsx';
import NewsCard from './NewsCard.jsx';
import BookmarkCard from './BookmarkCard.jsx';
import { BookmarksSkeleton, NewsListSkeleton, RepoGridSkeleton } from './Skeletons.jsx';
import { EmptyState, ErrorState } from './States.jsx';

function trimQuery(query) {
  return String(query ?? '').trim();
}

export function ReposPanel({
  status,
  error,
  entries,
  totalItems,
  query,
  onRetry,
  onClearSearch,
  bookmarkIds,
  pendingIds,
  onToggleBookmark,
  bookmarkDisabledReason = null,
}) {
  if (status === 'loading') return <RepoGridSkeleton count={6} />;
  if (status === 'error') {
    return (
      <ErrorState
        title="Couldn’t load trending repositories"
        message={error}
        onRetry={onRetry}
        retryLabel="Retry"
      />
    );
  }
  if (totalItems === 0) {
    return (
      <EmptyState
        icon={FolderGit2}
        title="No repositories available"
        message="GitHub didn’t return any trending repositories right now. Try refreshing in a moment."
      />
    );
  }
  if (entries.length === 0) {
    return (
      <EmptyState
        icon={Search}
        title={`No repositories match “${trimQuery(query)}”`}
        message="Try a different repository name, language, or topic — or clear the search to see all trending repos."
        actionLabel="Clear search"
        onAction={onClearSearch}
      />
    );
  }

  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {entries.map(({ item, rank }, index) => (
        <li
          key={item.id}
          className="animate-fade-up"
          style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
        >
          <RepoCard
            repo={item}
            rank={rank}
            saved={bookmarkIds.has(item.id)}
            pending={pendingIds.has(item.id)}
            bookmarkDisabledReason={bookmarkDisabledReason}
            onToggleBookmark={() => onToggleBookmark(item)}
          />
        </li>
      ))}
    </ul>
  );
}

export function NewsPanel({
  status,
  error,
  entries,
  totalItems,
  query,
  onRetry,
  onClearSearch,
  bookmarkIds,
  pendingIds,
  onToggleBookmark,
  bookmarkDisabledReason = null,
}) {
  if (status === 'loading') return <NewsListSkeleton count={5} />;
  if (status === 'error') {
    return (
      <ErrorState
        title="Couldn’t load tech news"
        message={error}
        onRetry={onRetry}
        retryLabel="Retry"
      />
    );
  }
  if (totalItems === 0) {
    return (
      <EmptyState
        icon={Newspaper}
        title="No news stories available"
        message="Hacker News didn’t return any top stories right now. Try refreshing in a moment."
      />
    );
  }
  if (entries.length === 0) {
    return (
      <EmptyState
        icon={Search}
        title={`No stories match “${trimQuery(query)}”`}
        message="Try a different title, author, or domain — or clear the search to see all top stories."
        actionLabel="Clear search"
        onAction={onClearSearch}
      />
    );
  }

  return (
    <ol className="space-y-3" aria-label="Top Hacker News stories">
      {entries.map(({ item, rank }, index) => (
        <li
          key={item.id}
          className="animate-fade-up"
          style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
        >
          <NewsCard
            item={item}
            rank={rank}
            saved={bookmarkIds.has(item.id)}
            pending={pendingIds.has(item.id)}
            bookmarkDisabledReason={bookmarkDisabledReason}
            onToggleBookmark={() => onToggleBookmark(item)}
          />
        </li>
      ))}
    </ol>
  );
}

export function BookmarksPanel({
  status,
  error,
  entries,
  totalItems,
  query,
  onRetry,
  onClearSearch,
  onRemoveBookmark,
  onBrowseRepos,
  onBrowseNews,
  pendingIds,
  notice = '',
}) {
  if (status === 'loading') return <BookmarksSkeleton count={4} />;
  if (status === 'error') {
    return (
      <ErrorState
        title="Couldn’t load saved bookmarks"
        message={error}
        onRetry={onRetry}
        retryLabel="Retry"
      />
    );
  }

  // Shown when a refresh failed but previously loaded bookmarks are still on screen.
  const noticeBanner =
    notice && typeof notice === 'string' ? (
      <div
        role="status"
        className="mb-4 flex items-start gap-3 rounded-xl border border-amber-500/25 bg-amber-500/[0.07] px-4 py-3 text-sm text-amber-100/90"
      >
        <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
        <div className="min-w-0">
          <p className="font-medium text-amber-100">Couldn’t refresh bookmarks</p>
          <p className="mt-0.5 wrap-anywhere text-[13px] leading-relaxed text-amber-100/70">
            {notice}
          </p>
        </div>
      </div>
    ) : null;

  if (totalItems === 0) {
    return (
      <>
        {noticeBanner}
        <EmptyState
          icon={Bookmark}
          title="No saved bookmarks yet"
          message="Tap the bookmark button on any repo or story and it will be saved here for quick access later."
        >
        <button
          type="button"
          onClick={onBrowseRepos}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 text-sm font-medium text-emerald-200 transition hover:border-emerald-400/50 hover:bg-emerald-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70"
        >
          <TrendingUp aria-hidden="true" className="h-4 w-4" />
          Browse Trending Repos
        </button>
        <button
          type="button"
          onClick={onBrowseNews}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3.5 text-sm font-medium text-cyan-200 transition hover:border-cyan-400/50 hover:bg-cyan-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
        >
          <Newspaper aria-hidden="true" className="h-4 w-4" />
          Browse Tech News
        </button>
        </EmptyState>
      </>
    );
  }
  if (entries.length === 0) {
    return (
      <>
        {noticeBanner}
        <EmptyState
          icon={Search}
          title={`No bookmarks match “${trimQuery(query)}”`}
          message="Try a different keyword — or clear the search to see everything you’ve saved."
          actionLabel="Clear search"
          onAction={onClearSearch}
        />
      </>
    );
  }

  return (
    <>
      {noticeBanner}
      <ul className="space-y-3" aria-label="Saved bookmarks">
        {entries.map(({ item }, index) => (
          <li
            key={item.id}
            className="animate-fade-up"
            style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
          >
            <BookmarkCard
              bookmark={item}
              pending={pendingIds.has(item.id)}
              onRemove={() => onRemoveBookmark(item)}
            />
          </li>
        ))}
      </ul>
    </>
  );
}
