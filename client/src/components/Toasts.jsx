import { useEffect } from 'react';
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react';

const TOAST_STYLES = {
  success: {
    icon: CircleCheck,
    tone: 'bg-green-50 text-green-600 border-green-100',
  },
  error: {
    icon: CircleAlert,
    tone: 'bg-red-50 text-red-600 border-red-100',
  },
  warning: {
    icon: TriangleAlert,
    tone: 'bg-yellow-50 text-yellow-700 border-yellow-100',
  },
  info: {
    icon: Info,
    tone: 'bg-blue-50 text-blue-600 border-blue-100',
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
      className={`animate-toast-in pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-[1.5rem] border bg-white/95 px-5 py-4 shadow-2xl shadow-slate-300/50 backdrop-blur-md ${styles.tone}`}
    >
      <Icon aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={2.5} />
      <p className="min-w-0 flex-1 break-words text-sm font-black text-slate-600">{toast.message}</p>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss"
        className="-mr-1 shrink-0 rounded-xl p-1.5 transition hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/10"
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
