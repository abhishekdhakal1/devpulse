export function RepoCardSkeleton() {
  return (
    <div
      className="rounded-3xl border border-line bg-white p-5 shadow-card sm:p-6"
      aria-hidden="true"
    >
      <div className="flex items-start gap-3.5">
        <div className="dp-skeleton h-12 w-12 rounded-2xl" />
        <div className="flex-1 space-y-2">
          <div className="dp-skeleton h-4 w-24 rounded-lg" />
          <div className="dp-skeleton h-6 w-3/4 rounded-lg" />
        </div>
        <div className="dp-skeleton h-10 w-10 rounded-xl" />
      </div>
      <div className="mt-4 space-y-2">
        <div className="dp-skeleton h-4 w-full rounded-lg" />
        <div className="dp-skeleton h-4 w-5/6 rounded-lg" />
      </div>
      <div className="mt-5 flex gap-2">
        <div className="dp-skeleton h-6 w-16 rounded-full" />
        <div className="dp-skeleton h-6 w-20 rounded-full" />
      </div>
      <div className="mt-6 flex gap-5 border-t border-line pt-4">
        <div className="dp-skeleton h-4 w-16 rounded-lg" />
        <div className="dp-skeleton h-4 w-14 rounded-lg" />
        <div className="dp-skeleton h-4 w-20 rounded-lg" />
      </div>
    </div>
  );
}

export function RepoGridSkeleton({ count = 6 }) {
  return (
    <div
      role="status"
      aria-label="Loading trending repositories"
      className="grid gap-5 md:grid-cols-2"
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
    <div
      className="rounded-3xl border border-line bg-white p-5 shadow-card sm:p-6"
      aria-hidden="true"
    >
      <div className="flex gap-4">
        <div className="dp-skeleton h-10 w-10 shrink-0 rounded-2xl" />
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <div className="dp-skeleton h-6 w-28 rounded-full" />
            <div className="dp-skeleton h-4 w-20 rounded-lg" />
          </div>
          <div className="mt-4 space-y-2">
            <div className="dp-skeleton h-6 w-11/12 rounded-lg" />
            <div className="dp-skeleton h-6 w-2/3 rounded-lg" />
          </div>
          <div className="mt-5 flex gap-5">
            <div className="dp-skeleton h-4 w-20 rounded-lg" />
            <div className="dp-skeleton h-4 w-24 rounded-lg" />
            <div className="dp-skeleton ml-auto h-4 w-20 rounded-lg" />
          </div>
        </div>
        <div className="dp-skeleton h-10 w-10 shrink-0 rounded-xl" />
      </div>
    </div>
  );
}

export function NewsListSkeleton({ count = 5 }) {
  return (
    <div role="status" aria-label="Loading tech news" className="space-y-4">
      <span className="sr-only">Loading tech news…</span>
      {Array.from({ length: count }, (_, index) => (
        <NewsCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function BookmarkRowSkeleton() {
  return (
    <div
      className="rounded-3xl border border-line bg-white p-4 shadow-card sm:p-5"
      aria-hidden="true"
    >
      <div className="flex items-start gap-4">
        <div className="dp-skeleton h-11 w-11 rounded-2xl" />
        <div className="flex-1 space-y-2.5">
          <div className="dp-skeleton h-5 w-24 rounded-full" />
          <div className="dp-skeleton h-6 w-2/3 rounded-lg" />
          <div className="flex gap-5">
            <div className="dp-skeleton h-4 w-20 rounded-lg" />
            <div className="dp-skeleton h-4 w-24 rounded-lg" />
            <div className="dp-skeleton h-4 w-16 rounded-lg" />
          </div>
        </div>
        <div className="flex gap-2">
          <div className="dp-skeleton h-10 w-10 rounded-xl" />
          <div className="dp-skeleton h-10 w-20 rounded-xl" />
        </div>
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
