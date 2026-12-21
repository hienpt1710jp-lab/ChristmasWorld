import { defineAnnouncement } from "./define";

// CHG-036: nhắc sự kiện đổi quà 25/12 (nội dung thể lệ lấy từ POP-001 "Thể lệ đổi quà" của BTC).
// Hiện 20/12 → 24/12; hết hạn trước 25/12 vì ngày đó đã có hộp thoại riêng của ngày Giáng sinh.
// PO chỉnh 21/12: còn 1 trang, không hiện ngày phát hành cạnh nhãn.

const EVENT_DAY = Date.UTC(2026, 11, 25);

/** Số ngày từ `today` (YYYY-MM-DD) tới 25/12/2026 */
function daysToEvent(today: string): number {
  const t = Date.UTC(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 1, Number(today.slice(8, 10)));
  return Math.round((EVENT_DAY - t) / 86_400_000);
}

function lead(today: string): string {
  const d = daysToEvent(today);
  if (d <= 0) return "Hôm nay là ngày đổi quà!";
  if (d === 1) return "Ngày mai là sự kiện đổi quà rồi!";
  return `Chỉ còn ${d} ngày nữa là tới sự kiện đổi quà.`;
}

export default defineAnnouncement({
  id: "2026-12-20-nhac-doi-qua-25-12",
  from: "2026-12-20",
  to: "2026-12-24",
  theme: "festive",
  badge: "Nhắc nhẹ",
  hideDate: true,
  pages: [
    {
      hero: "calendar",
      kicker: "Nhắc nhẹ",
      title: "Sự kiện đổi quà – 25/12",
      body: ({ today }) => (
        <>
          <b>{lead(today)}</b> Mọi người đã mua quà chưa nhỉ?
        </>
      ),
      bullets: [
        ["info", "Ngân sách tối đa 100.000 VNĐ / món quà"],
        ["calendar", "24/12 – mang quà đến công ty, đặt dưới gốc cây thông Noel"],
        ["gift", "25/12 – chính thức: bốc thăm, đổi quà"],
        ["check", "Xem lại thể lệ bất cứ lúc nào: menu tài khoản → Thể lệ đổi quà"],
      ],
      primary: { label: "Đã nhớ, hẹn 25/12!" },
    },
  ],
});
