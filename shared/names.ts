// CHG-029: tên người chơi – một tên cho cả đăng nhập và hiển thị (BR-009, BR-054). Dùng chung web + server.

/** 2–30 ký tự, bắt đầu bằng chữ hoặc số; chữ có dấu, số, khoảng trắng, . _ - */
export const USERNAME_RE = /^[\p{L}\p{N}][\p{L}\p{N} ._-]{1,29}$/u;
export const NAME_MAX = 30;

export function normalizeUsername(raw: string): string {
  return raw.normalize("NFC").replace(/\s+/g, " ").trim();
}

export type NameCheck = { ok: true; value: string; unchanged: boolean } | { ok: false; message: string };

/** Kiểm tra tên mới ở SCR-007 (CHG-029) – cùng quy tắc ở web và server */
export function checkNewName(raw: string, current: string): NameCheck {
  const value = normalizeUsername(raw);
  if (value === "") return { ok: false, message: "Hãy nhập tên." };
  if (Array.from(value).length < 2) return { ok: false, message: "Tên cần ít nhất 2 ký tự." };
  if (!USERNAME_RE.test(value)) return { ok: false, message: "Tên 2–30 ký tự, bắt đầu bằng chữ hoặc số; chỉ dùng chữ, số, khoảng trắng và . _ -" };
  if (value === current) return { ok: false, message: "Tên mới đang giống tên hiện tại." };
  return { ok: true, value, unchanged: false };
}

export const nameTakenMessage = (name: string) => `Tên «${name}» đã có người dùng. Chọn tên khác nhé.`;

/** Thẻ ước của thành viên (CHG-029, BR-066): câu trên thẻ luôn dùng tên hiện tại của người tặng */
export const MEMBER_WISH_TITLE = 'Thẻ "Làm theo ý mình"';
export const memberWishText = (name: string) => `${name} có thể không biến bạn thành tỷ phú, nhưng sẽ cố gắng giúp một điều ước nhỏ thành hiện thực.`;
export const MEMBER_WISH_REVEAL = "Danh tính thật sẽ được công bố vào ngày 25/12. Đoán thử xem là ai?";

export type PremiumChoice = "yes" | "no";
