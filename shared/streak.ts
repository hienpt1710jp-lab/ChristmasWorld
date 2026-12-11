// CHG-030: Chuỗi chăm chỉ 14 → 24/12 và mở bù quà cuối tuần ngày 25/12 (BR-059 → BR-064). Hàm thuần → dùng chung + test.
import { CHRISTMAS_DAY, decemberKey, matchingTime, VN_OFFSET_MS, vnDateKey } from "./calendar";

export const STREAK_FROM_DAY = 14;
export const STREAK_TO_DAY = 24;
/** Thứ Bảy / Chủ nhật cuối cùng được mở bù (20/12) */
export const MAKEUP_LAST_DAY = 20;

/** Thứ trong tuần của một ngày tháng 12 (0 = Chủ nhật) – không phụ thuộc múi giờ máy */
export const decemberWeekday = (year: number, day: number): number => new Date(Date.UTC(year, 11, day)).getUTCDay();
export const isWeekend = (year: number, day: number): boolean => {
  const w = decemberWeekday(year, day);
  return w === 0 || w === 6;
};

/** Ngày bắt buộc của chuỗi: ngày làm việc (T2 → T6) từ 14 → 24/12 – năm 2026: 14–18, 21–24 (Q-30.1) */
export function streakDays(year: number): number[] {
  const out: number[] = [];
  for (let d = STREAK_FROM_DAY; d <= STREAK_TO_DAY; d++) if (!isWeekend(year, d)) out.push(d);
  return out;
}

export type StreakDayState = "done" | "today" | "miss" | "upcoming";
export type StreakStatus = "upcoming" | "active" | "broken" | "complete";

export interface StreakDto {
  from: string;
  to: string;
  days: { date: string; state: StreakDayState }[];
  done: number;
  required: number;
  status: StreakStatus;
  /** Ngày bắt buộc đầu tiên bị bỏ (khi đứt) */
  brokenOn?: string;
}

/** Một lượt là "mở bù" khi được mở từ 2 ngày sau ngày của nó trở đi (quà thường mở trong ngày hoặc trễ ≤ 10 giây – EC-03) */
export function isMakeupOpen(dayKey: string, openedAt: Date): boolean {
  return openedAt.getTime() >= Date.parse(`${dayKey}T00:00:00+07:00`) + 2 * 86400_000;
}

export interface OpenLite {
  day: string;
  openedAt: Date;
}

/** Ngày có ít nhất 1 lượt THƯỜNG (không tính lượt mở bù) */
export function regularOpenDays(opens: OpenLite[]): Set<string> {
  return new Set(opens.filter((o) => !isMakeupOpen(o.day, o.openedAt)).map((o) => o.day));
}

export function streakOf(opens: OpenLite[], year: number, todayKey: string): StreakDto {
  const opened = regularOpenDays(opens);
  const days = streakDays(year).map((d) => {
    const date = decemberKey(year, d);
    const state: StreakDayState = opened.has(date) ? "done" : date < todayKey ? "miss" : date === todayKey ? "today" : "upcoming";
    return { date, state };
  });
  const done = days.filter((d) => d.state === "done").length;
  const brokenOn = days.find((d) => d.state === "miss")?.date;
  const status: StreakStatus = brokenOn
    ? "broken"
    : done === days.length
      ? "complete"
      : todayKey < days[0].date
        ? "upcoming"
        : "active";
  return { from: decemberKey(year, STREAK_FROM_DAY), to: decemberKey(year, STREAK_TO_DAY), days, done, required: days.length, status, ...(brokenOn ? { brokenOn } : {}) };
}

export type MakeupStatus = "none" | "wait" | "open" | "closed";

export interface MakeupDto {
  /** none = chưa đủ chuỗi (hoặc tắt) · wait = đủ chuỗi, chưa tới 11:11 ngày 25/12 · open = đang mở bù · closed = quá 23:59 ngày 25/12 */
  status: MakeupStatus;
  opensAt: string;
  closesAt: string;
  /** Thứ Bảy / Chủ nhật đã lỡ (từ ngày bắt đầu lịch đến 20/12); opened = đã mở bù */
  days: { date: string; opened: boolean }[];
}

/** 23:59:59.999 ngày 25/12 giờ VN */
export const makeupClosesAt = (year: number): Date => new Date(Date.UTC(year, 11, CHRISTMAS_DAY + 1) - VN_OFFSET_MS - 1);

/** Thứ Bảy / Chủ nhật được mở bù: từ ngày bắt đầu lịch đến 20/12, không có lượt thường nào (Q-30.5) */
export function makeupDays(opens: OpenLite[], year: number, startDay: number | null): { date: string; opened: boolean }[] {
  if (startDay == null) return [];
  const regular = regularOpenDays(opens);
  const made = new Set(opens.filter((o) => isMakeupOpen(o.day, o.openedAt)).map((o) => o.day));
  const out: { date: string; opened: boolean }[] = [];
  for (let d = startDay; d <= MAKEUP_LAST_DAY; d++) {
    if (!isWeekend(year, d)) continue;
    const date = decemberKey(year, d);
    if (regular.has(date)) continue;
    out.push({ date, opened: made.has(date) });
  }
  return out;
}

export function makeupOf(opens: OpenLite[], year: number, startDay: number | null, at: Date, streak: StreakDto): MakeupDto {
  const opensAt = matchingTime(year);
  const closesAt = makeupClosesAt(year);
  const status: MakeupStatus =
    streak.status !== "complete" ? "none" : at < opensAt ? "wait" : at <= closesAt ? "open" : "closed";
  return {
    status,
    opensAt: opensAt.toISOString(),
    closesAt: closesAt.toISOString(),
    days: status === "none" ? [] : makeupDays(opens, year, startDay),
  };
}

/** Câu nhắc trên dải GL-05 (BR-060, Q-30.9): tới 13/12 mọi người; 14 → 24/12 người còn giữ chuỗi; đủ chuỗi = câu "đã đủ" */
export function tickerReminder(streak: StreakDto, todayKey: string, year: number): "streak" | "complete" | null {
  if (todayKey > decemberKey(year, STREAK_TO_DAY)) return null;
  if (streak.status === "complete") return "complete";
  if (streak.status === "broken") return null;
  return "streak";
}

export { vnDateKey };
