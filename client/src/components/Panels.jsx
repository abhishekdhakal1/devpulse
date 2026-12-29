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
    <ul className="grid gap-5 md:grid-cols-2">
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
    <ol className="space-y-4" aria-label="Top Hacker News stories">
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
        className="mb-4 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
      >
        <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <div className="min-w-0">
          <p className="font-semibold text-amber-900">Couldn’t refresh bookmarks</p>
          <p className="mt-0.5 wrap-anywhere text-[13px] leading-relaxed text-amber-800">{notice}</p>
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
            className="inline-flex h-11 items-center gap-2 rounded-2xl bg-brand px-5 text-sm font-semibold text-white shadow-md shadow-blue-200/60 transition hover:bg-[#3f67ee] active:scale-95"
          >
            <TrendingUp aria-hidden="true" className="h-4 w-4" />
            Browse Repos
          </button>
          <button
            type="button"
            onClick={onBrowseNews}
            className="inline-flex h-11 items-center gap-2 rounded-2xl bg-coral px-5 text-sm font-semibold text-white shadow-md shadow-red-200/60 transition hover:bg-[#f25a5a] active:scale-95"
          >
            <Newspaper aria-hidden="true" className="h-4 w-4" />
            Browse News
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
