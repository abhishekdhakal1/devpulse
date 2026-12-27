import { Bookmark, Code2, Newspaper, TrendingUp } from 'lucide-react';
import { formatCompact, getLanguageColor } from '../utils.js';

const ACCENTS = {
  emerald: {
    icon: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300',
    glow: 'from-emerald-500/[0.08]',
  },
  cyan: {
    icon: 'border-cyan-500/25 bg-cyan-500/10 text-cyan-300',
    glow: 'from-cyan-500/[0.08]',
  },
  blue: {
    icon: 'border-blue-500/25 bg-blue-500/10 text-blue-300',
    glow: 'from-blue-500/[0.08]',
  },
  amber: {
    icon: 'border-amber-500/25 bg-amber-500/10 text-amber-300',
    glow: 'from-amber-500/[0.08]',
  },
};

function StatCard({ icon: Icon, label, value, detail, accent = 'emerald', loading = false }) {
  const tone = ACCENTS[accent] ?? ACCENTS.emerald;
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/55 p-4 backdrop-blur-sm transition-colors duration-300 hover:border-slate-700 sm:p-5">
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${tone.glow} via-transparent to-transparent`}
      />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500 sm:text-[11px] sm:tracking-[0.14em]">
            {label}
          </p>
          {loading ? (
            <>
              <span className="dp-skeleton mt-2 block h-6 w-16 rounded-lg sm:h-7 sm:w-20" aria-hidden="true" />
              <span className="dp-skeleton mt-2 block h-3 w-24 rounded sm:w-28" aria-hidden="true" />
              <span className="sr-only">Loading {label.toLowerCase()}…</span>
            </>
          ) : (
            <>
              <p className="mt-1.5 break-words text-xl font-bold tracking-tight text-slate-50 sm:text-2xl">
                {value}
              </p>
              <p className="mt-1 text-[11px] leading-snug text-slate-400 sm:text-xs">{detail}</p>
            </>
          )}
        </div>
        <span
          aria-hidden="true"
          className={`hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border sm:inline-flex ${tone.icon}`}
        >
          <Icon className="h-5 w-5" />
        </span>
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
    <span className="inline-flex max-w-full items-center gap-1.5 sm:gap-2">
      <span
        aria-hidden="true"
        className="h-2.5 w-2.5 shrink-0 rounded-full sm:h-3 sm:w-3"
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
        accent="emerald"
        loading={feedLoading}
      />
      <StatCard
        icon={Newspaper}
        label="Tech News"
        value={feedError ? '—' : newsCount}
        detail={feedError ? 'Unavailable' : 'Top stories on Hacker News'}
        accent="cyan"
        loading={feedLoading}
      />
      <StatCard
        icon={Bookmark}
        label="Saved Bookmarks"
        value={bookmarksError ? '—' : bookmarksCount}
        detail={bookmarksError ? 'Unavailable' : bookmarkDetail}
        accent="blue"
        loading={bookmarksLoading}
      />
      <StatCard
        icon={Code2}
        label="Top Language"
        value={feedError ? '—' : languageValue}
        detail={feedError ? 'Unavailable' : languageDetail}
        accent="amber"
        loading={feedLoading}
      />
    </section>
  );
}
