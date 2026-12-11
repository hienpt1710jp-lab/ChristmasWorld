import { ClownFace } from "../components/illustrations";
import { defineAnnouncement } from "./define";

// Thông báo đầu tiên (đợt winner_ticker): Giỏ quà + dải thông báo trúng quà. Nội dung đúng SCREEN_SPECIFICATION POP-002.
export default defineAnnouncement({
  id: "2026-12-10-gio-qua",
  from: "2026-12-10",
  // CHG-029 (BR-069): rút hạn còn 11/12 – từ 12/12 không hiện cho ai nữa, POP-003 chỉ báo chức năng mới
  to: "2026-12-11",
  theme: "night",
  badge: "Mới",
  pages: [
    {
      hero: "basket",
      kicker: "Tính năng mới",
      title: "Giỏ quà đã mở",
      body: (
        <>
          Mọi món quà bạn nhận mùa Giáng sinh này giờ nằm gọn trong một chiếc giỏ – xem lại lúc nào lòng đau lúc đó, vì bạn đã trượt quá nhiều <ClownFace />
        </>
      ),
      primary: { label: "Tiếp" },
    },
    {
      hero: "sleigh",
      kicker: "Tính năng mới",
      title: "Tuần lộc đưa tin",
      body: (
        <>
          Tuần lộc đã chạy hết công suất, ông già Noel đã phát hết công lực. Còn may mắn có tìm đến hay không thì phải xem nhân phẩm. <ClownFace />
        </>
      ),
      primary: { label: "Mở Giỏ quà", to: "/gifts" },
    },
  ],
});
