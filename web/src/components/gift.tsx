import { useEffect, useRef, useState } from "react";
import { MEMBER_WISH_REVEAL } from "../../../shared/names";
import type { OpenDto } from "../../../shared/api-types";
import { ddmm, hhmm, vnParts } from "../../../shared/calendar";
import { GIFT_TYPE_META, isPlayableAudio, type GiftType } from "../../../shared/gift-types";
import { api, errorMessage } from "../lib/api";
import { copyText, selectNodeText } from "../lib/clipboard";
import { useMusic } from "../lib/music";
import { useToast } from "../lib/toast";
import { GIFT_ICON, Icon } from "./icons";
import { NightScene } from "./scene";
import { Badge, Banner, Button, cx, IconButton, Spinner, useModalBehavior } from "./ui";

export function GiftTypeBadge({ type, className }: { type: GiftType; className?: string }) {
  return (
    <Badge icon={GIFT_ICON[type]} className={cx(type === "wish" ? "bg-[#FFF1D2] text-[#7A5410]" : "bg-chip text-noel-700", className)}>
      {GIFT_TYPE_META[type].label}
    </Badge>
  );
}

/** CodeBox – mã voucher / thẻ (BR-022, BR-026) */
export function CodeBox({ code }: { code: string }) {
  const toast = useToast();
  const ref = useRef<HTMLSpanElement>(null);
  const copy = async () => {
    try {
      await copyText(code);
      toast("Đã sao chép mã", { icon: "check" });
    } catch {
      selectNodeText(ref.current);
      toast("Không sao chép tự động được – mã đã được chọn sẵn", { icon: "info" });
    }
  };
  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-semibold text-muted-600">Mã của bạn</span>
      <div className="flex items-center gap-3 rounded-2xl border-2 border-dashed border-noel-700 bg-snow-50 p-3">
        <span ref={ref} className="min-w-0 flex-1 font-mono text-xl font-bold tracking-wider break-all text-ink-900 select-all">
          {code}
        </span>
        <Button size="md" variant="secondary" icon="copy" onClick={copy}>
          Sao chép
        </Button>
      </div>
      <p className="flex items-start gap-1.5 text-sm text-muted-600">
        <Icon name="info" className="mt-0.5 size-4 shrink-0" />
        Hãy lưu lại mã này. Bạn vẫn xem lại được trong Lịch.
      </p>
    </div>
  );
}

// isPlayableAudio dùng chung với server (Giỏ quà) → shared/gift-types.ts
export { isPlayableAudio };

/** Nhãn lượt trên thẻ quà (CHG-022): "Lượt i / N" hoặc "Lượt thưởng"; null khi ngày đó chỉ có 1 quà (như R1) */
export function drawLabel(open: Pick<OpenDto, "drawNo" | "isBonus" | "drawsTotal" | "isMakeup">): string | null {
  if (open.drawsTotal <= 1) return null;
  if (open.isMakeup) return "Mở bù";
  return open.isBonus ? "Lượt thưởng" : `Lượt ${open.drawNo} / ${open.drawsTotal}`;
}

/** AnswerField – chưa trả lời / đã lưu / đã khóa (BR-023) */
export function AnswerField({ open, onSaved }: { open: OpenDto; onSaved: (o: OpenDto) => void }) {
  const toast = useToast();
  const [value, setValue] = useState(open.answer ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => setValue(open.answer ?? ""), [open.answer]);
  const saved = open.answer != null;
  const dirty = value.trim() !== (open.answer ?? "");

  if (open.answerLocked) {
    return (
      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold text-muted-600">Câu trả lời của bạn</span>
        <div className="min-h-16 rounded-input border border-line-400 bg-[#E8EEF5] px-4 py-3 whitespace-pre-line text-ink-900">
          {open.answer || <span className="text-muted-600">(Không trả lời)</span>}
        </div>
        <Badge icon="lock" className="self-start bg-[#E8EEF5] text-muted-600">
          Đã khóa sau 25/12 – chỉ xem
        </Badge>
      </div>
    );
  }

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      const res = await api<{ open: OpenDto }>(`/api/calendar/days/${open.day}/answer`, { method: "PUT", json: { answer: value, drawNo: open.drawNo } });
      onSaved(res.open);
      toast("Đã lưu câu trả lời", { icon: "check" });
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={`answer-${open.day}-${open.drawNo}`} className="text-sm font-semibold text-muted-600">
        Câu trả lời của bạn <span className="font-normal">(không bắt buộc)</span>
      </label>
      <textarea
        id={`answer-${open.day}-${open.drawNo}`}
        value={value}
        maxLength={500}
        onChange={(e) => setValue(e.target.value)}
        className="min-h-24 w-full rounded-input border border-line-400 px-4 py-3 text-base outline-none focus:border-2 focus:border-noel-700 focus:shadow-[0_0_0_4px_rgba(30,74,140,.18)]"
        placeholder="Viết câu trả lời…"
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        {saved && open.answeredAt ? (
          <Badge icon="check" className="bg-[#E6F4EA] text-success-700">
            Đã lưu lúc {hhmm(new Date(open.answeredAt))}
          </Badge>
        ) : (
          <span className="text-xs text-muted-600">{value.length}/500</span>
        )}
      </div>
      {error && <Banner tone="error">{error}</Banner>}
      <Button size="md" fullWidth onClick={save} loading={saving} loadingText="Đang lưu…" disabled={!dirty && saved}>
        {saved ? "Lưu thay đổi" : "Lưu câu trả lời"}
      </Button>
    </div>
  );
}

/** GiftCard – khung chung + 11 biến thể thân (COMPONENT_SPECIFICATION – GiftCard) */
export function GiftCard({
  open,
  onClose,
  onUpdate,
  preview,
  onNext,
  nextLabel,
  nextLoading,
  closeLabel = "Về lịch",
}: {
  open: OpenDto;
  onClose?: () => void;
  onUpdate?: (o: OpenDto) => void;
  /** Chữ trên nút đóng cuối thẻ (Lịch: "Về lịch", Giỏ quà: "Đóng") */
  closeLabel?: string;
  /** Xem trước trong form admin: không có hành động thật */
  preview?: boolean;
  /** Còn lượt → nút chính "Mở tiếp · còn N lượt" ở chân thẻ, đi thẳng OVL-001 (CHG-022) */
  onNext?: () => void;
  nextLabel?: string;
  nextLoading?: boolean;
}) {
  const g = open.gift;
  const music = useMusic();
  const isWish = g.type === "wish";
  const meta = GIFT_TYPE_META[g.type];
  const answerable = meta.answerable;
  const label = drawLabel(open);

  return (
    <article
      className={cx(
        "relative flex flex-col gap-4 rounded-card bg-white p-5 shadow-card md:p-6",
        isWish && "stitch border-[3px] border-star-400",
        isWish && g.giver && "md:w-[560px] md:max-w-full",
      )}
      aria-labelledby={`gift-title-${open.day}`}
    >
      <header className={cx("flex items-start justify-between gap-2", onClose && "md:pr-9")}>
        <GiftTypeBadge type={g.type} />
        <span className="flex flex-col items-end gap-1 text-sm font-medium text-muted-600">
          Quà ngày {ddmm(open.date)}
          {open.isMakeup ? (
            <span className="mk-badge">
              <Icon name="sparkle" className="size-[15px]" />
              Mở bù
            </span>
          ) : (
            label && (
              <Badge icon={open.isBonus ? "sparkle" : undefined} className={open.isBonus ? "bg-[#FFF1D2] text-[#7A5410]" : "bg-chip text-noel-700"}>
                {label}
              </Badge>
            )
          )}
        </span>
      </header>
      <h2 id={`gift-title-${open.day}`} className="font-display text-[32px] leading-[1.1] font-bold break-words text-red-500 md:text-[36px]">
        {g.title || meta.label}
      </h2>
      {open.isMakeup && (
        <p className="-mt-2 text-[13.5px] text-muted-600">
          {makeupLine(open.date, open.openedAt)}
        </p>
      )}

      {g.type === "joke" && <p className="text-[17px] leading-7 whitespace-pre-line text-ink-900">{g.content}</p>}

      {g.type === "meme" && (
        <div className="flex flex-col gap-2">
          {g.imageUrl ? (
            <a href={g.imageUrl} target="_blank" rel="noreferrer" title="Chạm để phóng to">
              <img src={g.imageUrl} alt={g.title} className="mx-auto max-h-[360px] w-auto max-w-full rounded-2xl object-contain lg:max-h-[420px]" />
            </a>
          ) : (
            <div className="flex h-40 items-center justify-center rounded-2xl bg-chip text-muted-600">Chưa có ảnh</div>
          )}
          {g.content && <p className="text-center text-[15px] whitespace-pre-line text-muted-600">{g.content}</p>}
        </div>
      )}

      {(g.type === "link" || g.type === "song") && (
        <div className="flex flex-col gap-3">
          {g.content && <p className="text-[17px] leading-7 whitespace-pre-line">{g.content}</p>}
          {g.type === "song" && g.url && isPlayableAudio(g.url) ? (
            <audio controls preload="none" src={g.url} onPlay={() => music.pause()} className="w-full" />
          ) : (
            <>
              <a
                href={preview ? undefined : g.url ?? undefined}
                target="_blank"
                rel="noreferrer"
                onClick={() => g.type === "song" && music.pause()}
                className="inline-flex h-[52px] items-center justify-center gap-2 rounded-btn border-2 border-noel-700 px-6 font-bold text-noel-700 hover:bg-chip"
              >
                <Icon name={g.type === "song" ? "music" : "external"} />
                {g.type === "song" ? "Nghe bài hát" : "Mở link"}
              </a>
              <p className="text-center text-xs text-muted-600">Mở tab mới · cần Internet</p>
            </>
          )}
        </div>
      )}

      {answerable && (
        <div className="flex flex-col gap-4">
          <p className="text-lg leading-7 font-semibold whitespace-pre-line text-ink-900">{g.content}</p>
          {preview ? (
            <div className="h-24 rounded-input border border-dashed border-line-400 p-3 text-sm text-muted-600">Ô trả lời của người trúng</div>
          ) : (
            <AnswerField open={open} onSaved={(o) => onUpdate?.(o)} />
          )}
          {g.type === "riddle" && open.answer != null && (
            <div className="flex flex-col gap-3">
              {g.solution && (
                <div className="rounded-2xl border-2 border-dashed border-star-400 bg-[#FFF8E6] p-4">
                  <p className="text-sm font-semibold text-muted-600">Đáp án</p>
                  <p className="mt-1 text-[17px] leading-7 font-semibold whitespace-pre-line text-ink-900">{g.solution}</p>
                </div>
              )}
              <p className="text-center text-[15px] leading-6 font-semibold text-noel-700">Dù đúng hay sai, chúc mừng bạn đã nhận được một tràng pháo tay 👏👏👏</p>
            </div>
          )}
          {g.type === "truth" && (
            <p className="flex items-center gap-1.5 text-sm text-muted-600">
              <Icon name="lock" className="size-4" />
              Chỉ ban tổ chức xem được câu trả lời
            </p>
          )}
        </div>
      )}

      {(g.type === "voucher" || g.type === "phone_card") && (
        <div className="flex flex-col gap-3">
          {g.content && <p className="text-[17px] leading-7 whitespace-pre-line">{g.content}</p>}
          {g.delivery === "code" ? (
            open.code ? (
              <CodeBox code={open.code} />
            ) : (
              <div className="rounded-2xl border-2 border-dashed border-noel-700 bg-snow-50 p-4 text-center font-mono text-lg text-muted-600">XXXX-XXXX</div>
            )
          ) : (
            <Banner tone="info">Liên hệ ban tổ chức để nhận quà.</Banner>
          )}
        </div>
      )}

      {isWish && g.giver && <GiverBox name={g.giver.name} content={g.content} />}

      {isWish && !g.giver && (
        <div className="flex flex-col items-center gap-3 py-2 text-center">
          <Icon name="star" className="size-14 text-star-400" />
          <p className="text-[17px] leading-7 whitespace-pre-line text-ink-900">{g.content}</p>
          <Badge icon="sparkle" className="bg-[#FFF1D2] text-[#7A5410]">
            Hiếm · mỗi người tối đa 1 thẻ
          </Badge>
        </div>
      )}

      {g.type === "present" && (
        <div className="flex flex-col gap-3">
          {g.imageUrl && (
            <a href={g.imageUrl} target="_blank" rel="noreferrer" title="Chạm để phóng to">
              <img src={g.imageUrl} alt={g.title} className="mx-auto max-h-[360px] w-auto max-w-full rounded-2xl object-contain lg:max-h-[420px]" />
            </a>
          )}
          {g.content && <p className="text-[17px] leading-7 whitespace-pre-line text-ink-900">{g.content}</p>}
        </div>
      )}

      {g.type === "luck" && (
        <div className="flex flex-col items-center gap-2 py-2 text-center">
          <Icon name="clover" className="size-12 text-success-700" />
          <p className="text-[17px] leading-7 whitespace-pre-line text-ink-900">{g.content}</p>
        </div>
      )}

      {onNext && (
        <Button icon="gift" fullWidth onClick={onNext} loading={nextLoading}>
          {nextLabel ?? "Mở tiếp"}
        </Button>
      )}
      {onClose && (
        <Button variant="ghost" size="md" onClick={onClose} className="self-center">
          {closeLabel}
        </Button>
      )}
    </article>
  );
}

/** CHG-030: "Thứ Bảy 05/12 · mở bù lúc hh:mm ngày 25/12 nhờ chuỗi chăm chỉ" */
function makeupLine(date: string, openedAt: string) {
  const wd = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"][new Date(`${date}T00:00:00Z`).getUTCDay()];
  const p = vnParts(new Date(openedAt));
  return `${wd} ${ddmm(date)} · mở bù lúc ${String(p.hour).padStart(2, "0")}:${String(p.minute).padStart(2, "0")} ngày 25/12 nhờ chuỗi chăm chỉ`;
}

/** CHG-029: thẻ ước của thành viên – lời hứa + người tặng (tên hiện tại) + hẹn công bố danh tính 25/12 */
function GiverBox({ name, content }: { name: string; content: string }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col items-center gap-2 py-1 text-center">
        <Icon name="star" className="size-12 text-star-400" />
        <p className="text-[17px] leading-7 whitespace-pre-line text-ink-900">{content}</p>
      </div>
      <div className="rounded-2xl border-2 border-dashed border-star-400 bg-[#FFF8E6] p-4">
        <p className="flex items-center gap-2 text-[15px] text-ink-900">
          <Icon name="user" className="size-5 shrink-0 text-[#7A5410]" />
          <span>
            Người tặng thẻ: <b className="break-words">{name}</b>
          </span>
        </p>
        <p className="mt-1.5 text-sm leading-6 text-muted-600">{MEMBER_WISH_REVEAL}</p>
      </div>
    </div>
  );
}

/** OVL-001: hộp quà rung → nắp bật → thẻ trồi (1,4 s); chạm bất kỳ để bỏ qua */
export function GiftOverlay({ onDone, reducedMotion }: { onDone: () => void; reducedMotion: boolean }) {
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  useEffect(() => {
    const t = setTimeout(() => doneRef.current(), reducedMotion ? 150 : 1400);
    return () => clearTimeout(t);
  }, [reducedMotion]);
  return (
    <button
      type="button"
      className="flex h-full min-h-[360px] w-full flex-col items-center justify-center gap-6 text-white"
      onClick={() => doneRef.current()}
      aria-label="Đang mở quà – chạm để bỏ qua"
    >
      <svg viewBox="0 0 200 220" className="h-56 w-52" aria-hidden>
        <g className="gift-card-rise">
          <rect x="52" y="40" width="96" height="120" rx="12" fill="#fff" />
          <path d="M100 70l6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2z" fill="#F2B84B" />
        </g>
        <g className="gift-box">
          <rect x="40" y="110" width="120" height="96" rx="8" fill="#D7353B" />
          <rect x="92" y="110" width="16" height="96" fill="#F2B84B" />
          <g className="gift-lid">
            <rect x="30" y="88" width="140" height="28" rx="6" fill="#E04A50" />
            <rect x="92" y="88" width="16" height="28" fill="#F2B84B" />
            <path d="M100 88c-10-22-38-24-34-8 2 8 20 8 34 8zM100 88c10-22 38-24 34-8-2 8-20 8-34 8z" fill="none" stroke="#F2B84B" strokeWidth="6" strokeLinejoin="round" />
          </g>
        </g>
      </svg>
      <span className="text-sm text-muted-dark">Chạm để bỏ qua</span>
    </button>
  );
}

/** Trạng thái lớp phủ xem / mở quà (SCR-005, SCR-006) – dùng ở Lịch và Giỏ quà */
export type GiftViewState = {
  day: number;
  animating: boolean;
  data: OpenDto | null;
  error: string | null;
  loading: boolean;
};

/** SCR-005 / SCR-006 – overlay toàn màn (mobile) / modal 520 (desktop) */
export function GiftModal({
  overlay,
  onClose,
  onRetry,
  onUpdate,
  onAnimDone,
  reduced,
  closeLabel,
}: {
  overlay: GiftViewState | null;
  onClose: () => void;
  onRetry: () => void;
  onUpdate: (o: OpenDto) => void;
  onAnimDone: () => void;
  reduced: boolean;
  closeLabel?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useModalBehavior(!!overlay, ref, onClose);
  if (!overlay) return null;
  const showAnim = overlay.animating;
  return (
    <div className="fixed inset-0 z-[70] flex items-stretch justify-center md:items-center md:p-6">
      <div className="anim-fade absolute inset-0 bg-night-900 md:bg-[rgba(14,39,71,.78)]" onClick={onClose} aria-hidden />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={`Quà ngày ${String(overlay.day).padStart(2, "0")}/12`}
        className="on-dark relative isolate flex w-full flex-col overflow-y-auto px-4 pt-16 pb-8 md:max-h-[90dvh] md:w-[520px] md:rounded-card md:px-0 md:pt-0 md:pb-0"
      >
        <div className="md:hidden">
          <NightScene ground={false} className="fixed" />
        </div>
        <IconButton icon="close" label="Đóng" surface="dark" onClick={onClose} className="fixed top-4 right-4 z-10 bg-white/10 md:absolute md:top-3 md:right-3 md:bg-black/20" />
        {showAnim ? (
          <GiftOverlay reducedMotion={reduced} onDone={onAnimDone} />
        ) : overlay.loading ? (
          <div className="flex min-h-[320px] items-center justify-center rounded-card md:bg-white">
            <Spinner className="size-10 text-star-400 md:text-noel-700" />
          </div>
        ) : overlay.error ? (
          <div className="flex flex-col gap-4 rounded-card bg-white p-6">
            <Banner tone="error" action={{ label: "Thử lại", onClick: onRetry }}>
              Không mở được quà. Quà chưa được tạo, bạn có thể thử lại.
              <span className="mt-1 block text-sm opacity-80">{overlay.error}</span>
            </Banner>
            <Button variant="ghost" size="md" onClick={onClose}>
              {closeLabel ?? "Về lịch"}
            </Button>
          </div>
        ) : overlay.data ? (
          <div className="anim-rise">
            {!overlay.animating && overlay.data && <OpenedMeta open={overlay.data} />}
            <GiftCard open={overlay.data} onClose={onClose} onUpdate={onUpdate} closeLabel={closeLabel} />
          </div>
        ) : null}
      </div>
    </div>
  );
}

function OpenedMeta({ open }: { open: OpenDto }) {
  const d = new Date(open.openedAt);
  const p = vnParts(d);
  return (
    <p className="mb-3 text-center text-sm text-muted-dark md:hidden">
      Quà ngày {ddmm(open.date)} · mở lúc {String(p.hour).padStart(2, "0")}:{String(p.minute).padStart(2, "0")}
    </p>
  );
}

