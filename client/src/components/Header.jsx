import { Activity, RefreshCw, Sun } from 'lucide-react';
import { formatFullDate, formatRelativeTime } from '../utils.js';

function getStatusDisplay({ status, refreshing, stale, errorCount, updatedLabel }) {
  if (status === 'loading' || refreshing) {
    return {
      dot: 'bg-brand animate-pulse',
      pill: 'border-blue-100 bg-brand-soft text-brand',
      text: refreshing ? 'Refreshing…' : 'Syncing…',
      live: false,
    };
  }
  if (status === 'error') {
    return {
      dot: 'bg-coral',
      pill: 'border-red-100 bg-coral-soft text-coral',
      text: 'Error',
      live: false,
    };
  }
  if (stale || errorCount > 0) {
    return {
      dot: 'bg-amber-400',
      pill: 'border-yellow-200 bg-sun-soft text-amber-700',
      text: updatedLabel ? `Updated ${updatedLabel}` : 'Cached',
      live: false,
    };
  }
  return {
    dot: 'bg-emerald-500',
    pill: 'border-emerald-100 bg-emerald-50 text-emerald-600',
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
    <header className="flex flex-col gap-6 pb-6 pt-8 sm:pb-8 sm:pt-10 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-center gap-4">
        <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-sun text-ink shadow-[0_14px_28px_-12px_rgba(255,217,61,0.95)]">
          <Activity aria-hidden="true" className="h-7 w-7" strokeWidth={2.6} />
          <span
            aria-hidden="true"
            className="absolute -right-1 -top-1 h-4 w-4 rounded-full border-[3px] border-canvas bg-brand"
          />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              DevPulse
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-yellow-200 bg-sun-soft px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-700">
              <Sun aria-hidden="true" className="h-3 w-3" />
              Light
            </span>
          </div>
          <p className="mt-1 text-sm font-medium text-muted">
            Developer news &amp; GitHub trends, neatly in one place.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <div
          role="status"
          aria-live="polite"
          title={updatedTitle}
          className={`inline-flex h-11 items-center gap-2 rounded-2xl border px-3.5 text-sm font-semibold shadow-sm ${display.pill}`}
        >
          <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
            {display.live && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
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
          className="inline-flex h-11 items-center gap-2 rounded-2xl border border-line bg-white px-4 text-sm font-semibold text-ink shadow-sm transition-all hover:border-blue-200 hover:text-brand disabled:cursor-not-allowed disabled:opacity-50"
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
