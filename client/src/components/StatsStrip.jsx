import { Bookmark, Code2, Newspaper, TrendingUp } from 'lucide-react';
import { formatCompact, getLanguageColor } from '../utils.js';

const ACCENTS = {
  blue: 'border-blue-100 bg-brand-soft text-brand',
  coral: 'border-red-100 bg-coral-soft text-coral',
  yellow: 'border-yellow-200 bg-sun-soft text-amber-600',
  navy: 'border-slate-200 bg-canvas text-ink',
};

function StatCard({ icon: Icon, label, value, detail, accent = 'blue', loading = false, valueClassName = '' }) {
  return (
    <div className="group relative overflow-hidden rounded-3xl border border-line bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-100 hover:shadow-card-hover sm:p-6">
      <div className="relative">
        <div className="flex items-start justify-between gap-3">
          <p className="pt-1 text-[11px] font-bold uppercase tracking-[0.16em] text-muted">{label}</p>
          <span
            aria-hidden="true"
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-105 ${ACCENTS[accent] ?? ACCENTS.blue}`}
          >
            <Icon className="h-5 w-5" strokeWidth={2.4} />
          </span>
        </div>
        {loading ? (
          <>
            <span className="dp-skeleton mt-2 block h-8 w-16" aria-hidden="true" />
            <span className="dp-skeleton mt-2 block h-4 w-28" aria-hidden="true" />
          </>
        ) : (
          <>
            <p
              className={`mt-2 break-words font-extrabold tracking-tight text-ink ${
                valueClassName || 'text-2xl sm:text-[1.65rem]'
              }`}
            >
              {value}
            </p>
            <p className="mt-1 text-xs font-medium text-muted">{detail}</p>
          </>
        )}
      </div>
    </div>
  );
}

export default function StatsStrip({
  feedLoading,
  feedError = false,
  bookmarksLoading,
  bookmarksError = false,
  reposCount,
  newsCount,
  totalCount,
  topLanguage,
  bookmarkRepoCount,
  bookmarkNewsCount,
}) {
  const bookmarksCount = bookmarkRepoCount + bookmarkNewsCount;

  const repoDetail =
    Number.isFinite(totalCount) && totalCount > 0
      ? `${formatCompact(totalCount)} repos with 5k+ stars`
      : 'Top starred on GitHub';

  const bookmarkDetail =
    bookmarksCount === 0
      ? 'Nothing saved yet'
      : `${bookmarkRepoCount} ${bookmarkRepoCount === 1 ? 'repo' : 'repos'} · ${bookmarkNewsCount} ${
          bookmarkNewsCount === 1 ? 'story' : 'news'
        }`;

  const languageValue = topLanguage ? (
    <span className="inline-flex max-w-full items-center gap-2">
      <span
        aria-hidden="true"
        className="h-3 w-3 shrink-0 rounded-full"
        style={{ backgroundColor: getLanguageColor(topLanguage.name) }}
      />
      <span className="truncate">{topLanguage.name}</span>
    </span>
  ) : (
    '—'
  );

  const languageDetail = topLanguage
    ? `Top in ${topLanguage.count} of ${reposCount} ${reposCount === 1 ? 'repo' : 'repos'}`
    : 'No language data yet';

  return (
    <section aria-label="Feed overview" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      <StatCard
        icon={TrendingUp}
        label="Trending Repos"
        value={feedError ? '—' : reposCount}
        detail={feedError ? 'Unavailable' : repoDetail}
        accent="blue"
        loading={feedLoading}
      />
      <StatCard
        icon={Newspaper}
        label="Tech News"
        value={feedError ? '—' : newsCount}
        detail={feedError ? 'Unavailable' : 'Top stories on Hacker News'}
        accent="coral"
        loading={feedLoading}
      />
      <StatCard
        icon={Bookmark}
        label="Saved Bookmarks"
        value={bookmarksError ? '—' : bookmarksCount}
        detail={bookmarksError ? 'Unavailable' : bookmarkDetail}
        accent="yellow"
        loading={bookmarksLoading}
      />
      <StatCard
        icon={Code2}
        label="Top Language"
        value={feedError ? '—' : languageValue}
        detail={feedError ? 'Unavailable' : languageDetail}
        accent="navy"
        valueClassName="text-lg sm:text-2xl"
        loading={feedLoading}
      />
    </section>
  );
}
