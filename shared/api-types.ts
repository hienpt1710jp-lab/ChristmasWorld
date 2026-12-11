// Kiểu dữ liệu trao đổi giữa API và giao diện.
import type { CalendarPhase, TileState } from "./calendar";
import type { Delivery, GiftType } from "./gift-types";

export type Role = "participant" | "admin" | "super_admin";

export interface ApiErrorBody {
  error: { code: string; message: string; fields?: Record<string, string> };
}

export interface MeDto {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  interestTags: string[];
  interestNote: string;
  role: Role;
  profileComplete: boolean;
  noticeSeenVersion: number;
}

export interface MeResponse {
  user: MeDto | null;
  noticeVersion: number;
  /** false = tạm ngừng tạo tài khoản mới, chỉ người đã có tài khoản mới đăng nhập được */
  signupOpen: boolean;
  /** CHG-028: false = không hiện popup thông báo (POP-002) trên màn Lịch */
  announcementPopupEnabled: boolean;
}

export interface CalendarTileDto {
  day: number;
  date: string;
  state: TileState;
  giftType?: GiftType;
}

export interface CalendarDto {
  serverNow: string;
  today: string;
  eventYear: number;
  startDay: number | null;
  phase: CalendarPhase;
  matchAt: string;
  tiles: CalendarTileDto[];
  todayOpened: boolean;
  /** Chỉ trả cho Admin / Super Admin: kho không còn quà hợp lệ (BR-016) */
  stockEmpty?: boolean;
}

export interface GiftSnapshot {
  type: GiftType;
  title: string;
  content: string;
  url: string | null;
  imageUrl: string | null;
  delivery: Delivery | null;
  /** Đáp án Câu đố – server chỉ gửi sau khi người chơi đã trả lời */
  solution?: string | null;
  /** Quà do hệ thống trả khi kho hết (BR-016) */
  fallback?: boolean;
}

export interface OpenDto {
  day: number;
  date: string;
  openedAt: string;
  gift: GiftSnapshot;
  code: string | null;
  answer: string | null;
  answeredAt: string | null;
  answerEdited: boolean;
  answerLocked: boolean;
}

export interface OpenResponse {
  open: OpenDto;
  alreadyOpened: boolean;
}

export type GiftStatus = "visible" | "hidden";
export type GiftEffectiveStatus = "visible" | "hidden" | "out";

export interface GiftAdminDto {
  id: string;
  type: GiftType;
  title: string;
  content: string;
  solution: string;
  url: string | null;
  imageUrl: string | null;
  imagePath: string | null;
  delivery: Delivery | null;
  quantityLimit: number | null;
  issuedCount: number;
  remaining: number | null;
  weight: number;
  status: GiftStatus;
  effectiveStatus: GiftEffectiveStatus;
  /** % ước tính trong random hiện tại (BR-017), null nếu không nằm trong random */
  estimatedPercent: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface GiftCodeDto {
  id: string;
  code: string;
  assigned: boolean;
}

export interface GiftDetailDto extends GiftAdminDto {
  codes: GiftCodeDto[];
  codesMasked: boolean;
}

export interface GiftListResponse {
  gifts: GiftAdminDto[];
  totalWeight: number;
  visibleInRandom: number;
  stockEmpty: boolean;
}

export interface GiftInput {
  type: GiftType;
  title: string;
  content: string;
  solution: string;
  url: string | null;
  imagePath: string | null;
  delivery: Delivery | null;
  quantityMode: "unlimited" | "limited";
  quantityLimit: number | null;
  weight: number;
  status: GiftStatus;
  newCodes: string;
}

export interface AnswerItemDto {
  id: string;
  day: string;
  answer: string;
  answeredAt: string;
  edited: boolean;
  user: { displayName: string; avatarUrl: string | null } | null;
}

export interface AnswerGroupDto {
  key: string;
  giftId: string | null;
  type: GiftType;
  title: string;
  question: string;
  answers: AnswerItemDto[];
}

export interface WinnerDto {
  id: string;
  day: string;
  openedAt: string;
  user: { id: string; displayName: string; username: string; avatarUrl: string | null };
  gift: { type: GiftType; title: string; fallback: boolean };
  delivery: Delivery | null;
  code: string | null;
  deliveredAt: string | null;
}

export interface UserAdminDto {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  role: Role;
  createdAt: string;
  profileComplete: boolean;
  /** Thời điểm bị tắt tài khoản; null = đang hoạt động */
  deactivatedAt: string | null;
}

export interface SettingsDto {
  eventYear: number;
  startDay: number | null;
  serverNow: string;
  today: string;
  /** Lịch đã bắt đầu → không đổi được ngày (DQ-05) */
  locked: boolean;
  /** Ngày nhỏ nhất được chọn */
  minDay: number;
}

export interface MusicDto {
  tracks: { name: string; url: string }[];
}

/** Dải thông báo trúng quà (CHG-025, GL-05). `hidden` = không hiện dải (tắt bằng cấu hình, trước ngày bắt đầu lịch, từ 25/12) */
export type TickerMode = "tease" | "won" | "empty" | "hidden";

export interface TickerDto {
  mode: TickerMode;
  /** Ngày hiện tại theo máy chủ (YYYY-MM-DD) – để chọn "Hôm qua …" / "Ngày dd/12, …" */
  today: string;
  /** mode = tease: một người trúng quà thật (không phải người xem) – chỉ tên hiển thị + tên quà (BR-046) */
  winner?: { name: string; giftTitle: string; day: string };
  /** mode = won: quà thật mới nhất người xem trúng hôm nay */
  myGift?: { title: string };
  /** Số lượt mở quà còn lại hôm nay của người xem (0 / 1 khi chưa có CHG-022). Tùy chọn */
  drawsLeft?: number;
}

/** Một quà trong Giỏ quà (CHG-027, SCR-018). Chỉ gồm nội dung lưu lúc trúng của chính người đang đăng nhập */
export interface MyGiftItemDto {
  /** Ngày trong tháng 12 (dd) */
  day: number;
  /** YYYY-MM-DD giờ VN */
  date: string;
  /** Khi có CHG-022 (nhiều lượt / ngày) */
  drawNo?: number;
  isBonus?: boolean;
  type: GiftType;
  title: string;
  /** Mô tả ngắn (tối đa 200 ký tự) – không chứa đáp án */
  summary: string;
  /** Mã voucher / thẻ (quà trao bằng mã) */
  code?: string;
  /** Chỉ có ở quà trao tận tay: Super Admin đã đánh dấu "Đã trao" chưa (FR-029) */
  handedOver?: boolean;
  /** Chỉ có ở câu đố / thử thách / câu hỏi thật lòng: đã trả lời chưa */
  answered?: boolean;
  /** Bài hát phát được ngay trên web */
  hasPlayer?: boolean;
  /** "Chúc may mắn" hoặc quà dự phòng khi hết kho (BR-016, BR-050) */
  isLuck: boolean;
  openedAt: string;
}

export interface MyGiftsDto {
  /** Ngày mới nhất trước; cùng ngày thì lượt sau trước */
  items: MyGiftItemDto[];
  counts: {
    /** Số món quà (không tính "Chúc may mắn") – cũng là số trên huy hiệu ở header */
    gifts: number;
    /** Quà trao tận tay còn chờ nhận */
    waiting: number;
    luck: number;
  };
}
