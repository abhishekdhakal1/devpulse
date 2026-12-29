import { AlertCircle, RefreshCw } from 'lucide-react';

export function EmptyState({ icon: Icon, title, message, actionLabel, onAction, children }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-line bg-white/70 px-6 py-14 text-center sm:py-16">
      <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
        <Icon aria-hidden="true" className="h-6 w-6" />
      </span>
      <h3 className="mt-5 text-lg font-extrabold text-ink">{title}</h3>
      <p className="mt-2 max-w-sm text-sm font-medium leading-relaxed text-muted">{message}</p>
      {children ? (
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">{children}</div>
      ) : actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-7 inline-flex h-11 items-center gap-2 rounded-2xl bg-brand px-5 text-sm font-semibold text-white shadow-md shadow-blue-200/60 transition hover:bg-[#3f67ee] active:scale-95"
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
  retryLabel = 'Try again',
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-3xl border border-red-100 bg-coral-soft/60 px-6 py-14 text-center sm:py-16"
    >
      <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-coral">
        <AlertCircle aria-hidden="true" className="h-6 w-6" />
      </span>
      <h3 className="mt-5 text-lg font-extrabold text-ink">{title}</h3>
      <p className="mt-2 max-w-md text-sm font-medium leading-relaxed text-red-500/90">
        {message || 'Please check your connection and try again.'}
      </p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-7 inline-flex h-11 items-center gap-2 rounded-2xl border border-red-100 bg-white px-5 text-sm font-semibold text-coral shadow-sm transition hover:bg-red-50 active:scale-95"
        >
          <RefreshCw aria-hidden="true" className="h-4 w-4" />
          {retryLabel}
        </button>
      ) : null}
    </div>
  );
}
