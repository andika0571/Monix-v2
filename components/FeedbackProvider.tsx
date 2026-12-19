import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

interface ToastItem {
  id: number;
  message: string;
  variant: ToastVariant;
}

export interface ConfirmOptions {
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

interface FeedbackContextValue {
  toast: (message: string, variant?: ToastVariant) => void;
  confirm: (options: ConfirmOptions) => Promise<boolean>;
}

const FeedbackContext = createContext<FeedbackContextValue | null>(null);

export const useFeedback = (): FeedbackContextValue => {
  const ctx = useContext(FeedbackContext);
  if (!ctx) {
    throw new Error('useFeedback must be used within a FeedbackProvider');
  }
  return ctx;
};

export const FeedbackProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmState, setConfirmState] = useState<(ConfirmOptions & { open: boolean }) | null>(null);
  const resolverRef = useRef<((value: boolean) => void) | null>(null);
  const idCounterRef = useRef(0);
  const timersRef = useRef<Map<number, number>>(new Map());

  const dismissToast = useCallback((id: number) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback((message: string, variant: ToastVariant = 'info') => {
    const id = ++idCounterRef.current;
    setToasts((prev) => [...prev, { id, message, variant }]);
    const timer = window.setTimeout(() => {
      dismissToast(id);
    }, 3500);
    timersRef.current.set(id, timer);
  }, [dismissToast]);

  const confirm = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      if (resolverRef.current) {
        resolverRef.current(false);
      }
      resolverRef.current = resolve;
      setConfirmState({ ...options, open: true });
    });
  }, []);

  const handleConfirmClose = useCallback((accepted: boolean) => {
    if (resolverRef.current) {
      resolverRef.current(accepted);
      resolverRef.current = null;
    }
    setConfirmState(null);
  }, []);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((timer) => window.clearTimeout(timer));
      timersRef.current.clear();
      if (resolverRef.current) {
        resolverRef.current(false);
        resolverRef.current = null;
      }
    };
  }, []);

  const variantStyles: Record<ToastVariant, { container: string; icon: React.ReactNode }> = {
    success: {
      container: 'bg-white dark:bg-slate-800 border-emerald-200 dark:border-emerald-800 text-slate-800 dark:text-slate-100',
      icon: <CheckCircle2 size={18} className="text-emerald-500 shrink-0" />,
    },
    error: {
      container: 'bg-white dark:bg-slate-800 border-red-200 dark:border-red-800 text-slate-800 dark:text-slate-100',
      icon: <XCircle size={18} className="text-red-500 shrink-0" />,
    },
    warning: {
      container: 'bg-white dark:bg-slate-800 border-amber-200 dark:border-amber-800 text-slate-800 dark:text-slate-100',
      icon: <AlertTriangle size={18} className="text-amber-500 shrink-0" />,
    },
    info: {
      container: 'bg-white dark:bg-slate-800 border-blue-200 dark:border-blue-800 text-slate-800 dark:text-slate-100',
      icon: <Info size={18} className="text-blue-500 shrink-0" />,
    },
  };

  return (
    <FeedbackContext.Provider value={{ toast, confirm }}>
      {children}

      {/* Toast Container */}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 w-full max-w-sm pointer-events-none px-4 sm:px-0">
        {toasts.map((item) => {
          const style = variantStyles[item.variant];
          return (
            <div
              key={item.id}
              role="status"
              aria-live="polite"
              className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl border shadow-xl text-sm animate-in slide-in-from-right fade-in duration-200 ${style.container}`}
            >
              {style.icon}
              <p className="flex-1 font-medium leading-snug">{item.message}</p>
              <button
                type="button"
                onClick={() => dismissToast(item.id)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
                aria-label="Dismiss notification"
              >
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>

      {/* Custom Confirm Modal */}
      {confirmState?.open && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => handleConfirmClose(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            className="relative bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-gray-100 dark:border-slate-700 w-full max-w-sm overflow-hidden animate-in fade-in zoom-in duration-200"
          >
            <div className="p-6">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 ${
                confirmState.destructive
                  ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'
                  : 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400'
              }`}>
                <AlertTriangle size={24} />
              </div>
              <h3 className="text-lg font-bold text-center text-slate-900 dark:text-white mb-1">
                {confirmState.title || 'Confirm Action'}
              </h3>
              <p className="text-center text-sm text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
                {confirmState.message}
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => handleConfirmClose(false)}
                  className="flex-1 py-2.5 text-slate-600 dark:text-slate-300 font-medium bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-lg transition text-sm"
                >
                  {confirmState.cancelLabel || 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={() => handleConfirmClose(true)}
                  className={`flex-1 py-2.5 text-white font-bold rounded-lg transition shadow-lg text-sm ${
                    confirmState.destructive
                      ? 'bg-red-600 hover:bg-red-700 shadow-red-500/20'
                      : 'bg-brand-600 hover:bg-brand-700 shadow-brand-500/20'
                  }`}
                >
                  {confirmState.confirmLabel || 'Confirm'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </FeedbackContext.Provider>
  );
};
