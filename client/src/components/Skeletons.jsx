export function RepoCardSkeleton() {
  return (
    <div className="rounded-[2.5rem] border border-white bg-white/70 p-6 shadow-xl shadow-slate-200/40" aria-hidden="true">
      <div className="flex items-start gap-4">
        <div className="dp-skeleton h-16 w-16 rounded-[1.5rem]" />
        <div className="flex-1 space-y-2">
          <div className="dp-skeleton h-4 w-28 rounded-lg" />
          <div className="dp-skeleton h-6 w-3/4 rounded-xl" />
        </div>
        <div className="dp-skeleton h-11 w-11 rounded-2xl" />
      </div>
      <div className="mt-6 space-y-2">
        <div className="dp-skeleton h-4 w-full rounded-lg" />
        <div className="dp-skeleton h-4 w-5/6 rounded-lg" />
      </div>
      <div className="mt-8 flex gap-5 border-t border-slate-100 pt-6">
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
      className="grid gap-6 md:grid-cols-2"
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
    <div className="rounded-[2.5rem] border border-white bg-white/70 p-6 shadow-xl shadow-slate-200/40 sm:p-8" aria-hidden="true">
      <div className="flex gap-4 sm:gap-6">
        <div className="dp-skeleton h-10 w-10 rounded-xl" />
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <div className="dp-skeleton h-6 w-32 rounded-xl" />
            <div className="dp-skeleton h-4 w-20 rounded-lg" />
          </div>
          <div className="mt-4 space-y-2">
            <div className="dp-skeleton h-6 w-11/12 rounded-xl" />
            <div className="dp-skeleton h-6 w-2/3 rounded-xl" />
          </div>
          <div className="mt-6 flex gap-5">
            <div className="dp-skeleton h-4 w-24 rounded-lg" />
            <div className="dp-skeleton h-4 w-28 rounded-lg" />
            <div className="dp-skeleton ml-auto h-4 w-24 rounded-lg" />
          </div>
        </div>
        <div className="dp-skeleton h-11 w-11 rounded-2xl" />
      </div>
    </div>
  );
}

export function NewsListSkeleton({ count = 5 }) {
  return (
    <div role="status" aria-label="Loading tech news" className="space-y-6">
      <span className="sr-only">Loading tech news…</span>
      {Array.from({ length: count }, (_, index) => (
        <NewsCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function BookmarkRowSkeleton() {
  return (
    <div className="rounded-[2.5rem] border border-white bg-white/70 p-6 shadow-xl shadow-slate-200/40" aria-hidden="true">
      <div className="flex items-start gap-4">
        <div className="dp-skeleton h-12 w-12 rounded-2xl" />
        <div className="flex-1 space-y-3">
          <div className="dp-skeleton h-5 w-28 rounded-xl" />
          <div className="dp-skeleton h-6 w-2/3 rounded-xl" />
          <div className="flex gap-5">
            <div className="dp-skeleton h-4 w-20 rounded-lg" />
            <div className="dp-skeleton h-4 w-24 rounded-lg" />
            <div className="dp-skeleton h-4 w-18 rounded-lg" />
          </div>
        </div>
        <div className="flex gap-2">
          <div className="dp-skeleton h-11 w-11 rounded-2xl" />
          <div className="dp-skeleton h-11 w-20 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

export function BookmarksSkeleton({ count = 4 }) {
  return (
    <div role="status" aria-label="Loading saved bookmarks" className="space-y-6">
      <span className="sr-only">Loading saved bookmarks…</span>
      {Array.from({ length: count }, (_, index) => (
        <BookmarkRowSkeleton key={index} />
      ))}
    </div>
  );
}
