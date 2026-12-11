// CHG-030: Chuỗi chăm chỉ 14 → 24/12 & mở bù cuối tuần – StreakDots, StreakCard (desktop), StreakChip (mobile), StreakDialog (DLG-012).
import type { MakeupDto, StreakDto } from "../../../shared/api-types";
import { ddmm } from "../../../shared/calendar";
import { Icon } from "./icons";
import { Button, cx, Dialog } from "./ui";

const WD = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
const WD_LONG = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
const weekday = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay();
const dayNum = (date: string) => Number(date.slice(8, 10));
export const weekdayLong = (date: string) => WD_LONG[weekday(date)];

const STATE_TEXT = { done: "đã bốc", today: "hôm nay, chưa bốc", miss: "không bốc – đứt chuỗi", upcoming: "chưa đến" } as const;

function StreakIcon({ className }: { className?: string }) {
  return (
    <span className={cx("sk-ic", className)} aria-hidden>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3.5" y="5" width="17" height="15" rx="2" />
        <path d="M3.5 10h17M8 3v4M16 3v4M9 15l2 2 4-4" />
      </svg>
    </span>
  );
}

export function StreakDots({ streak, mini }: { streak: StreakDto; mini?: boolean }) {
  const gapAfter = streak.days.findIndex((d, i) => i + 1 < streak.days.length && dayNum(streak.days[i + 1].date) - dayNum(d.date) > 1);
  if (mini)
    return (
      <span className="sk-mini" aria-hidden>
        {streak.days.map((d, i) => (
          <span key={d.date} className={cx("sk-md", d.state, i === gapAfter && "gap")} />
        ))}
      </span>
    );
  return (
    <ol className="sk-dots" aria-label="Các ngày làm việc 14 → 24/12">
      {streak.days.map((d, i) => (
        <li key={d.date} className={cx(i === gapAfter && "gap")} aria-label={`${WD[weekday(d.date)]} ${ddmm(d.date)}: ${STATE_TEXT[d.state]}`}>
          <span className={cx("sk-dot", d.state)}>
            {d.state === "done" ? (
              <Icon name="check" className="size-[60%]" strokeWidth={3} />
            ) : d.state === "miss" ? (
              <Icon name="close" className="size-[55%]" strokeWidth={3} />
            ) : null}
          </span>
          <span className="sk-dn">{dayNum(d.date)}</span>
          {i === gapAfter && (
            <span className="sk-we" aria-hidden>
              T7·CN
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}

/** Câu trạng thái chuỗi (SCR-004 "Nội dung chữ") */
export function streakText(s: StreakDto, makeup?: MakeupDto, withTail = true) {
  const today = s.days.find((d) => d.state === "today");
  if (s.status === "upcoming")
    return (
      <>
        Bắt đầu từ thứ Hai <b>{ddmm(s.days[0].date)}</b>: mỗi ngày làm việc bốc ít nhất 1 lượt.
      </>
    );
  if (s.status === "broken")
    return (
      <>
        Chuỗi đứt ngày <b>{ddmm(s.brokenOn!)}</b> – lần này không mở bù được. Quà mỗi ngày vẫn chờ bạn!
      </>
    );
  if (s.status === "complete") {
    const n = makeup?.days.length ?? 0;
    if (!n) return <>Đủ 9/9! Bạn không lỡ cuối tuần nào – siêng quá!</>;
    return (
      <>
        Đủ {s.required}/{s.required}! Đúng <b>11:11 ngày 25/12</b> mở bù <b>{n}</b> quà cuối tuần đã lỡ
        {withTail ? ` (${makeup!.days.map((d) => ddmm(d.date).slice(0, 2)).join(", ")}/12)` : ""}.
      </>
    );
  }
  if (today)
    return (
      <>
        Hôm nay chưa bốc – giữ chuỗi bằng 1 lượt trước <b>23:59</b> nhé.
      </>
    );
  const next = s.days.find((d) => d.state === "upcoming");
  if (!next) return <>Giữ chuỗi tốt lắm!</>;
  const gap = dayNum(next.date) - dayNum(s.days.find((d) => d.state === "done" && d.date < next.date)?.date ?? next.date);
  return (
    <>
      Giữ chuỗi tốt lắm! Hẹn {WD_LONG[weekday(next.date)].toLowerCase()} <b>{ddmm(next.date)}</b>
      {gap > 1 ? " – thứ Bảy, Chủ nhật không bắt buộc." : "."}
    </>
  );
}

/** Thẻ "Chuỗi chăm chỉ" – cột trái màn Lịch (desktop) */
export function StreakCard({ streak, makeup, onDetails }: { streak: StreakDto; makeup?: MakeupDto; onDetails: () => void }) {
  return (
    <section className={cx("sk-card", streak.status === "complete" && "full")} aria-labelledby="sk-h" onClick={onDetails}>
      <div className="sk-head">
        <StreakIcon />
        <div className="min-w-0 flex-1">
          <h2 id="sk-h" className="text-base font-bold text-white">
            Chuỗi chăm chỉ
          </h2>
          <p className="text-[12.5px] text-muted-dark">Ngày làm việc 14 → 24/12</p>
        </div>
        <span className="sk-num">
          {streak.done}
          <small>/{streak.required}</small>
        </span>
        <button
          type="button"
          className="sk-more"
          aria-haspopup="dialog"
          aria-label="Xem chi tiết Chuỗi chăm chỉ"
          onClick={(e) => {
            e.stopPropagation();
            onDetails();
          }}
        >
          <Icon name="chevron-right" className="size-5" />
        </button>
      </div>
      <StreakDots streak={streak} />
      <p className="sk-txt">{streakText(streak, makeup)}</p>
    </section>
  );
}

/** Chip chuỗi – mobile, cuối dòng "Event đổi quà 25/12" */
export function StreakChip({ streak, makeup, onClick }: { streak: StreakDto; makeup?: MakeupDto; onClick: () => void }) {
  const left = makeup?.days.filter((d) => !d.opened).length ?? 0;
  const xmas = makeup && makeup.status !== "none" && makeup.days.length > 0 && (makeup.status === "wait" || makeup.status === "open");
  const text = xmas
    ? makeup!.status === "wait"
      ? "Mở bù 11:11"
      : left > 0
        ? `Mở bù · còn ${left}`
        : "Đã mở bù"
    : streak.status === "upcoming"
      ? "Từ 14/12"
      : streak.status === "broken"
        ? "Đứt chuỗi"
        : `${streak.done}/${streak.required}`;
  const gold = streak.status === "complete";
  return (
    <button type="button" className={cx("sk-chip", gold && "gold")} aria-haspopup="dialog" aria-label={`Chuỗi chăm chỉ: ${text}. Xem chi tiết`} onClick={onClick}>
      {!xmas && <StreakDots streak={streak} mini />}
      <span>{text}</span>
      <Icon name="chevron-right" className="size-3" strokeWidth={3} />
    </button>
  );
}

/** DLG-012 Chuỗi chăm chỉ */
export function StreakDialog({ open, onClose, streak, makeup, isChristmas }: { open: boolean; onClose: () => void; streak: StreakDto; makeup?: MakeupDto; isChristmas: boolean }) {
  const days = makeup?.days ?? [];
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={
        <span className="flex items-center gap-3">
          <StreakIcon className="lg" />
          <span className="font-display text-[30px] leading-9 text-red-700">Chuỗi chăm chỉ</span>
        </span>
      }
      footer={
        <Button size="md" onClick={onClose}>
          Đã hiểu
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="text-[15px] leading-6 text-ink-900">
          Mỗi ngày làm việc từ 14/12 đến 24/12, bốc ít nhất 1 lượt. Giữ đủ chuỗi để mở bù quà thứ Bảy, Chủ nhật đã lỡ vào ngày 25/12.
        </p>
        <div className="sk-prog">
          <div className="flex items-baseline justify-between">
            <span className="font-semibold text-white">Tiến độ</span>
            <span className="sk-num">
              {streak.done}
              <small>/{streak.required}</small>
            </span>
          </div>
          <StreakDots streak={streak} />
          <p className="sk-txt">{streakText(streak, makeup, false)}</p>
        </div>
        <div className="flex flex-col gap-2">
          <h3 className="text-[15px] font-bold text-ink-900">Cuối tuần đã lỡ – chờ mở bù</h3>
          {streak.status !== "complete" ? (
            <p className="text-sm text-muted-600">Danh sách hiện khi bạn giữ đủ chuỗi.</p>
          ) : days.length === 0 ? (
            <p className="text-sm text-muted-600">Bạn chưa lỡ ngày cuối tuần nào.</p>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {days.map((d) => (
                <li key={d.date} className={cx("sk-wk", d.opened && "ok")}>
                  <Icon name={d.opened ? "check" : "gift"} className="size-4" />
                  {weekdayLong(d.date)} {ddmm(d.date)}
                  {d.opened ? " · đã mở bù" : ""}
                </li>
              ))}
            </ul>
          )}
          {isChristmas && (
            <p className="text-sm text-muted-600">
              {streak.status !== "complete"
                ? "Chuỗi chưa đủ nên lần này không mở bù được."
                : makeup?.status === "open"
                  ? "Đang mở bù: tới 23:59 hôm nay."
                  : makeup?.status === "wait"
                    ? "Mở bù lúc 11:11 hôm nay, tới 23:59."
                    : ""}
            </p>
          )}
        </div>
      </div>
    </Dialog>
  );
}
