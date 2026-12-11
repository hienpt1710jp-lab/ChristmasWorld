// 12 loại quà online (D-020) và quy tắc nhập liệu theo loại (SCR-009).

export const GIFT_TYPES = [
  "joke",
  "meme",
  "link",
  "song",
  "riddle",
  "challenge",
  "truth",
  "voucher",
  "phone_card",
  "wish",
  "present",
  "luck",
] as const;

export type GiftType = (typeof GIFT_TYPES)[number];

export type Delivery = "code" | "hand";

export interface GiftTypeMeta {
  label: string;
  /** Trường bắt buộc khi admin nhập quà */
  requires: "content" | "url" | "image" | null;
  /** Nhãn ô nội dung trên form admin */
  contentLabel: string;
  /** Người trúng có ô trả lời (FR-015) */
  answerable: boolean;
  /** Voucher / thẻ điện thoại: chọn cách trao (FR-026) */
  hasDelivery: boolean;
  /** Tiêu đề gợi ý khi tạo mới */
  defaultTitle: string;
}

export const GIFT_TYPE_META: Record<GiftType, GiftTypeMeta> = {
  joke: { label: "Chuyện hài", requires: "content", contentLabel: "Câu chuyện", answerable: false, hasDelivery: false, defaultTitle: "Chuyện vui hôm nay" },
  meme: { label: "Ảnh meme", requires: "image", contentLabel: "Chú thích (không bắt buộc)", answerable: false, hasDelivery: false, defaultTitle: "Meme Noel" },
  link: { label: "Đường link", requires: "url", contentLabel: "Mô tả (không bắt buộc)", answerable: false, hasDelivery: false, defaultTitle: "Một đường link thú vị" },
  song: { label: "Bài hát", requires: "url", contentLabel: "Mô tả (không bắt buộc)", answerable: false, hasDelivery: false, defaultTitle: "Bài hát tặng bạn" },
  riddle: { label: "Câu đố", requires: "content", contentLabel: "Câu đố", answerable: true, hasDelivery: false, defaultTitle: "Câu đố Giáng sinh" },
  challenge: { label: "Thử thách", requires: "content", contentLabel: "Thử thách", answerable: true, hasDelivery: false, defaultTitle: "Thử thách hôm nay" },
  truth: { label: "Câu hỏi thật lòng", requires: "content", contentLabel: "Câu hỏi", answerable: true, hasDelivery: false, defaultTitle: "Câu hỏi thật lòng" },
  voucher: { label: "Voucher", requires: null, contentLabel: "Mô tả (không bắt buộc)", answerable: false, hasDelivery: true, defaultTitle: "Voucher" },
  phone_card: { label: "Thẻ điện thoại", requires: null, contentLabel: "Mô tả (không bắt buộc)", answerable: false, hasDelivery: true, defaultTitle: "Thẻ điện thoại" },
  wish: { label: "Làm theo ý mình", requires: null, contentLabel: "Mô tả (không bắt buộc)", answerable: false, hasDelivery: false, defaultTitle: "Thẻ \"Làm theo ý mình\"" },
  present: { label: "Quà tặng", requires: null, contentLabel: "Mô tả (không bắt buộc)", answerable: false, hasDelivery: false, defaultTitle: "Quà tặng dành cho bạn" },
  luck: { label: "Chúc may mắn", requires: null, contentLabel: "Lời nhắn (không bắt buộc)", answerable: false, hasDelivery: false, defaultTitle: "Chúc may mắn lần sau!" },
};

export const WISH_DEFAULT_TEXT = "Một người trong nhóm phải làm theo ý bạn một lần.";
export const LUCK_DEFAULT_TEXT = "Ngày mai biết đâu là quà xịn…";

export function isGiftType(v: unknown): v is GiftType {
  return typeof v === "string" && (GIFT_TYPES as readonly string[]).includes(v);
}

/** Mã voucher / thẻ hiển thị cho Admin thường: ****1234 (BR-022) */
export function maskCode(code: string): string {
  const tail = code.slice(-4);
  return `****${tail}`;
}

/** Tách danh sách mã từ textarea: mỗi dòng 1 mã, bỏ dòng trống, đếm trùng */
export function parseCodeList(text: string): { codes: string[]; duplicates: number } {
  const seen = new Set<string>();
  let duplicates = 0;
  for (const raw of text.split(/\r?\n/)) {
    const c = raw.trim();
    if (!c) continue;
    if (seen.has(c)) duplicates++;
    else seen.add(c);
  }
  return { codes: [...seen], duplicates };
}

/** Link trỏ thẳng tới file nhạc (đã tải lên hoặc URL .mp3/.ogg/...) → phát ngay trên web */
export function isPlayableAudio(url: string): boolean {
  return url.startsWith("/uploads/songs/") || /\.(mp3|ogg|m4a|wav|aac)(\?.*)?$/i.test(url);
}

export type BasketGroup = "all" | "voucher" | "present" | "fun" | "challenge" | "wish";

/** Nhóm lọc trong Giỏ quà (SCR-018): "Chúc may mắn" / quà dự phòng nằm ở tab riêng nên không thuộc nhóm nào */
export const BASKET_GROUPS: { key: BasketGroup; label: string; types: GiftType[] | null }[] = [
  { key: "all", label: "Tất cả", types: null },
  { key: "voucher", label: "Voucher & thẻ", types: ["voucher", "phone_card"] },
  { key: "present", label: "Quà tặng", types: ["present"] },
  { key: "fun", label: "Giải trí", types: ["joke", "meme", "link", "song"] },
  { key: "challenge", label: "Câu đố & thử thách", types: ["riddle", "challenge", "truth"] },
  { key: "wish", label: "Thẻ ước", types: ["wish"] },
];
