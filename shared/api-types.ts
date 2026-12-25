// Kiểu dữ liệu trao đổi giữa API và giao diện.
import type { CalendarPhase, PlazaPhase, TileState } from "./calendar";
import type { Delivery, GiftType } from "./gift-types";
import type { OrnamentShape } from "./plaza";
import type { MakeupDto, StreakDto } from "./streak";

export type { MakeupDto, StreakDto };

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
  /** CHG-029: lời mời Premium – "yes" đã tặng thẻ ước (không rút lại), "no" thành viên thường, null chưa trả lời. Chỉ có ở /api/auth/me và các API hồ sơ */
  premiumChoice?: "yes" | "no" | null;
}

export interface MeResponse {
  user: MeDto | null;
  noticeVersion: number;
  /** false = tạm ngừng tạo tài khoản mới, chỉ người đã có tài khoản mới đăng nhập được */
  signupOpen: boolean;
  /** CHG-028: false = không hiện popup thông báo (POP-002) trên màn Lịch */
  announcementPopupEnabled: boolean;
  /** CHG-039: giờ máy chủ và giờ đổi quà (25/12 11:11) cho popup đếm ngược, dùng được cả khi chưa đăng nhập */
  serverNow: string;
  exchangeAt: string;
}

export interface CalendarTileDto {
  day: number;
  date: string;
  state: TileState;
  /** Loại quà của lượt 1 trong ngày */
  giftType?: GiftType;
  /** Số quà đã mở trong ngày (chỉ khi ≥ 2 → hiện "×N", CHG-022) */
  draws?: number;
  /** CHG-030: ô cuối tuần đã lỡ của người đủ chuỗi – wait (trước 11:11 ngày 25/12) · ready (đang mở bù) · done (đã mở bù) */
  makeup?: "wait" | "ready" | "done";
}

/** Lượt mở quà của hôm nay (CHG-022, CHG-021) – dùng chung cho lịch và kết quả mở quà */
export interface DrawStateDto {
  /** Tổng lượt hôm nay = lượt cơ bản + lượt thưởng đã nhận */
  drawLimitToday: number;
  drawsUsedToday: number;
  drawsLeftToday: number;
}

export interface CalendarDto extends DrawStateDto {
  serverNow: string;
  today: string;
  eventYear: number;
  startDay: number | null;
  phase: CalendarPhase;
  matchAt: string;
  tiles: CalendarTileDto[];
  /** Đã mở ít nhất 1 quà hôm nay */
  todayOpened: boolean;
  /** Số lượt thưởng chia sẻ đã nhận hôm nay (0, 1; ngày gấp đôi 2) – lượt cơ bản = drawLimitToday − bonusDrawsToday */
  bonusDrawsToday: number;
  /** Hôm nay còn nhận được lượt thưởng khi chia sẻ ở Quảng trường (đang bật, chưa nhận, trong 01 → 24/12) */
  bonusAvailable: boolean;
  /** Số lượt thưởng khi chia sẻ hôm nay: 1, ngày gấp đôi (14/12) = 2 (CHG-029) */
  bonusAmountToday: number;
  /** Chỉ trả cho Admin / Super Admin: kho không còn quà hợp lệ (BR-016) */
  stockEmpty?: boolean;
  /** CHG-030: chuỗi chăm chỉ 14 → 24/12 (không có khi WEEKEND_MAKEUP_ENABLED=false) */
  streak?: StreakDto;
  /** CHG-030: mở bù quà cuối tuần ngày 25/12 */
  makeup?: MakeupDto;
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
  /** CHG-029: thẻ ước của thành viên – CHỈ lưu ở server (bản chụp), không bao giờ gửi ra API (BR-066) */
  giverUserId?: string;
  /** CHG-029: thẻ ước của thành viên – tên HIỆN TẠI của người tặng (server điền lúc trả về) */
  giver?: { name: string };
}

export interface OpenDto {
  day: number;
  date: string;
  /** Lượt thứ mấy trong ngày (1..N) */
  drawNo: number;
  /** Lượt thưởng chia sẻ (CHG-021) */
  isBonus: boolean;
  /** Tổng số lượt của ngày đó – cho nhãn "Lượt i / N" */
  drawsTotal: number;
  openedAt: string;
  gift: GiftSnapshot;
  code: string | null;
  answer: string | null;
  answeredAt: string | null;
  answerEdited: boolean;
  answerLocked: boolean;
  /** CHG-030: quà mở bù cuối tuần (mở ngày 25/12) */
  isMakeup?: boolean;
}

export interface OpenResponse extends DrawStateDto {
  open: OpenDto;
  alreadyOpened: boolean;
  /** CHG-030: số ngày cuối tuần còn chờ mở bù (chỉ ở POST /api/calendar/makeup) */
  makeupLeft?: number;
}

/** SCR-006: mọi quà đã mở của một ngày, theo lượt */
export interface DayOpensResponse {
  /** Lượt 1 (giữ tương thích R1) */
  open: OpenDto;
  opens: OpenDto[];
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
  /** CHG-029: thẻ ước của thành viên (Premium) – nội dung chỉ đọc */
  memberWish?: boolean;
  /** CHG-029: tên hiện tại của người tặng – chỉ trả cho Super Admin (để BTC công bố 25/12) */
  giverName?: string;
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
  /** Lượt 1..N trong ngày; isBonus = "Thưởng" (SCR-011, CHG-022) */
  drawNo: number;
  isBonus: boolean;
  /** CHG-030: lượt mở bù cuối tuần (mở ngày 25/12) */
  isMakeup?: boolean;
  openedAt: string;
  user: { id: string; displayName: string; username: string; avatarUrl: string | null };
  gift: { type: GiftType; title: string; fallback: boolean; /** CHG-029: thẻ ước của thành viên – tên hiện tại người tặng */ giverName?: string };
  delivery: Delivery | null;
  code: string | null;
  deliveredAt: string | null;
}

/** Bài ở Quảng trường – tuyệt đối không có tài khoản người viết (BR-034); chỉ có tên người viết TỰ CHỌN hiện (CHG-024) */
export interface PostDto {
  id: string;
  content: string;
  shape: OrnamentShape;
  /** Chỉ số màu 0 … 3 */
  color: number;
  /** Tên người chúc do người viết tự nhập; null = "Ẩn danh" (CHG-024) */
  signature: string | null;
  createdAt: string;
}

/** Nội dung gửi bài (CHG-024: `signature` tùy chọn – bỏ trống / null = ẩn danh) */
export interface CreatePostRequest {
  content: string;
  signature?: string | null;
}

export interface PostsResponse {
  /** Mới nhất trước */
  posts: PostDto[];
  /** Con trỏ trang kế (null = hết) */
  nextCursor: string | null;
  /** Tổng số bài */
  total: number;
}

/** Trạng thái Quảng trường của người đang đăng nhập hôm nay */
export interface PlazaStateDto {
  serverNow: string;
  today: string;
  phase: PlazaPhase;
  /** Gửi được bài (01 → 24/12) */
  canPost: boolean;
  /** SHARE_BONUS_DRAWS_PER_DAY > 0 */
  bonusEnabled: boolean;
  /** Hôm nay đã nhận lượt thưởng chia sẻ */
  bonusClaimedToday: boolean;
  /** Gửi bài bây giờ sẽ được +N lượt */
  bonusAvailable: boolean;
  /** Số lượt thưởng hôm nay (1; ngày gấp đôi = 2 – CHG-029) */
  bonusAmount: number;
}

export interface CreatePostResponse {
  post: PostDto;
  /** Bài này vừa cộng +1 lượt mở quà */
  bonusGranted: boolean;
  /** Hôm nay đã nhận lượt thưởng (gồm cả bài này nếu vừa được cộng) */
  bonusClaimedToday: boolean;
  /** Số lượt thưởng của hôm nay (1 / 2 – CHG-029) */
  bonusDraws: number;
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
  /** CHG-030: câu nhắc chuyên cần chạy sau câu trúng quà – streak (còn giữ chuỗi) · complete (đủ chuỗi) · null (không hiện) */
  reminder?: "streak" | "complete" | null;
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
  /** CHG-029: thẻ ước của thành viên – tên hiện tại của người tặng */
  giver?: { name: string };
  /** CHG-030: quà mở bù cuối tuần */
  isMakeup?: boolean;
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

// ---- CHG-035: Quản lý chi phí (admin) ----

export interface ExpenseDto {
  id: string;
  productName: string;
  /** Có thể bỏ trống */
  quantity: number | null;
  /** Tổng số tiền của khoản chi (VNĐ), không phải đơn giá */
  amount: number;
  createdAt: string;
  /** Tên hiển thị người ghi; null nếu tài khoản đã bị xóa */
  createdByName: string | null;
}

export interface ExpenseListDto {
  /** Mới ghi nhất trước */
  expenses: ExpenseDto[];
  /** Tổng `amount` của mọi khoản chi */
  total: number;
}

export interface ExpenseInput {
  productName: string;
  quantity: number | null;
  amount: number;
}
