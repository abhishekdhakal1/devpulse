import { Activity, RefreshCw } from 'lucide-react';
import { formatFullDate, formatRelativeTime } from '../utils.js';

function getStatusDisplay({ status, refreshing, stale, errorCount, updatedLabel }) {
  if (status === 'loading' || refreshing) {
    return {
      dot: 'bg-blue-400 animate-pulse',
      pill: 'bg-blue-50 text-blue-600 border-blue-100',
      text: refreshing ? 'Refreshing…' : 'Syncing…',
      live: false,
    };
  }
  if (status === 'error') {
    return {
      dot: 'bg-red-400',
      pill: 'bg-red-50 text-red-600 border-red-100',
      text: 'Error',
      live: false,
    };
  }
  if (stale || errorCount > 0) {
    return {
      dot: 'bg-yellow-400',
      pill: 'bg-yellow-50 text-yellow-700 border-yellow-100',
      text: updatedLabel ? `Updated ${updatedLabel}` : 'Cached',
      live: false,
    };
  }
  return {
    dot: 'bg-green-400',
    pill: 'bg-green-50 text-green-600 border-green-100',
    text: 'Live',
    live: true,
  };
}

export default function Header({ status, fetchedAt, stale, errorCount, refreshing, onRefresh, now }) {
  const updatedLabel = fetchedAt ? formatRelativeTime(fetchedAt, now) : '';
  const updatedTitle = fetchedAt ? `Last updated ${formatFullDate(fetchedAt)}` : undefined;
  const display = getStatusDisplay({ status, refreshing, stale, errorCount, updatedLabel });
  const refreshDisabled = refreshing || status !== 'ready';

  return (
    <header className="flex flex-col gap-6 py-8 sm:py-12 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-center gap-5">
        <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-[1.5rem] bg-[#FFD93D] text-[#2D3142] shadow-xl shadow-yellow-200/50">
          <Activity aria-hidden="true" className="h-8 w-8" strokeWidth={2.5} />
          <span
            aria-hidden="true"
            className="absolute -right-1 -top-1 h-4 w-4 rounded-full border-4 border-[#F4F7FE] bg-blue-500"
          />
        </div>
        <div>
          <h1 className="text-4xl font-black tracking-tight text-[#2D3142] sm:text-5xl">
            DevPulse
          </h1>
          <p className="mt-1 text-base font-semibold text-slate-400">Developer Insights</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div
          role="status"
          aria-live="polite"
          title={updatedTitle}
          className={`inline-flex h-12 items-center gap-2.5 rounded-2xl border px-4 text-sm font-bold shadow-sm ${display.pill}`}
        >
          <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
            {display.live && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-60" />
            )}
            <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${display.dot}`} />
          </span>
          <span className="truncate">{display.text}</span>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshDisabled}
          aria-label="Refresh feed"
          className="inline-flex h-12 items-center gap-2 rounded-2xl bg-white px-5 text-sm font-bold text-[#2D3142] shadow-sm ring-1 ring-slate-200 transition-all hover:bg-slate-50 hover:ring-slate-300 disabled:opacity-50"
        >
          <RefreshCw
            aria-hidden="true"
            className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`}
          />
          <span>{refreshing ? 'Refreshing…' : 'Refresh'}</span>
        </button>
      </div>
    </header>
  );
}

