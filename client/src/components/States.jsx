import { AlertCircle, RefreshCw } from 'lucide-react';

export function EmptyState({ icon: Icon, title, message, actionLabel, onAction, children }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[2.5rem] border-4 border-dashed border-slate-100 bg-white/50 px-6 py-16 text-center backdrop-blur-sm">
      <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        <Icon aria-hidden="true" className="h-7 w-7" />
      </span>
      <h3 className="mt-6 text-xl font-black text-[#2D3142]">{title}</h3>
      <p className="mt-2 max-w-sm text-sm font-bold text-slate-400 leading-relaxed">{message}</p>
      {children ? (
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">{children}</div>
      ) : actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-8 inline-flex h-12 items-center gap-2 rounded-2xl bg-[#4D77FF] px-6 text-sm font-black text-white shadow-lg shadow-blue-200 transition hover:scale-105 active:scale-95"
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
      className="flex flex-col items-center justify-center rounded-[2.5rem] border-4 border-red-50 bg-red-50/50 px-6 py-16 text-center backdrop-blur-sm"
    >
      <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-red-100 text-red-500">
        <AlertCircle aria-hidden="true" className="h-7 w-7" />
      </span>
      <h3 className="mt-6 text-xl font-black text-red-600">{title}</h3>
      <p className="mt-2 max-w-md text-sm font-bold text-red-400 leading-relaxed">
        {message || 'Please check your connection and try again.'}
      </p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-8 inline-flex h-12 items-center gap-2 rounded-2xl bg-white px-6 text-sm font-black text-red-500 shadow-lg shadow-red-100 ring-1 ring-red-100 transition hover:scale-105 active:scale-95"
        >
          <RefreshCw aria-hidden="true" className="h-4 w-4" />
          {retryLabel}
        </button>
      ) : null}
    </div>
  );
}
