import { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, Info, X, XCircle } from 'lucide-react';

const ToastContext = createContext(null);

function ToastItem({ toast, onDismiss }) {
  const Icon =
    toast.type === 'error'
      ? XCircle
      : toast.type === 'warning'
        ? Info
        : CheckCircle2;

  return (
    <div
      role={toast.type === 'error' ? 'alert' : 'status'}
      className="flex w-full max-w-sm items-start gap-3 rounded-xl border border-warm-200 bg-white p-4 shadow-xl shadow-ink-950/10"
    >
      <Icon
        aria-hidden="true"
        size={18}
        className={
          toast.type === 'error'
            ? 'mt-0.5 shrink-0 text-rose-700'
            : toast.type === 'warning'
              ? 'mt-0.5 shrink-0 text-amber-700'
              : 'mt-0.5 shrink-0 text-teal-700'
        }
      />
      <p className="min-w-0 flex-1 text-sm leading-5 text-ink-800">
        {toast.message}
      </p>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
        className="-mr-1 -mt-1 flex size-7 shrink-0 items-center justify-center rounded-lg text-ink-500 outline-none transition hover:bg-warm-100 hover:text-ink-900 focus-visible:ring-2 focus-visible:ring-teal-700/40"
      >
        <X aria-hidden="true" size={15} />
      </button>
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const dismiss = useCallback(
    (id) => setToasts((current) => current.filter((toast) => toast.id !== id)),
    [],
  );
  const notify = useCallback(
    (message, type = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((current) => [...current, { id, message, type }]);
      window.setTimeout(() => dismiss(id), 4500);
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div
        aria-label="Notifications"
        className="pointer-events-none fixed bottom-4 right-4 z-[70] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 sm:bottom-6 sm:right-6"
      >
        {toasts.map((toast) => (
          <div className="pointer-events-auto" key={toast.id}>
            <ToastItem toast={toast} onDismiss={dismiss} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within a ToastProvider.');
  return context;
}
