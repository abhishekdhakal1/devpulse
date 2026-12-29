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
        'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-all duration-200 shadow-sm',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40',
        saved
          ? 'border-blue-100 bg-brand-soft text-brand hover:border-blue-200 hover:bg-blue-100'
          : 'border-line bg-white text-slate-400 hover:border-blue-200 hover:bg-brand-soft hover:text-brand',
        pending ? 'cursor-wait opacity-70' : '',
        disabled && !pending ? 'cursor-not-allowed opacity-50' : '',
        !isDisabled ? 'active:scale-95' : '',
      ].join(' ')}
    >
      <Icon
        aria-hidden="true"
        className={`h-[18px] w-[18px] ${pending ? 'animate-spin' : ''} ${
          saved && !pending ? 'fill-brand/10' : ''
        }`}
        strokeWidth={2.4}
      />
    </button>
  );
}
