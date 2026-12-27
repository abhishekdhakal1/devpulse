export function RepoCardSkeleton() {
  return (
    <div className="rounded-2xl border border-slate-800/80 bg-slate-900/55 p-5" aria-hidden="true">
      <div className="flex items-start gap-3">
        <div className="dp-skeleton h-11 w-11 rounded-xl" />
        <div className="flex-1 space-y-2">
          <div className="dp-skeleton h-3 w-28 rounded" />
          <div className="dp-skeleton h-4 w-3/4 rounded" />
        </div>
        <div className="dp-skeleton h-9 w-9 rounded-lg" />
      </div>
      <div className="mt-4 space-y-2">
        <div className="dp-skeleton h-3 w-full rounded" />
        <div className="dp-skeleton h-3 w-5/6 rounded" />
      </div>
      <div className="mt-4 flex gap-2">
        <div className="dp-skeleton h-5 w-16 rounded-md" />
        <div className="dp-skeleton h-5 w-20 rounded-md" />
        <div className="dp-skeleton h-5 w-14 rounded-md" />
      </div>
      <div className="mt-5 flex gap-4 border-t border-slate-800/70 pt-4">
        <div className="dp-skeleton h-3 w-16 rounded" />
        <div className="dp-skeleton h-3 w-14 rounded" />
        <div className="dp-skeleton h-3 w-20 rounded" />
      </div>
    </div>
  );
}

export function RepoGridSkeleton({ count = 6 }) {
  return (
    <div
      role="status"
      aria-label="Loading trending repositories"
      className="grid gap-4 md:grid-cols-2"
    >
      <span className="sr-only">Loading trending repositories…</span>
      {Array.from({ length: count }, (_, index) => (
        <RepoCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function NewsCardSkeleton() {
  return (
    <div className="rounded-2xl border border-slate-800/80 bg-slate-900/55 p-4 sm:p-5" aria-hidden="true">
      <div className="flex gap-3 sm:gap-4">
        <div className="dp-skeleton h-6 w-7 rounded-md" />
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <div className="dp-skeleton h-5 w-28 rounded-md" />
            <div className="dp-skeleton h-4 w-16 rounded" />
          </div>
          <div className="mt-3 space-y-2">
            <div className="dp-skeleton h-4 w-11/12 rounded" />
            <div className="dp-skeleton h-4 w-2/3 rounded" />
          </div>
          <div className="mt-4 flex gap-4">
            <div className="dp-skeleton h-3 w-20 rounded" />
            <div className="dp-skeleton h-3 w-24 rounded" />
            <div className="dp-skeleton ml-auto h-3 w-20 rounded" />
          </div>
        </div>
        <div className="dp-skeleton h-9 w-9 rounded-lg" />
      </div>
    </div>
  );
}

export function NewsListSkeleton({ count = 5 }) {
  return (
    <div role="status" aria-label="Loading tech news" className="space-y-3">
      <span className="sr-only">Loading tech news…</span>
      {Array.from({ length: count }, (_, index) => (
        <NewsCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function BookmarkRowSkeleton() {
  return (
    <div className="rounded-2xl border border-slate-800/80 bg-slate-900/55 p-4 sm:p-5" aria-hidden="true">
      <div className="flex items-start gap-3">
        <div className="dp-skeleton h-9 w-9 rounded-xl" />
        <div className="flex-1 space-y-2">
          <div className="dp-skeleton h-4 w-24 rounded-full" />
          <div className="dp-skeleton h-4 w-2/3 rounded" />
          <div className="flex gap-4">
            <div className="dp-skeleton h-3 w-16 rounded" />
            <div className="dp-skeleton h-3 w-20 rounded" />
            <div className="dp-skeleton h-3 w-14 rounded" />
          </div>
        </div>
        <div className="dp-skeleton h-9 w-9 rounded-lg" />
      </div>
    </div>
  );
}

export function BookmarksSkeleton({ count = 4 }) {
  return (
    <div role="status" aria-label="Loading saved bookmarks" className="space-y-3">
      <span className="sr-only">Loading saved bookmarks…</span>
      {Array.from({ length: count }, (_, index) => (
        <BookmarkRowSkeleton key={index} />
      ))}
    </div>
  );
}
