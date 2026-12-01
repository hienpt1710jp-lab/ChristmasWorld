// Nguồn giờ duy nhất của toàn hệ thống. FAKE_NOW (dev/test) dịch chuyển mốc, giờ vẫn chạy tiếp.
let offsetMs = 0;

export function initClock(fakeNow: string | null): void {
  if (!fakeNow) {
    offsetMs = 0;
    return;
  }
  const t = Date.parse(fakeNow);
  if (Number.isNaN(t)) throw new Error(`FAKE_NOW không hợp lệ: ${fakeNow}`);
  offsetMs = t - Date.now();
}

export function now(): Date {
  return new Date(Date.now() + offsetMs);
}

/** Chỉ dùng trong test */
export function setNow(date: Date | string): void {
  const t = typeof date === "string" ? Date.parse(date) : date.getTime();
  offsetMs = t - Date.now();
}

export function isClockFaked(): boolean {
  return offsetMs !== 0;
}
