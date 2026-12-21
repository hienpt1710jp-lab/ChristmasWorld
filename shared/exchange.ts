// CHG-037 Đổi quà Giáng sinh – logic thuần dùng chung (không đụng DB / DOM).

/** Số nguyên ngẫu nhiên trong [0, max). Máy chủ truyền `crypto.randomInt` */
export type RandInt = (max: number) => number;

/** Hạn cuối hiện số quà trên Lịch: hết ngày 25/12 */
export const EXCHANGE_LAST_DAY = 25;

/**
 * Chọn số quà cho người nhận `recipient`, không bao giờ là số của chính họ.
 * `remaining` = người chưa nhận (gồm cả `recipient`), `numbers` = số chưa ra.
 *
 * Còn đúng 2 người mà số của người kia vẫn còn trong vòng → giao số đó cho người đang quay,
 * để người cuối cùng không bị dư đúng quà của mình.
 */
export function pickGiftNumber<T>(
  recipient: T,
  remaining: readonly T[],
  numbers: readonly number[],
  ownOf: (holder: T) => number | undefined,
  randInt: RandInt,
): number {
  if (remaining.length === 2) {
    const other = remaining.find((x) => x !== recipient);
    const theirs = other === undefined ? undefined : ownOf(other);
    if (theirs !== undefined && numbers.includes(theirs)) return theirs;
  }
  const own = ownOf(recipient);
  const pool = numbers.filter((n) => n !== own);
  if (!pool.length) throw new Error("Không còn số quà hợp lệ cho người nhận này.");
  return pool[randInt(pool.length)];
}

/** Mã đối chiếu: 8 ký tự hex đầu của mã băm, in hoa, dạng `XXXX·XXXX` */
export function exchangeCode(hash: string): string {
  const s = hash.slice(0, 8).toUpperCase();
  return `${s.slice(0, 4)}·${s.slice(4)}`;
}

/** Số quà hiển thị 2 chữ số: 7 → "07" */
export function giftNo(n: number): string {
  return String(n).padStart(2, "0");
}

/** GET /api/me/exchange – chỉ số của chính người đang đăng nhập */
export interface MyExchangeDto {
  /** Đã phát số (chung cho cả hệ thống) */
  issued: boolean;
  /** Đã phát số và chưa qua 25/12 */
  visible: boolean;
  number: number | null;
  code: string | null;
  /** Đã bấm "Đã ghi số" */
  acknowledged: boolean;
}

export interface ExchangeDrawDto {
  seq: number;
  recipientName: string;
  number: number;
}

/**
 * GET /api/admin/exchange. KHÔNG chứa id tài khoản và không có cặp tên ↔ số đã phát:
 * `table` chỉ có số ↔ mã; `notAckNames` là danh sách tên tách riêng.
 */
export interface ExchangeAdminDto {
  /** Có EXCHANGE_SECRET dùng được (≥ 32 ký tự và khớp với số đã phát) */
  configured: boolean;
  /** Đã phát số nhưng khóa hiện tại không khớp khóa lúc phát */
  secretMismatch: boolean;
  activeCount: number;
  issuedCount: number;
  /** Tài khoản đang hoạt động chưa có số */
  newAccounts: number;
  ackCount: number;
  notAckNames: string[];
  table: { number: number; code: string }[];
  draws: ExchangeDrawDto[];
  /** Người nhận đã quay, đang chờ quay số */
  pending: { seq: number; recipientName: string } | null;
  /** Người chưa nhận quà (gồm người đang chờ), xếp theo tên */
  remainingNames: string[];
  /** Số chưa ra, tăng dần – luôn gồm cả số của người đang chờ */
  remainingNumbers: number[];
}
