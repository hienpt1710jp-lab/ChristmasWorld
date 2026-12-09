// Quảng trường Giáng sinh (CHG-021): hằng số và kiểm tra nội dung dùng chung cho máy chủ và giao diện.

export const ORNAMENT_SHAPES = ["bauble", "star", "sock", "bell", "letter"] as const;
export type OrnamentShape = (typeof ORNAMENT_SHAPES)[number];

/** Số màu của mỗi dạng vật trang trí (chỉ số 0 … 3) */
export const ORNAMENT_COLORS = 4;

/** Nhãn lọc trong Bộ sưu tập (SCR-017) */
export const SHAPE_LABEL: Record<OrnamentShape, string> = {
  bauble: "Quả châu",
  star: "Ngôi sao",
  sock: "Tất Giáng sinh",
  bell: "Chuông",
  letter: "Lá thư",
};

/** "Lời chúc của bạn vừa hoá thành {…}" (thẻ thành công) */
export const SHAPE_NOUN: Record<OrnamentShape, string> = {
  bauble: "một quả châu",
  star: "một ngôi sao",
  sock: "một chiếc tất Giáng sinh",
  bell: "một chiếc chuông",
  letter: "một lá thư nhỏ",
};

export const POST_MIN = 5;
export const POST_MAX = 300;

/** Số ký tự người dùng thấy (tính theo ký tự Unicode, không phải đơn vị UTF-16) */
export const postLength = (s: string): number => Array.from(s).length;

/** Cây hiện tối đa 154 bài mới nhất; mọi bài đọc được trong Bộ sưu tập (BR-038) */
export const TREE_CAPACITY = 154;

/**
 * Ô treo của bài ở vị trí `index` (0 = mới nhất) trong tổng `total` bài.
 * Bài thứ k (0 = cũ nhất) luôn ở ô k mod 154 → vật trang trí không nhảy chỗ khi có bài mới (BR-038).
 */
export const slotOfIndex = (index: number, total: number, capacity: number = TREE_CAPACITY): number =>
  (((total - 1 - index) % capacity) + capacity) % capacity;

export type PostCheck = { ok: true; value: string } | { ok: false; message: string };

/**
 * BR-033: văn bản 5–300 ký tự, không tính khoảng trắng đầu / cuối.
 * Thông báo lỗi thân thiện theo SCR-016.
 */
export function checkPostContent(raw: string): PostCheck {
  const value = raw.replace(/\r\n?/g, "\n").replace(/\u0000/g, "").trim();
  const n = postLength(value);
  if (n === 0) return { ok: false, message: "Hãy viết vài chữ trước khi treo lên cây nhé." };
  if (n < POST_MIN) return { ok: false, message: `Viết thêm một chút nhé — tối thiểu ${POST_MIN} ký tự.` };
  if (n > POST_MAX) return { ok: false, message: `Dài quá rồi — tối đa ${POST_MAX} ký tự (đang có ${n}). Rút gọn một chút nhé.` };
  return { ok: true, value };
}
