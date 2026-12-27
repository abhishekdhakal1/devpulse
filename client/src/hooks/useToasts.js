import { useCallback, useRef, useState } from 'react';

// Small toast queue: newest last, capped at 4 visible toasts.
export function useToasts() {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const addToast = useCallback((toast) => {
    const id = (idRef.current += 1);
    const entry = {
      id,
      type: toast?.type ?? 'info',
      message: String(toast?.message ?? ''),
    };
    if (!entry.message) return id;
    setToasts((current) => [...current.slice(-3), entry]);
    return id;
  }, []);

  return { toasts, addToast, dismissToast };
}
