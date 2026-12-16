import { useEffect } from 'react';
import { useUiStore, type Toast } from '../state/useUiStore';

const TOAST_LIFETIME_MS = 5000;

function ToastItem({ toast }: { toast: Toast }) {
  const dismiss = useUiStore((state) => state.dismissToast);

  useEffect(() => {
    const timer = window.setTimeout(() => dismiss(toast.id), TOAST_LIFETIME_MS);
    return () => window.clearTimeout(timer);
  }, [dismiss, toast.id]);

  return (
    <li className={`toast toast--${toast.kind}`}>
      <span>{toast.message}</span>
      <button
        type="button"
        className="toast__close"
        aria-label="Закрити сповіщення"
        onClick={() => dismiss(toast.id)}
      >
        ×
      </button>
    </li>
  );
}

export function ToastRegion() {
  const toasts = useUiStore((state) => state.toasts);

  return (
    <ul className="toast-region" aria-live="polite" aria-label="Сповіщення">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </ul>
  );
}
