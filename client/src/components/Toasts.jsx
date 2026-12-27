import { useEffect } from 'react';
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react';

const TOAST_STYLES = {
  success: {
    icon: CircleCheck,
    tone: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  },
  error: {
    icon: CircleAlert,
    tone: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
  },
  warning: {
    icon: TriangleAlert,
    tone: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  },
  info: {
    icon: Info,
    tone: 'border-sky-500/30 bg-sky-500/10 text-sky-300',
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
      className={`animate-toast-in pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border bg-slate-950/95 px-4 py-3 shadow-xl shadow-black/50 backdrop-blur-md ${styles.tone}`}
    >
      <Icon aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
      <p className="min-w-0 flex-1 break-words text-sm leading-5 text-slate-100">{toast.message}</p>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
        className="-mr-1 shrink-0 rounded-md p-1 text-slate-400 transition hover:bg-white/10 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70"
      >
        <X aria-hidden="true" className="h-3.5 w-3.5" />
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
