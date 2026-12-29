import { useEffect } from 'react';
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react';

const TOAST_STYLES = {
  success: {
    icon: CircleCheck,
    accent: 'bg-emerald-50 text-emerald-600',
  },
  error: {
    icon: CircleAlert,
    accent: 'bg-red-50 text-coral',
  },
  warning: {
    icon: TriangleAlert,
    accent: 'bg-amber-50 text-amber-600',
  },
  info: {
    icon: Info,
    accent: 'bg-brand-soft text-brand',
  },
};

function Toast({ toast, onDismiss }) {
  const styles = TOAST_STYLES[toast.type] ?? TOAST_STYLES.info;
  const Icon = styles.icon;

  useEffect(() => {
    const lifetime = toast.type === 'error' ? 6500 : 4200;
    const timer = setTimeout(() => onDismiss(toast.id), lifetime);
    return () => clearTimeout(timer);
  }, [toast.id, toast.type, onDismiss]);

  return (
    <div
      role={toast.type === 'error' ? 'alert' : undefined}
      className={`animate-toast-in pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border bg-white px-4 py-3.5 shadow-xl shadow-slate-300/40 ${
        toast.type === 'error' ? 'border-red-100' : 'border-line'
      }`}
    >
      <span
        aria-hidden="true"
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${styles.accent}`}
      >
        <Icon className="h-4 w-4" strokeWidth={2.4} />
      </span>
      <p className="min-w-0 flex-1 self-center break-words text-sm font-semibold text-ink">
        {toast.message}
      </p>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss"
        className="-mr-1 shrink-0 rounded-lg p-1.5 text-muted transition hover:bg-canvas hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
      >
        <X aria-hidden="true" className="h-4 w-4" />
      </button>
    </div>
  );
}

export default function Toasts({ toasts, onDismiss }) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4 sm:inset-x-auto sm:right-6 sm:items-end"
    >
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
}
