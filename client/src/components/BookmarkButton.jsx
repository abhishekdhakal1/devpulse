import { Bookmark, BookmarkCheck, Loader2 } from 'lucide-react';

export default function BookmarkButton({
  saved,
  pending,
  disabled = false,
  disabledReason = 'Loading bookmarks…',
  onToggle,
  itemLabel = 'item',
}) {
  const Icon = pending ? Loader2 : saved ? BookmarkCheck : Bookmark;
  const isDisabled = pending || disabled;

  let title = saved ? 'Remove bookmark' : 'Save bookmark';
  if (pending) title = saved ? 'Removing bookmark…' : 'Saving bookmark…';
  else if (disabled) title = disabledReason;

  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={isDisabled}
      aria-disabled={isDisabled || undefined}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${itemLabel} from bookmarks` : `Bookmark ${itemLabel}`}
      title={title}
      className={[
        'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-all duration-200',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950',
        saved
          ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:border-emerald-400/60 hover:bg-emerald-500/25'
          : 'border-slate-700/80 bg-slate-800/60 text-slate-400 hover:border-emerald-500/40 hover:bg-slate-800 hover:text-emerald-300',
        pending ? 'cursor-wait opacity-70' : '',
        disabled && !pending ? 'cursor-not-allowed opacity-50 hover:border-slate-700/80 hover:bg-slate-800/60 hover:text-slate-400' : '',
        !isDisabled ? 'active:scale-95' : '',
      ].join(' ')}
    >
      <Icon
        aria-hidden="true"
        className={`h-4 w-4 ${pending ? 'animate-spin motion-reduce:animate-none' : ''} ${
          saved && !pending ? 'fill-emerald-400/25' : ''
        }`}
      />
    </button>
  );
}
