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
        'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border transition-all duration-300 shadow-sm',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4D77FF]',
        saved
          ? 'border-blue-100 bg-blue-50 text-[#4D77FF] hover:bg-blue-100 hover:scale-110'
          : 'border-slate-100 bg-white text-slate-300 hover:border-blue-200 hover:text-[#4D77FF] hover:scale-110',
        pending ? 'cursor-wait opacity-70' : '',
        disabled && !pending ? 'cursor-not-allowed opacity-50' : '',
        !isDisabled ? 'active:scale-95' : '',
      ].join(' ')}
    >
      <Icon
        aria-hidden="true"
        className={`h-5 w-5 ${pending ? 'animate-spin' : ''} ${
          saved && !pending ? 'fill-[#4D77FF]/10' : ''
        }`}
        strokeWidth={2.5}
      />
    </button>
  );
}
