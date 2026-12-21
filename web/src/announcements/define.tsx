import type { ReactNode } from "react";
import type { IconName } from "../components/icons";

// POP-002 Popup thông báo (CHG-028). Mỗi thông báo = 1 file trong thư mục này, dùng chung khung AnnouncementModal.
// Thêm thông báo mới: tạo file `<id>.tsx` gọi defineAnnouncement(...) rồi liệt kê trong index.ts.

export type AnnouncementTheme = "night" | "festive" | "snow";
export type AnnouncementBadge = "Mới" | "Tin vui" | "Nhắc nhẹ";
/** Minh họa có sẵn: giỏ quà · xe tuần lộc + trăng · hộp quà lớn · tờ lịch 25 */
export type AnnouncementHeroKey = "basket" | "sleigh" | "gift" | "calendar" | "mailbox" | "nametag";
/** Hoặc ảnh riêng (webp ≤ 200 KB, 1040 × 424), bắt buộc có alt */
export type AnnouncementHero = AnnouncementHeroKey | { image: string; alt: string };
export type AnnouncementBulletIcon = Extract<IconName, string> & ("key" | "clock" | "basket" | "gift" | "info" | "calendar" | "star" | "check");

export interface AnnouncementPage {
  hero: AnnouncementHero;
  /** Nhãn nhỏ in hoa trên tiêu đề, VD "Tính năng mới" – ngày (dd/mm của `from`) tự nối phía sau */
  kicker: string;
  title: string;
  /** Nội dung – hoặc hàm theo ngày (CHG-029: chữ ngày 14/12 khác ngày thường) */
  body: ReactNode | ((ctx: AnnouncementContext) => ReactNode);
  /** 0–4 gạch đầu dòng có icon: [icon, nội dung] */
  bullets?: [AnnouncementBulletIcon, string][];
  /** Nút chính. Chưa tới trang cuối luôn là "Tiếp"; trang cuối dùng nhãn này, có `to` thì đóng rồi chuyển trang */
  primary: { label: string; to?: string };
  /** CHG-029: chèn khối lời mời Premium dưới đoạn văn */
  offer?: "premium";
}

/** Dữ liệu ngày hiện tại truyền vào popup (từ /api/calendar) */
export interface AnnouncementContext {
  today: string;
  /** Số lượt thưởng khi chia sẻ hôm nay (1; ngày gấp đôi = 2) */
  bonusAmount: number;
}

export interface Announcement {
  /** Không đổi sau khi phát hành – dùng để nhớ "đã xem" */
  id: string;
  /** Ngày VN (YYYY-MM-DD) so với giờ máy chủ – gồm cả hai đầu */
  from: string;
  to: string;
  theme: AnnouncementTheme;
  badge: AnnouncementBadge;
  /** 1–3 trang */
  pages: AnnouncementPage[];
  /** "none" = chỉ có nút chính (VD "Đã hiểu"), không có nút "Đóng" ở chân */
  dismiss?: "none";
  /** true = chỉ hiện nhãn `kicker`, không nối ngày dd/mm phía sau (CHG-036) */
  hideDate?: boolean;
}

export const ANNOUNCEMENT_MAX_PAGES = 3;
export const ANNOUNCEMENT_MAX_BULLETS = 4;
const DAY_RE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

/** Kiểm tra khi nạp module: sai cấu hình thì báo lỗi ngay lúc build / chạy thay vì hiện popup hỏng */
export function defineAnnouncement(a: Announcement): Announcement {
  const fail = (msg: string): never => {
    throw new Error(`Thông báo "${a.id || "?"}": ${msg}`);
  };
  if (!a.id || !/^[a-z0-9][a-z0-9-]*$/.test(a.id)) fail("id phải là chữ thường, số, gạch ngang");
  if (!DAY_RE.test(a.from) || !DAY_RE.test(a.to)) fail("from / to phải dạng YYYY-MM-DD");
  if (a.from > a.to) fail("from phải ≤ to");
  if (!["night", "festive", "snow"].includes(a.theme)) fail("theme không hợp lệ");
  if (!["Mới", "Tin vui", "Nhắc nhẹ"].includes(a.badge)) fail("badge không hợp lệ");
  if (a.pages.length < 1 || a.pages.length > ANNOUNCEMENT_MAX_PAGES) fail(`số trang phải từ 1 đến ${ANNOUNCEMENT_MAX_PAGES}`);
  a.pages.forEach((p, i) => {
    const at = `trang ${i + 1}`;
    if (!p.title.trim() || !p.kicker.trim()) fail(`${at} thiếu tiêu đề / nhãn`);
    if (!p.primary.label.trim()) fail(`${at} thiếu nhãn nút chính`);
    if (p.primary.to !== undefined && !(p.primary.to.startsWith("/") && !p.primary.to.startsWith("//"))) fail(`${at}: đích nút chính phải là đường dẫn nội bộ`);
    if (typeof p.hero === "object" && !p.hero.alt.trim()) fail(`${at}: ảnh riêng bắt buộc có alt`);
    if ((p.bullets?.length ?? 0) > ANNOUNCEMENT_MAX_BULLETS) fail(`${at}: tối đa ${ANNOUNCEMENT_MAX_BULLETS} gạch đầu dòng`);
  });
  return a;
}

/** "2026-12-10" → "10/12" */
export function announcementDate(a: Pick<Announcement, "from">): string {
  return `${a.from.slice(8, 10)}/${a.from.slice(5, 7)}`;
}
