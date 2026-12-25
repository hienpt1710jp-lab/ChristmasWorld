// Logic ngày / trạng thái ô lịch dùng chung. Mọi ngày tính theo giờ Việt Nam UTC+7 (BR-011, NFR-003).
// Việt Nam không có giờ mùa hè nên dùng độ lệch cố định, không phụ thuộc múi giờ của máy.

export const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
export const LAST_GIFT_DAY = 24;
export const CHRISTMAS_DAY = 25;

export interface VnParts {
  year: number;
  month: number; // 1-12
  day: number;
  hour: number;
  minute: number;
  second: number;
  weekday: number; // 0 = Chủ nhật
}

export function vnParts(date: Date): VnParts {
  const d = new Date(date.getTime() + VN_OFFSET_MS);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
    second: d.getUTCSeconds(),
    weekday: d.getUTCDay(),
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

/** "YYYY-MM-DD" theo giờ VN */
export function vnDateKey(date: Date): string {
  const p = vnParts(date);
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`;
}

export function decemberKey(year: number, day: number): string {
  return `${year}-12-${pad(day)}`;
}

/** Thời điểm bắt đầu (00:00 giờ VN) của một ngày tháng 12 */
export function vnDayStart(year: number, day: number): Date {
  return new Date(Date.UTC(year, 11, day) - VN_OFFSET_MS);
}

/** 11:11 ngày 25/12 giờ VN – giờ ghép quà (D-037) */
export function matchingTime(year: number): Date {
  return new Date(Date.UTC(year, 11, 25, 11, 11) - VN_OFFSET_MS);
}

/** CHG-039: popup đếm ngược hiện tới hết ngày đổi quà (giờ VN) */
export const countdownVisible = (now: Date, exchangeAt: Date): boolean => vnDateKey(now) <= vnDateKey(exchangeAt);

const WEEKDAYS = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];

/** "Thứ Ba, 08/12" */
export function vnLongDate(date: Date): string {
  const p = vnParts(date);
  return `${WEEKDAYS[p.weekday]}, ${pad(p.day)}/${pad(p.month)}`;
}

export function ddmm(dateKey: string): string {
  const [, m, d] = dateKey.split("-");
  return `${d}/${m}`;
}

export function hhmm(date: Date): string {
  const p = vnParts(date);
  return `${pad(p.hour)}:${pad(p.minute)}`;
}

export type TileState = "none" | "missed" | "opened" | "today" | "today_opened" | "locked" | "christmas";

export type CalendarPhase = "not_configured" | "before" | "running" | "christmas" | "ended";

export function calendarPhase(todayKey: string, year: number, startDay: number | null): CalendarPhase {
  const christmas = decemberKey(year, CHRISTMAS_DAY);
  if (todayKey > christmas) return "ended";
  if (todayKey === christmas) return "christmas";
  if (startDay == null) return "not_configured";
  if (todayKey < decemberKey(year, startDay)) return "before";
  return "running";
}

export type PlazaPhase = "before" | "open" | "readonly";

/** Quảng trường: gửi bài được từ 01 → 24/12 (giờ VN); từ 25/12 chỉ xem (BR-039) */
export function plazaPhase(todayKey: string, year: number): PlazaPhase {
  if (todayKey < decemberKey(year, 1)) return "before";
  if (todayKey <= decemberKey(year, LAST_GIFT_DAY)) return "open";
  return "readonly";
}

/** Trạng thái một ô (FR-010, BR-012, BR-028) */
export function tileState(args: {
  day: number;
  year: number;
  todayKey: string;
  startDay: number | null;
  opened: boolean;
}): TileState {
  const { day, year, todayKey, startDay, opened } = args;
  if (day === CHRISTMAS_DAY) return "christmas";
  const key = decemberKey(year, day);
  if (startDay == null) {
    // Chưa đặt ngày bắt đầu: mọi ô "chưa đến" (SCR-004), trừ khi mùa đã qua
    return key < todayKey && todayKey > decemberKey(year, CHRISTMAS_DAY) ? "none" : "locked";
  }
  if (day < startDay) return "none";
  if (key > todayKey) return "locked";
  if (key === todayKey) return opened ? "today_opened" : "today";
  return opened ? "opened" : "missed";
}

/** Câu trả lời sửa được đến hết ngày 25/12 (BR-023) */
export function answersLocked(todayKey: string, year: number): boolean {
  return todayKey > decemberKey(year, CHRISTMAS_DAY);
}

/** Đếm ngược: ngày, giờ, phút, giây còn lại */
export function countdownParts(ms: number): { days: number; hours: number; minutes: number; seconds: number } {
  const s = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
  };
}
