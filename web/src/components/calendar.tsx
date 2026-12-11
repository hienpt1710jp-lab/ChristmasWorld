import { forwardRef } from "react";
import type { CalendarTileDto } from "../../../shared/api-types";
import { countdownParts } from "../../../shared/calendar";
import { GIFT_TYPE_META } from "../../../shared/gift-types";
import { TILE_MOTIFS } from "../lib/tiles";
import { GIFT_ICON, Icon } from "./icons";
import { cx } from "./ui";

const STATE_LABEL: Record<CalendarTileDto["state"], string> = {
  none: "không có quà",
  missed: "đã lỡ",
  opened: "đã mở",
  today: "hôm nay – bấm để mở quà",
  today_opened: "hôm nay, đã mở",
  locked: "chưa đến",
  christmas: "ngày Giáng sinh, ghép quà lúc 11:11",
};

const WEEKDAY = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];

/** CalendarTile – COMPONENT_SPECIFICATION mục 2 */
export const CalendarTile = forwardRef<
  HTMLButtonElement,
  {
    tile: CalendarTileDto;
    onClick: () => void;
    reducedMotion?: boolean;
    /** Chỉ ô hôm nay, khi tổng lượt > 1: số lượt còn lại → huy hiệu "Còn N lượt" (CHG-022) */
    drawsLeft?: number;
  }
>(function CalendarTile({ tile, onClick, reducedMotion, drawsLeft = 0 }, ref) {
  const { day, state, giftType, draws } = tile;
  const dd = String(day).padStart(2, "0");
  const mk = tile.makeup;
  const wd = WEEKDAY[new Date(`${tile.date}T00:00:00Z`).getUTCDay()];
  const stateText =
    mk === "wait" ? `${wd} đã lỡ, mở bù lúc 11:11` : mk === "ready" ? `${wd}, mở bù được – mở quà` : mk === "done" ? "đã mở bù" : STATE_LABEL[state];
  const label = `${dd}/12, ${stateText}${giftType ? `, ${GIFT_TYPE_META[giftType].label}` : ""}${draws ? `, ${draws} quà` : ""}${drawsLeft > 0 ? `, còn ${drawsLeft} lượt` : ""}`;
  const base = "relative block aspect-[64/68] w-full rounded-tile outline-offset-2 transition-transform duration-200 select-none";
  const num = "absolute top-[5%] left-[9%] font-day leading-none text-[26px] min-[390px]:text-[30px] md:text-[40px] xl:text-[46px]";

  if (state === "christmas") {
    return (
      <button
        ref={ref}
        onClick={onClick}
        aria-label={label}
        className={cx(base, "flex items-center justify-center overflow-visible hover:-translate-y-0.5")}
        style={{ background: "repeating-linear-gradient(90deg, #1E4A8C 0 6px, #F2F6FA 6px 8px)" }}
      >
        <span className="flex aspect-square w-[64%] items-center justify-center rounded-full border-2 border-noel-700 bg-white font-day text-[24px] leading-none text-noel-700 md:text-[38px]">
          25
        </span>
        <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full border-2 border-white bg-red-500 px-1.5 py-px text-[10px] font-bold text-white md:text-xs">
          11:11
        </span>
      </button>
    );
  }

  // CHG-030: ô cuối tuần đã lỡ của người đủ chuỗi, ngày 25/12
  if (state === "missed" && (mk === "wait" || mk === "ready")) {
    const ready = mk === "ready";
    return (
      <button
        ref={ref}
        onClick={onClick}
        aria-label={label}
        className={cx(base, "overflow-visible", ready ? cx("mk-ready bg-noel-700 hover:-translate-y-0.5", !reducedMotion && "mk-breathe") : "bg-past-dark")}
      >
        <span className={cx("mk-dash", ready && "on")} aria-hidden />
        <span className={cx(num, ready ? "text-white" : "text-[#B9CDE6]")}>{day}</span>
        {ready ? (
          <>
            <Icon name="gift" className="absolute right-[9%] bottom-[11%] size-[28%] text-star-400" strokeWidth={1.8} />
            <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full border-2 border-white bg-red-500 px-1.5 py-px text-[10px] font-bold whitespace-nowrap text-white md:text-xs">
              Mở bù
            </span>
          </>
        ) : (
          <>
            <span className="mk-corner" aria-hidden>
              <Icon name="clock" className="size-[70%]" strokeWidth={2.4} />
            </span>
            <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full border-[1.5px] border-star-400 bg-night-900 px-1.5 py-px text-[10px] font-bold whitespace-nowrap text-star-400 md:text-[13px]">
              11:11
            </span>
          </>
        )}
      </button>
    );
  }

  if (state === "none" || state === "missed") {
    return (
      <button
        ref={ref}
        onClick={onClick}
        disabled={state === "none"}
        aria-label={label}
        className={cx(base, "bg-past-dark disabled:cursor-default")}
      >
        <span className={cx(num, "text-past-number")}>{day}</span>
      </button>
    );
  }

  if (state === "opened" || state === "today_opened") {
    const isToday = state === "today_opened";
    return (
      <button
        ref={ref}
        onClick={onClick}
        aria-label={label}
        className={cx(base, "bg-[#F5F8FC] hover:-translate-y-0.5", isToday && "shadow-today")}
      >
        <span className={cx(num, "text-red-500")}>{day}</span>
        {giftType && <Icon name={GIFT_ICON[giftType]} className="absolute right-[9%] bottom-[9%] size-[28%] text-noel-700" strokeWidth={1.8} />}
        {draws != null && draws >= 2 && <DrawsBadge n={draws} />}
        {mk === "done" && (
          <span className="mk-corner done" aria-hidden>
            <Icon name="star" className="size-[62%]" />
          </span>
        )}
        {isToday && (
          <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full border-2 border-white bg-noel-700 px-1.5 py-px text-[10px] font-bold whitespace-nowrap text-white md:text-xs">
            Hôm nay
          </span>
        )}
        {isToday && drawsLeft > 0 && <LeftBadge n={drawsLeft} />}
      </button>
    );
  }

  const motif = TILE_MOTIFS[day];
  const isToday = state === "today";
  return (
    <button
      ref={ref}
      onClick={onClick}
      aria-label={label}
      className={cx(base, isToday ? cx("z-10 shadow-today", !reducedMotion && "today-pulse") : "hover:-translate-y-0.5")}
      style={motif?.style}
    >
      <span
        className="absolute inset-0 overflow-hidden rounded-tile bg-cover bg-center"
        style={{ backgroundImage: `url(/tiles/day-${String(day).padStart(2, "0")}.svg)` }}
      />
      {!isToday && <span className="absolute inset-0 rounded-tile bg-[rgba(14,39,71,0.62)]" />}
      <span
        className={cx(motif?.center ? "absolute inset-0 flex items-center justify-center font-day text-[26px] leading-none min-[390px]:text-[30px] md:text-[40px] xl:text-[46px]" : num)}
        style={{ color: isToday ? motif?.number : "#F5F8FC" }}
      >
        {day}
      </span>
      {!isToday && (
        <span className="absolute top-[6%] right-[6%] flex size-[24%] max-h-6 max-w-6 items-center justify-center rounded-full bg-white text-noel-700">
          <Icon name="lock" className="size-[70%]" strokeWidth={2.6} />
        </span>
      )}
      {isToday && (
        <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full border-2 border-white bg-red-500 px-1.5 py-px text-[10px] font-bold whitespace-nowrap text-white md:text-xs">
          Hôm nay
        </span>
      )}
      {isToday && drawsLeft > 0 && <LeftBadge n={drawsLeft} />}
    </button>
  );
});

/** "×N" – ngày có nhiều quà (CHG-022) */
function DrawsBadge({ n }: { n: number }) {
  return (
    <span
      aria-hidden
      className="absolute top-[6%] right-[6%] rounded-full bg-noel-700 px-1.5 py-px text-[10px] leading-4 font-bold text-white md:text-xs"
    >
      ×{n}
    </span>
  );
}

/** "Còn N lượt" – huy hiệu vàng dưới nhãn "Hôm nay" (CHG-022) */
function LeftBadge({ n }: { n: number }) {
  return (
    <span
      aria-hidden
      className="absolute top-[calc(100%+12px)] left-1/2 z-20 -translate-x-1/2 rounded-full bg-star-400 px-2 py-px text-[10px] leading-4 font-bold whitespace-nowrap text-[#1B1405] shadow-[0_2px_0_rgba(0,0,0,.25)] md:text-xs"
    >
      Còn {n} lượt
    </span>
  );
}

/** 4 "quả châu" Ngày / Giờ / Phút / Giây – DQ-04 */
export function Countdown({ msLeft, size = "md" }: { msLeft: number; size?: "md" | "lg" }) {
  const p = countdownParts(msLeft);
  const items: [number, string][] = [
    [p.days, "Ngày"],
    [p.hours, "Giờ"],
    [p.minutes, "Phút"],
    [p.seconds, "Giây"],
  ];
  const srText = `Còn ${p.days} ngày ${p.hours} giờ ${p.minutes} phút đến giờ ghép quà`;
  if (msLeft <= 0) {
    return <p className="rounded-2xl bg-white/10 px-4 py-3 text-center font-bold text-star-400">Đến giờ ghép quà!</p>;
  }
  return (
    <div className="flex gap-3 lg:gap-4" role="timer" aria-live="off" aria-label={srText}>
      {items.map(([v, l]) => (
        <div
          key={l}
          className={cx(
            "flex flex-col items-center justify-center rounded-full border-2 border-white/80 bg-noel-700 text-white shadow-[inset_0_0_0_3px_#0E2747]",
            size === "lg" ? "size-[58px] lg:size-[72px]" : "size-[52px] min-[390px]:size-[58px]",
          )}
          aria-hidden
        >
          <span className={cx("leading-none font-bold tabular-nums", size === "lg" ? "text-[20px] lg:text-[24px]" : "text-[18px] min-[390px]:text-[20px]")}>
            {String(v).padStart(2, "0")}
          </span>
          <span className="mt-0.5 text-[10px] leading-none font-medium text-muted-dark lg:text-[11px]">{l}</span>
        </div>
      ))}
    </div>
  );
}
