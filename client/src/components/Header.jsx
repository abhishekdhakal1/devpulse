import { Activity, RefreshCw } from 'lucide-react';
import { formatFullDate, formatRelativeTime } from '../utils.js';

function getStatusDisplay({ status, refreshing, stale, errorCount, updatedLabel }) {
  if (status === 'loading' || refreshing) {
    return {
      dot: 'bg-cyan-400 animate-pulse motion-reduce:animate-none',
      pill: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-200',
      text: refreshing ? 'Refreshing feed…' : 'Syncing sources…',
      live: false,
    };
  }
  if (status === 'error') {
    return {
      dot: 'bg-rose-400',
      pill: 'border-rose-500/30 bg-rose-500/10 text-rose-200',
      text: 'Feed unavailable',
      live: false,
    };
  }
  if (stale || errorCount > 0) {
    return {
      dot: 'bg-amber-400',
      pill: 'border-amber-500/30 bg-amber-500/10 text-amber-200',
      text: updatedLabel ? `Cached · updated ${updatedLabel}` : 'Showing cached data',
      live: false,
    };
  }
  return {
    dot: 'bg-emerald-400',
    pill: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200',
    text: updatedLabel ? `Live · updated ${updatedLabel}` : 'Live',
    live: true,
  };
}

export default function Header({ status, fetchedAt, stale, errorCount, refreshing, onRefresh, now }) {
  const updatedLabel = fetchedAt ? formatRelativeTime(fetchedAt, now) : '';
  const updatedTitle = fetchedAt ? `Last updated ${formatFullDate(fetchedAt)}` : undefined;
  const display = getStatusDisplay({ status, refreshing, stale, errorCount, updatedLabel });
  // Refresh only makes sense once feed data is ready (loading/error use skeletons or Retry).
  const refreshDisabled = refreshing || status !== 'ready';

  return (
    <header className="flex flex-col gap-5 py-6 sm:py-8 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-center gap-3.5">
        <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-emerald-400/30 bg-gradient-to-br from-emerald-500/25 via-cyan-500/15 to-blue-600/20 text-emerald-300 shadow-lg shadow-emerald-950/40">
          <Activity aria-hidden="true" className="h-6 w-6" strokeWidth={2.4} />
          <span
            aria-hidden="true"
            className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-[#070b14] bg-emerald-400"
          />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-[28px]">
            <span className="bg-gradient-to-r from-emerald-300 via-cyan-300 to-sky-400 bg-clip-text text-transparent">
              DevPulse
            </span>
          </h1>
          <p className="mt-0.5 text-sm text-slate-400">Developer News &amp; GitHub Trends</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
        <div
          role="status"
          aria-live="polite"
          title={updatedTitle}
          className={`inline-flex h-10 items-center gap-2 rounded-xl border px-3 text-xs font-medium ${display.pill}`}
        >
          <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
            {display.live && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" />
            )}
            <span className={`relative inline-flex h-2 w-2 rounded-full ${display.dot}`} />
          </span>
          <span className="truncate">{display.text}</span>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshDisabled}
          aria-label="Refresh feed from GitHub and Hacker News"
          className={`inline-flex h-10 items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/70 px-3.5 text-sm font-medium text-slate-200 backdrop-blur-sm transition-all duration-200 hover:border-emerald-500/40 hover:bg-slate-800/80 hover:text-emerald-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070b14] disabled:opacity-70 ${
            refreshing || status === 'loading' ? 'disabled:cursor-wait' : 'disabled:cursor-not-allowed'
          }`}
        >
          <RefreshCw
            aria-hidden="true"
            className={`h-4 w-4 ${refreshing ? 'animate-spin motion-reduce:animate-none' : ''}`}
          />
          <span>{refreshing ? 'Refreshing…' : 'Refresh'}</span>
        </button>
      </div>
    </header>
  );
}
