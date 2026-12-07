import { useEffect, useId, useRef, useState } from "react";
import { TAG_MAX, TAGS } from "../../../shared/tags";
import { Icon } from "./icons";
import { Avatar, Button, cx } from "./ui";

/** TagChipGroup – chọn tối đa 5 sở thích, không bắt buộc (BR-005, BR-007) */
export function TagChipGroup({ value, onChange, error }: { value: string[]; onChange: (v: string[]) => void; error?: string }) {
  const id = useId();
  const full = value.length >= TAG_MAX;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <span id={id} className="text-[15px] font-semibold text-ink-900">
          Sở thích (tối đa 5, không bắt buộc)
        </span>
        <span className="text-sm font-semibold text-noel-700" aria-live="polite">
          {value.length}/{TAG_MAX}
        </span>
      </div>
      <div role="group" aria-labelledby={id} className="flex flex-wrap gap-2">
        {TAGS.map((t) => {
          const on = value.includes(t.code);
          const disabled = !on && full;
          return (
            <button
              key={t.code}
              type="button"
              aria-pressed={on}
              disabled={disabled}
              title={t.example}
              onClick={() => onChange(on ? value.filter((c) => c !== t.code) : [...value, t.code])}
              className={cx(
                "inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-left text-[15px] font-medium transition-colors duration-[120ms]",
                on ? "border-noel-700 bg-noel-700 text-white" : "border-line-400 bg-white text-ink-900 hover:bg-chip",
                disabled && "opacity-45",
              )}
            >
              {on && <Icon name="check" className="size-4" strokeWidth={2.6} />}
              {t.label}
            </button>
          );
        })}
      </div>
      {error && (
        <p className="flex items-center gap-1.5 text-sm font-medium text-error-700">
          <Icon name="error" className="size-4" />
          {error}
        </p>
      )}
    </div>
  );
}

const MAX = 5 * 1024 * 1024;
export const AVATAR_ERROR = "Ảnh phải là JPG hoặc PNG và nhỏ hơn 5 MB.";

/** AvatarUpload – xem trước tròn (server cắt vuông giữa), "Chụp ảnh" / "Chọn từ máy" */
export function AvatarUpload({
  file,
  currentUrl,
  name,
  onChange,
  error,
  size = 168,
}: {
  file: File | null;
  currentUrl?: string | null;
  name: string;
  onChange: (f: File | null, error?: string) => void;
  error?: string;
  size?: number;
}) {
  const cam = useRef<HTMLInputElement>(null);
  const pick = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const u = URL.createObjectURL(file);
    setPreview(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  const handle = (f: File | undefined) => {
    if (!f) return;
    if (!["image/jpeg", "image/png"].includes(f.type) || f.size > MAX) {
      onChange(null, AVATAR_ERROR);
      return;
    }
    onChange(f);
  };
  const src = preview ?? currentUrl ?? null;
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative rounded-full border-4 border-white shadow-card" style={{ width: size, height: size }}>
        {src ? (
          <img src={src} alt="Ảnh đại diện" className="size-full rounded-full object-cover" />
        ) : name.trim() ? (
          <Avatar name={name} size={size - 8} />
        ) : (
          <span className="flex size-full items-center justify-center rounded-full bg-chip text-noel-700">
            <Icon name="user" className="size-1/2" strokeWidth={1.5} />
          </span>
        )}
      </div>
      <div className="flex w-full flex-wrap justify-center gap-3">
        <Button type="button" variant="secondary" size="md" icon="camera" onClick={() => cam.current?.click()}>
          Chụp ảnh
        </Button>
        <Button type="button" variant="secondary" size="md" icon="image" onClick={() => pick.current?.click()}>
          Chọn từ máy
        </Button>
      </div>
      <input ref={cam} type="file" accept="image/jpeg,image/png" capture="user" className="sr-only" tabIndex={-1} onChange={(e) => handle(e.target.files?.[0])} />
      <input ref={pick} type="file" accept="image/jpeg,image/png" className="sr-only" tabIndex={-1} onChange={(e) => handle(e.target.files?.[0])} />
      {error ? (
        <p className="flex items-center gap-1.5 text-sm font-medium text-error-700" role="alert">
          <Icon name="error" className="size-4" />
          {error}
        </p>
      ) : (
        <p className="text-sm text-muted-600">JPG hoặc PNG, tối đa 5 MB.</p>
      )}
    </div>
  );
}
