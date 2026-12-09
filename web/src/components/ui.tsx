import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from "react";
import { createPortal } from "react-dom";
import { Icon, type IconName } from "./icons";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
export { cx };

// ---------------- Button ----------------
type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  surface?: "light" | "dark";
  size?: "lg" | "md" | "sm";
  icon?: IconName;
  loading?: boolean;
  loadingText?: string;
  fullWidth?: boolean;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", surface = "light", size = "lg", icon, loading, loadingText, fullWidth, className, children, disabled, ...rest },
  ref,
) {
  const base =
    "relative inline-flex items-center justify-center gap-2 font-bold transition-[transform,box-shadow,background-color,filter] duration-[120ms] ease-out select-none disabled:opacity-55 disabled:shadow-none";
  const sizes = {
    lg: "h-[52px] lg:h-14 px-6 text-base rounded-btn",
    md: "h-11 px-4 text-[15px] rounded-[14px]",
    sm: "h-9 px-3 text-sm rounded-xl",
  }[size];
  const press = "enabled:active:translate-y-[2px] enabled:active:shadow-none";
  const variants = {
    primary:
      surface === "dark"
        ? `bg-star-400 text-[#1B1405] shadow-press-star enabled:hover:brightness-105 ${press}`
        : `bg-red-500 text-white shadow-press-red enabled:hover:brightness-110 ${press}`,
    secondary:
      surface === "dark"
        ? "border-2 border-white/90 text-white enabled:hover:bg-white/10"
        : "border-2 border-noel-700 text-noel-700 bg-white enabled:hover:bg-chip",
    ghost: surface === "dark" ? "text-white enabled:hover:bg-white/10" : "text-noel-700 enabled:hover:bg-chip",
    danger: `bg-error-700 text-white shadow-[0_4px_0_#6e1a1d] enabled:hover:brightness-110 ${press}`,
  }[variant];
  return (
    <button ref={ref} className={cx(base, sizes, variants, fullWidth && "w-full", className)} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading ? <Spinner className="size-5" /> : icon ? <Icon name={icon} className="size-5" /> : null}
      <span>{loading && loadingText ? loadingText : children}</span>
    </button>
  );
});

export function IconButton({
  icon,
  label,
  className,
  surface = "light",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { icon: IconName; label: string; surface?: "light" | "dark" }) {
  return (
    <button
      aria-label={label}
      title={label}
      className={cx(
        "inline-flex size-11 shrink-0 items-center justify-center rounded-xl transition-colors disabled:opacity-40",
        surface === "dark" ? "text-white hover:bg-white/10" : "text-noel-700 hover:bg-chip",
        className,
      )}
      {...rest}
    >
      <Icon name={icon} className="size-5" />
    </button>
  );
}

export function Spinner({ className = "size-5" }: { className?: string }) {
  return (
    <svg className={cx("animate-spin", className)} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

// ---------------- Fields ----------------
interface FieldShell {
  label: string;
  helper?: ReactNode;
  error?: string;
  counter?: string;
}

function FieldWrap({ id, label, helper, error, counter, children }: FieldShell & { id: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-[15px] font-semibold text-ink-900">
          {label}
        </label>
        {counter && <span className="text-xs font-medium text-muted-600">{counter}</span>}
      </div>
      {children}
      {error ? (
        <p id={`${id}-err`} className="flex items-start gap-1.5 text-sm font-medium text-error-700">
          <Icon name="error" className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      ) : helper ? (
        <p id={`${id}-help`} className="text-sm text-muted-600">
          {helper}
        </p>
      ) : null}
    </div>
  );
}

const inputCls = (error?: string, readOnly?: boolean) =>
  cx(
    "w-full rounded-input border bg-white px-4 text-base text-ink-900 placeholder:text-[#5E6F86] outline-none transition-shadow",
    "focus:border-2 focus:border-noel-700 focus:shadow-[0_0_0_4px_rgba(30,74,140,.18)]",
    error ? "border-2 border-error-700" : "border-line-400",
    readOnly && "bg-[#E8EEF5] text-muted-600",
  );

type TextFieldProps = FieldShell & InputHTMLAttributes<HTMLInputElement>;

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField({ label, helper, error, counter, className, ...rest }, ref) {
  const id = useId();
  return (
    <FieldWrap id={id} label={label} helper={helper} error={error} counter={counter}>
      <input
        ref={ref}
        id={id}
        className={cx(inputCls(error, rest.readOnly), "h-[52px]", className)}
        aria-invalid={!!error || undefined}
        aria-describedby={error ? `${id}-err` : helper ? `${id}-help` : undefined}
        {...rest}
      />
    </FieldWrap>
  );
});

export const PasswordField = forwardRef<HTMLInputElement, TextFieldProps>(function PasswordField({ label, helper, error, className, ...rest }, ref) {
  const id = useId();
  const [show, setShow] = useState(false);
  return (
    <FieldWrap id={id} label={label} helper={helper} error={error}>
      <div className="relative">
        <input
          ref={ref}
          id={id}
          type={show ? "text" : "password"}
          className={cx(inputCls(error), "h-[52px] pr-14", className)}
          aria-invalid={!!error || undefined}
          aria-describedby={error ? `${id}-err` : helper ? `${id}-help` : undefined}
          {...rest}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          className="absolute top-1/2 right-1 flex size-11 -translate-y-1/2 items-center justify-center rounded-xl text-muted-600 hover:bg-chip"
          aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
        >
          <Icon name={show ? "eye-off" : "eye"} />
        </button>
      </div>
    </FieldWrap>
  );
});

type TextAreaProps = FieldShell & TextareaHTMLAttributes<HTMLTextAreaElement>;

export function TextArea({ label, helper, error, counter, className, ...rest }: TextAreaProps) {
  const id = useId();
  const len = typeof rest.value === "string" ? rest.value.length : 0;
  return (
    <FieldWrap id={id} label={label} helper={helper} error={error} counter={counter ?? (rest.maxLength ? `${len}/${rest.maxLength}` : undefined)}>
      <textarea
        id={id}
        className={cx(inputCls(error, rest.readOnly), "min-h-28 py-3 leading-6", className)}
        aria-invalid={!!error || undefined}
        aria-describedby={error ? `${id}-err` : helper ? `${id}-help` : undefined}
        {...rest}
      />
    </FieldWrap>
  );
}

export function SelectField({
  label,
  error,
  helper,
  options,
  ...rest
}: FieldShell & InputHTMLAttributes<HTMLSelectElement> & { options: { value: string; label: string; disabled?: boolean }[] }) {
  const id = useId();
  return (
    <FieldWrap id={id} label={label} helper={helper} error={error}>
      <select id={id} className={cx(inputCls(error), "h-[52px] appearance-auto")} {...(rest as object)}>
        {options.map((o) => (
          <option key={o.value} value={o.value} disabled={o.disabled}>
            {o.label}
          </option>
        ))}
      </select>
    </FieldWrap>
  );
}

// ---------------- SegmentedControl ----------------
export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  disabled,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T | null;
  onChange: (v: T) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[15px] font-semibold text-ink-900">{label}</span>
      <div role="radiogroup" aria-label={label} className="inline-flex w-full gap-1 rounded-input border border-line-400 bg-white p-1">
        {options.map((o) => {
          const on = o.value === value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={on}
              disabled={disabled}
              onClick={() => onChange(o.value)}
              className={cx(
                "h-11 flex-1 rounded-[9px] px-3 text-[15px] font-semibold transition-colors",
                on ? "bg-noel-700 text-white" : "text-ink-900 hover:bg-chip",
              )}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ---------------- Banner ----------------
const bannerTone = {
  info: { cls: "bg-[#E8EEF8] text-noel-700 border-noel-700/25", icon: "info" },
  warn: { cls: "bg-[#FFF4DC] text-[#6B4A0B] border-star-400", icon: "warn" },
  error: { cls: "bg-[#FBE9EA] text-error-700 border-error-700/40", icon: "error" },
  success: { cls: "bg-[#E6F4EA] text-success-700 border-success-700/30", icon: "check" },
} as const;

export function Banner({
  tone = "info",
  children,
  action,
  className,
}: {
  tone?: keyof typeof bannerTone;
  children: ReactNode;
  action?: { label: string; onClick: () => void };
  className?: string;
}) {
  const t = bannerTone[tone];
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cx("grid grid-cols-[auto_1fr] items-start gap-x-3 gap-y-1 rounded-2xl border px-4 py-3 text-[15px]", action && "sm:grid-cols-[auto_1fr_auto]", t.cls, className)}
    >
      <Icon name={t.icon} className="mt-0.5 size-5 shrink-0" />
      <div className="min-w-0 leading-6">{children}</div>
      {action && (
        <button
          className="col-start-2 -ml-2 justify-self-start rounded-lg px-2 py-0.5 font-bold underline underline-offset-2 sm:col-start-3 sm:ml-0 sm:justify-self-end"
          onClick={action.onClick}
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

// ---------------- Avatar ----------------
export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  const s = parts.length === 1 ? parts[0].slice(0, 2) : parts[0][0] + parts[parts.length - 1][0];
  return s.toUpperCase();
}

export function Avatar({ src, name, size = 36, className }: { src?: string | null; name: string; size?: number; className?: string }) {
  const [failed, setFailed] = useState(false);
  const style = { width: size, height: size, fontSize: Math.max(11, size * 0.38) };
  if (src && !failed) {
    return <img src={src} alt={name} style={style} className={cx("shrink-0 rounded-full object-cover", className)} onError={() => setFailed(true)} />;
  }
  return (
    <span style={style} className={cx("inline-flex shrink-0 items-center justify-center rounded-full bg-red-500 font-bold text-white", className)} aria-label={name}>
      {initials(name)}
    </span>
  );
}

// ---------------- Badge ----------------
export function Badge({ children, icon, className }: { children: ReactNode; icon?: IconName; className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap", className ?? "bg-chip text-noel-700")}>
      {icon && <Icon name={icon} className="size-3.5" />}
      {children}
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx("animate-pulse rounded-xl bg-current/10", className)} aria-hidden />;
}

// ---------------- Dialog / BottomSheet ----------------
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/** ≤ 767: bottom sheet có tay nắm; ≥ 768: dialog giữa màn (max 480). Bẫy focus, Esc đóng, trả focus. */
export function Dialog({
  open,
  onClose,
  title,
  children,
  footer,
  wide,
  dismissable = true,
  labelledBy,
  className,
}: {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
  dismissable?: boolean;
  labelledBy?: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useModalBehavior(open, ref, dismissable ? onClose : undefined);
  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-end justify-center md:items-center md:p-6">
      <div className="anim-fade absolute inset-0 bg-[rgba(10,22,42,.6)]" onClick={dismissable ? onClose : undefined} aria-hidden />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy ?? (title ? titleId : undefined)}
        className={cx(
          "anim-sheet md:anim-rise relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[28px] bg-white shadow-dialog md:rounded-card",
          wide ? "md:max-w-[980px]" : "md:max-w-[480px]",
          className,
        )}
      >
        <div className="mx-auto mt-2.5 h-1.5 w-11 shrink-0 rounded-full bg-line-400/50 md:hidden" aria-hidden />
        {title && (
          <div className="flex items-start justify-between gap-3 px-6 pt-4 md:pt-6">
            <h2 id={titleId} className="text-xl leading-7 font-bold text-ink-900">
              {title}
            </h2>
            {dismissable && <IconButton icon="close" label="Đóng" onClick={onClose} className="-mt-1.5 -mr-2" />}
          </div>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">{children}</div>
        {footer && <div className="flex flex-col-reverse gap-3 border-t border-[#E3EAF3] px-6 py-4 md:flex-row md:justify-end">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

export function useModalBehavior(open: boolean, ref: React.RefObject<HTMLElement | null>, onClose?: () => void) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => {
      const el = ref.current;
      const first = el?.querySelector<HTMLElement>("[data-autofocus]") ?? el?.querySelector<HTMLElement>(FOCUSABLE);
      first?.focus();
    }, 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && onCloseRef.current) {
        e.stopPropagation();
        onCloseRef.current();
      }
      if (e.key === "Tab" && ref.current) {
        const items = [...ref.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((x) => x.offsetParent !== null);
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      prev?.focus?.();
    };
  }, [open, ref]);
}

export function EmptyState({ icon = "gift", title, children, action }: { icon?: IconName; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-chip text-noel-700">
        <Icon name={icon} className="size-8" />
      </span>
      <h3 className="text-lg font-bold text-ink-900">{title}</h3>
      {children && <p className="max-w-sm text-[15px] text-muted-600">{children}</p>}
      {action}
    </div>
  );
}
