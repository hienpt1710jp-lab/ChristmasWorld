import { defineAnnouncement } from "./define";

// POP-003 (CHG-029): chức năng mới 12/12 – Lời chúc thêm lượt mở quà (14/12: +2) + Đổi tên – đặc quyền Premium.
export default defineAnnouncement({
  id: "2026-12-12-loi-chuc-doi-ten",
  from: "2026-12-12",
  to: "2026-12-24",
  theme: "night",
  badge: "Mới",
  pages: [
    {
      hero: "mailbox",
      kicker: "Tính năng mới",
      title: "Viết lời chúc, thêm lượt mở quà",
      body: ({ bonusAmount }) =>
        bonusAmount > 1 ? (
          <>
            Cây thông Quảng trường đang chờ treo lời chúc của bạn. Ông già Noel sẽ thưởng thêm cho bạn 1 lượt mở quà mỗi ngày – duy nhất hôm nay{" "}
            <span className="whitespace-nowrap">14/12</span> được <b>+{bonusAmount} lượt</b>.
          </>
        ) : (
          "Cây thông Quảng trường đang chờ treo lời chúc của bạn. Ông già Noel sẽ thưởng thêm cho bạn 1 lượt mở quà mỗi ngày."
        ),
      bullets: [["star", "Mặc định ẩn danh – muốn thì ký tên"]],
      primary: { label: "Tiếp" },
    },
    {
      hero: "nametag",
      kicker: "Tính năng mới",
      title: "Đổi tên – đặc quyền Premium",
      body: "Chán cái tên cũ? Thành viên Premium được đổi tên ngay trong Cài đặt tài khoản.",
      offer: "premium",
      primary: { label: "Đổi tên ngay", to: "/profile#ten-hien-thi" },
    },
  ],
});
