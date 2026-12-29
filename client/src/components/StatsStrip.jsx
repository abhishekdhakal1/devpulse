import { Bookmark, Code2, Newspaper, TrendingUp } from 'lucide-react';
import { formatCompact, getLanguageColor } from '../utils.js';

const ACCENTS = {
  blue: {
    icon: 'bg-blue-50 text-blue-500 border-blue-100',
    glow: 'from-blue-500/5',
  },
  pink: {
    icon: 'bg-pink-50 text-pink-500 border-pink-100',
    glow: 'from-pink-500/5',
  },
  indigo: {
    icon: 'bg-indigo-50 text-indigo-500 border-indigo-100',
    glow: 'from-indigo-500/5',
  },
  yellow: {
    icon: 'bg-yellow-50 text-yellow-600 border-yellow-100',
    glow: 'from-yellow-500/5',
  },
};

function StatCard({ icon: Icon, label, value, detail, accent = 'blue', loading = false }) {
  const tone = ACCENTS[accent] ?? ACCENTS.blue;
  return (
    <div className="group relative overflow-hidden rounded-[2rem] border border-white bg-white/70 p-5 shadow-xl shadow-slate-200/40 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-slate-200/60 sm:p-6">
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${tone.glow} via-transparent to-transparent`}
      />
      <div className="relative flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-black uppercase tracking-widest text-slate-400">
            {label}
          </p>
          {loading ? (
            <>
              <span className="dp-skeleton mt-2 block h-8 w-16" aria-hidden="true" />
              <span className="dp-skeleton mt-2 block h-4 w-28" aria-hidden="true" />
            </>
          ) : (
            <>
              <p className="mt-2 break-words text-2xl font-black tracking-tight text-[#2D3142] sm:text-3xl">
                {value}
              </p>
              <p className="mt-1 text-xs font-bold text-slate-400">{detail}</p>
            </>
          )}
        </div>
        <span
          aria-hidden="true"
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border transition-transform duration-300 group-hover:scale-110 ${tone.icon}`}
        >
          <Icon className="h-6 w-6" strokeWidth={2.5} />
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
    <section aria-label="Feed overview" className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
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
        accent="pink"
        loading={feedLoading}
      />
      <StatCard
        icon={Bookmark}
        label="Saved Bookmarks"
        value={bookmarksError ? '—' : bookmarksCount}
        detail={bookmarksError ? 'Unavailable' : bookmarkDetail}
        accent="indigo"
        loading={bookmarksLoading}
      />
      <StatCard
        icon={Code2}
        label="Top Language"
        value={feedError ? '—' : languageValue}
        detail={feedError ? 'Unavailable' : languageDetail}
        accent="yellow"
        loading={feedLoading}
      />
    </section>
  );
}

