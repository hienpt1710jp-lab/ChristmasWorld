import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { Icon, type IconName } from "../components/icons";

interface ToastItem {
  id: number;
  message: string;
  icon?: IconName;
  action?: { label: string; onClick: () => void };
}

type ShowToast = (message: string, opts?: { icon?: ToastItem["icon"]; action?: ToastItem["action"]; duration?: number }) => void;

const ToastCtx = createContext<ShowToast>(() => {});

export function useToast() {
  return useContext(ToastCtx);
}

/** Toast: role="status"; 2,5 s (có hành động: 5 s); mobile đáy-giữa, desktop đáy-phải */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const seq = useRef(0);

  const show = useCallback<ShowToast>((message, opts = {}) => {
    const id = ++seq.current;
    setItems((xs) => [...xs.slice(-2), { id, message, icon: opts.icon, action: opts.action }]);
    const duration = opts.duration ?? (opts.action ? 5000 : 2500);
    setTimeout(() => setItems((xs) => xs.filter((t) => t.id !== id)), duration);
  }, []);

  return (
    <ToastCtx.Provider value={show}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-24 z-[100] flex flex-col items-center gap-2 px-4 lg:inset-x-auto lg:right-8 lg:bottom-16 lg:items-end"
        role="status"
        aria-live="polite"
      >
        {items.map((t) => (
          <div
            key={t.id}
            className="anim-rise pointer-events-auto flex max-w-[420px] items-center gap-3 rounded-2xl bg-ink-900 px-4 py-3 text-[15px] text-white shadow-dialog"
          >
            {t.icon && <Icon name={t.icon} className="size-5 shrink-0 text-star-400" />}
            <span>{t.message}</span>
            {t.action && (
              <button
                className="ml-1 shrink-0 rounded-lg px-2 py-1 font-semibold text-star-400 underline-offset-2 hover:underline"
                onClick={() => {
                  t.action!.onClick();
                  setItems((xs) => xs.filter((x) => x.id !== t.id));
                }}
              >
                {t.action.label}
              </button>
            )}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
