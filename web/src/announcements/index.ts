import type { Announcement } from "./define";
import gioQua from "./2026-12-10-gio-qua";
import loiChucDoiTen from "./2026-12-12-loi-chuc-doi-ten";
import nhacDoiQua from "./2026-12-20-nhac-doi-qua-25-12";

/**
 * Danh sách thông báo đang phát hành. Thêm thông báo mới: tạo file trong thư mục này rồi liệt kê ở đây.
 * Đợt `winner_ticker` chỉ phát hành "2026-12-10-gio-qua" (mẫu Tin vui / Nhắc nhẹ trong prototype chỉ để minh họa khung).
 */
export const ANNOUNCEMENTS: readonly Announcement[] = [gioQua, loiChucDoiTen, nhacDoiQua];

export type { Announcement } from "./define";
