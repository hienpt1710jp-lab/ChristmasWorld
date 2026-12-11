import type { Announcement } from "./define";

// POP-002 – chọn thông báo cần hiện và ghi "đã xem" (BR-051 → BR-053). Thuần logic, không đụng DOM → test được bằng Vitest.

export const SEEN_KEY_PREFIX = "cw-announce-seen:";
export const SEEN_MAX = 50;

/** Phần Storage mà module cần – test truyền bản giả */
export type SeenStore = Pick<Storage, "getItem" | "setItem">;

export function seenKey(userId: string): string {
  return `${SEEN_KEY_PREFIX}${userId}`;
}

/** Danh sách id đã xem của tài khoản trên trình duyệt này. Dữ liệu hỏng / không có Storage → coi như chưa xem gì */
export function readSeen(userId: string, store: SeenStore | null = defaultStore()): string[] {
  if (!store) return [];
  try {
    const raw = JSON.parse(store.getItem(seenKey(userId)) ?? "[]");
    return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

/** Ghi "đã xem" (mảng id, giữ tối đa SEEN_MAX cái mới nhất). Lỗi ghi (chế độ riêng tư, đầy bộ nhớ) bị bỏ qua */
export function markSeen(userId: string, id: string, store: SeenStore | null = defaultStore()): string[] {
  const next = [...readSeen(userId, store).filter((x) => x !== id), id].slice(-SEEN_MAX);
  if (!store) return next;
  try {
    store.setItem(seenKey(userId), JSON.stringify(next));
  } catch {
    /* bỏ qua */
  }
  return next;
}

function defaultStore(): SeenStore | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

/** Thông báo còn hạn vào ngày `today` (YYYY-MM-DD, ngày VN theo máy chủ), gồm cả hai đầu from / to */
export function activeAnnouncements(list: readonly Announcement[], today: string): Announcement[] {
  return list.filter((a) => a.from <= today && today <= a.to);
}

/**
 * BR-051: mỗi lượt vào tối đa 1 thông báo – cái còn hạn, chưa xem, có `from` mới nhất
 * (trùng `from` thì lấy id lớn hơn cho ổn định). Cái còn lại hiện ở lượt vào sau.
 */
export function pickAnnouncement(list: readonly Announcement[], today: string, seen: readonly string[]): Announcement | null {
  const open = activeAnnouncements(list, today).filter((a) => !seen.includes(a.id));
  if (!open.length) return null;
  return open.reduce((best, a) => (a.from > best.from || (a.from === best.from && a.id > best.id) ? a : best));
}

/** Trạng thái màn Lịch / lượt vào web tại thời điểm cân nhắc hiện popup */
export interface PopupContext {
  /** ANNOUNCEMENT_POPUP_ENABLED (từ /api/auth/me) */
  enabled: boolean;
  /** Đã đăng nhập */
  signedIn: boolean;
  /** Dữ liệu lịch đã tải xong */
  calendarLoaded: boolean;
  /** POP-001 đang mở, hoặc đã hiện trong lượt vào này */
  noticeShownThisVisit: boolean;
  /** Hiệu ứng mở quà / thẻ quà đang mở */
  giftOverlayOpen: boolean;
  /** Hộp thoại ngày 25/12 đang mở */
  christmasDialogOpen: boolean;
  /** Vào bằng deep link /?day= (cả lượt vào này nhường) */
  deepLink: boolean;
  /** Lượt vào này đã hiện một thông báo rồi */
  alreadyShownThisVisit: boolean;
}

/** BR-051 + BR-052: có được phép hiện POP-002 lúc này không (chưa tính còn thông báo nào để hiện hay không) */
export function canShowAnnouncement(c: PopupContext): boolean {
  return (
    c.enabled &&
    c.signedIn &&
    c.calendarLoaded &&
    !c.noticeShownThisVisit &&
    !c.giftOverlayOpen &&
    !c.christmasDialogOpen &&
    !c.deepLink &&
    !c.alreadyShownThisVisit
  );
}
