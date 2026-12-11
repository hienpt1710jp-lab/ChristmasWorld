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

/** Tên người chúc tự nhập (CHG-024, BR-033): 1–30 ký tự, một dòng */
export const SIGNATURE_MAX = 30;
/** Nhãn khi người viết không nhập tên */
export const ANONYMOUS_LABEL = "Ẩn danh";

export type SignatureCheck = { ok: true; value: string | null } | { ok: false; message: string };

/**
 * Kiểm tra tên người chúc: bỏ khoảng trắng đầu / cuối và gộp khoảng trắng liền nhau;
 * trống = ẩn danh (`value: null`); tối đa 30 ký tự Unicode; không xuống dòng / ký tự điều khiển.
 */
export function checkSignature(raw: string | null | undefined): SignatureCheck {
  if (raw == null) return { ok: true, value: null };
  const trimmed = raw.trim().split(String.fromCharCode(9)).join(" "); // tab được coi là khoảng trắng
  // Xuống dòng, ký tự điều khiển, dấu ngắt dòng / đoạn Unicode không hợp lệ
  for (const ch of trimmed) {
    const c = ch.codePointAt(0) ?? 0;
    if (c < 32 || c === 127 || c === 0x2028 || c === 0x2029) return { ok: false, message: "Tên chỉ viết trên một dòng thôi nhé." };
  }
  const value = trimmed.split(" ").filter(Boolean).join(" "); // gộp khoảng trắng liền nhau
  if (value === "") return { ok: true, value: null };
  const n = postLength(value);
  if (n > SIGNATURE_MAX) return { ok: false, message: `Tên dài quá rồi — tối đa ${SIGNATURE_MAX} ký tự (đang có ${n}).` };
  return { ok: true, value };
}

/** Chữ hiện ở mọi nơi có người chúc: tên tự nhập hoặc "Ẩn danh" */
export const signatureLabel = (signature: string | null | undefined): string => signature?.trim() || ANONYMOUS_LABEL;

/**
 * Ô treo của bài ở vị trí `index` (0 = mới nhất) trong tổng `total` bài.
 * Bài thứ k (0 = cũ nhất) luôn ở ô k mod 154 → vật trang trí không nhảy chỗ khi có bài mới (BR-038).
 */
export const slotOfIndex = (index: number, total: number, capacity: number = TREE_CAPACITY): number =>
  (((total - 1 - index) % capacity) + capacity) % capacity;

export type PostCheck = { ok: true; value: string } | { ok: false; message: string };

// ---- CHG-031: chặn lời chúc "nhập cho có" – chỉ dò theo mẫu ký tự, không kiểm tra ngôn ngữ ----

/** Thông báo do PO chốt nguyên văn (Q-31.4: chấp nhận emoji) */
export const LOW_EFFORT_MESSAGE = "🚨 Phát hiện nội dung có dấu hiệu nhập cho có. Yêu cầu thêm chút tâm huyết!";

/** Từ rác cố định (đã bỏ dấu, chữ thường). Không có `tet` vì "Tết" bỏ dấu cũng thành `tet` (Q-31.3). */
const JUNK_WORDS = new Set([
  "test", "tests", "testing", "asd", "asdf", "qwe", "qwer", "qwert", "qwerty", "zxc", "zxcv",
  "abc", "abcd", "xyz", "abcxyz", "123", "1234", "12345", "123456", "aaa", "xxx",
]);
/** Hàng phím / bảng chữ / dãy số: cả từ là một đoạn liền ≥ 4 ký tự (xuôi hoặc ngược) = gõ bừa */
const KEY_RUNS = ["qwertyuiop", "asdfghjkl", "zxcvbnm", "1234567890", "abcdefghijklmnopqrstuvwxyz"];
const KEY_RUNS_BOTH = [...KEY_RUNS, ...KEY_RUNS.map((r) => [...r].reverse().join(""))];
const RUN_MIN = 4;

/** Chữ thường, bỏ dấu tiếng Việt, đ → d; tách thành các từ gồm chữ a–z / số */
export function wordsForCheck(text: string): string[] {
  const plain = text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/đ/g, "d");
  return plain.split(/[^a-z0-9]+/).filter(Boolean);
}

/** Một từ có dấu hiệu gõ cho có (CHG-031 quy tắc a–d) */
export function isLowEffortWord(w: string): boolean {
  if (JUNK_WORDS.has(w)) return true; // (a)
  if (/(.)\1{3}/.test(w)) return true; // (b) một ký tự lặp ≥ 4 lần liền
  if (w.length >= RUN_MIN && KEY_RUNS_BOTH.some((r) => r.includes(w))) return true; // (c)
  if (/[bcdfghjklmnpqrstvwxz]{4}/.test(w)) return true; // (d) ≥ 4 phụ âm liền nhau (y tính là nguyên âm)
  return false;
}

/** Chặn khi số từ "nhập cho có" ≥ một nửa tổng số từ; không có từ nào (chỉ emoji / ký hiệu) thì cho qua (Q-31.2) */
export function isLowEffortContent(text: string): boolean {
  const words = wordsForCheck(text);
  if (words.length === 0) return false;
  const junk = words.filter(isLowEffortWord).length;
  return junk * 2 >= words.length;
}

/**
 * BR-033: văn bản 5–300 ký tự, không tính khoảng trắng đầu / cuối; không phải nội dung "nhập cho có" (CHG-031).
 * Thông báo lỗi thân thiện theo SCR-016.
 */
export function checkPostContent(raw: string): PostCheck {
  const value = raw.replace(/\r\n?/g, "\n").replace(/\u0000/g, "").trim();
  const n = postLength(value);
  if (n === 0) return { ok: false, message: "Hãy viết vài chữ trước khi treo lên cây nhé." };
  if (n < POST_MIN) return { ok: false, message: `Viết thêm một chút nhé — tối thiểu ${POST_MIN} ký tự.` };
  if (n > POST_MAX) return { ok: false, message: `Dài quá rồi — tối đa ${POST_MAX} ký tự (đang có ${n}). Rút gọn một chút nhé.` };
  if (isLowEffortContent(value)) return { ok: false, message: LOW_EFFORT_MESSAGE };
  return { ok: true, value };
}
