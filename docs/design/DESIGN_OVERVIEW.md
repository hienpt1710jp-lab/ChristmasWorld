# Christmas World – R1 Design Overview

| | |
|---|---|
| Phiên bản | 1.2 – 07/12/2026 (CHG-023; v1.0: bàn giao cho Claude Code 30/11/2026; bản dựng xong 01/12/2026) |
| Nguồn | `R1_REQUIREMENTS.md` v1.2 · `R1_DESIGN_BRIEF.md` v1.0 · `DECISION_LOG.md` (D-001 → D-079) · các quyết định thiết kế DQ-01 → DQ-08 (D-061 → D-068); thay đổi sau bàn giao: CHG-001 → CHG-023 (`../CHANGE_REQUESTS.md`, `../SYSTEM_CHANGE_SPEC.md`) |
| Canvas | Design artifact "Christmas World – R1 UI/UX": trang 2.1 Discovery · 2.2 Direction · 2.3 Wireframe · 2.4 UI · 2.6 Design System |
| Go-live | ≤ 06/12/2026 – toàn bộ màn Must đã có UI |
| Bản dựng | Đã code toàn bộ màn (01/12/2026). Đối chiếu trực quan và những chỗ khác spec: mục 7 và `DESIGN_VALIDATION_REPORT.md` mục 6 |

## 1. Sản phẩm

Lịch Advent kỹ thuật số nội bộ cho < 20 đồng nghiệp, chạy trong LAN, 01 → 25/12/2026. Mỗi người mở 1 ô / ngày để nhận 1 quà online ngẫu nhiên; ban tổ chức quản lý kho quà. Mục tiêu: vui vẻ giải trí.

Vòng trải nghiệm cốt lõi: **thấy ngay ô hôm nay → hồi hộp mở hộp → bất ngờ → (trả lời / lưu mã) → muốn quay lại ngày mai.**

## 2. Người dùng

Khách · Người tham gia · Admin (người tham gia + quản lý quà, xem câu trả lời ẩn danh) · Super Admin (toàn quyền). Ma trận quyền: `DESIGN_DISCOVERY.md` mục 2.2.

## 3. Hướng thiết kế: A3 · Đêm Advent

Kết hợp nền đêm núi tuyết (ảnh tham khảo 1) với 25 ô lịch minh họa kiểu Advent patchwork (ảnh tham khảo 2), chốt theo góp ý 30/11.

- **Người tham gia:** nền Đêm 900, tuyết rơi, dây đèn; ô hôm nay viền vàng nổi bật nhất; nút chính vàng trên nền tối, đỏ trên thẻ trắng.
- **Quản trị:** nền sáng Tuyết 50, cùng token, không minh họa.
- **Font:** Dancing Script (logo, tiêu đề) · Caveat Brush (chỉ số ngày) · Be Vietnam Pro (mọi nội dung).

## 4. Nguyên tắc thiết kế

1. Ô hôm nay luôn thấy ngay, không cần cuộn (mobile 390 × 844).
2. Trạng thái không chỉ phân biệt bằng màu: khóa, nhãn, icon loại quà, "11:11".
3. Tiết chế đỏ: chỉ cho nút chính, số ngày, ruy băng, nhãn "Hôm nay".
4. Mọi màn có đường quay về Lịch; không ngõ cụt.
5. Mọi lỗi hiện tại chỗ, giữ dữ liệu đã nhập; mọi banner / lỗi có icon + chữ.
6. Hiệu ứng ngắn, bỏ qua được, tôn trọng `prefers-reduced-motion`.
7. Chạy LAN: font, icon, minh họa đóng gói cùng web.

## 5. Quyết định thiết kế đã chốt

Đã được BA ghi nhận vào `R1_REQUIREMENTS.md` v1.2 và `DECISION_LOG.md` (07/12/2026) – tồn đọng V-02 đã đóng.

| ID | Quyết định | Ghi nhận ở |
|---|---|---|
| DQ-01 | Thêm đánh dấu "Đã trao" cho quà trao tận tay (Should) | D-061 · FR-029 · State Transition mục 8 · AC-017 |
| DQ-02 | Xóa quà khi chưa ai trúng, có xác nhận | D-062 · FR-022 · UC-005 E5 · AC-018 |
| DQ-03 | Nhật ký quản trị chỉ lưu, không có màn xem ở R1 | D-063 · DATA-01 |
| DQ-04 | Đếm ngược tới 11:11 ngày 25/12 trên màn Lịch | D-064 · FR-030 |
| DQ-05 | Ngày bắt đầu lịch: 01 → 24/12, chỉ đổi khi chưa tới ngày đang đặt | D-065, D-072 · FR-028 · BR-028 · AC-019 |
| DQ-06 | FR-012 Xem lại quà nâng lên Must | D-066 · Priority Matrix mục 13 |
| DQ-07 | Popup POP-001 "Thông báo mùa đổi quà" hiện 1 lần / tài khoản trên Lịch, xem lại từ menu. PO: nội dung chỉ là thông báo, bỏ qua phần khác cơ chế Gift Pool. **Từ CHG-005:** hiện trước đăng nhập, 1 lần / trình duyệt | D-067 · FR-031 |
| DQ-08 | Nhạc nền luôn bật mặc định + nút bật / tắt ở mọi màn (GL-04); phát sau thao tác đầu tiên do trình duyệt chặn tự phát; BTC cung cấp file nhạc có giấy phép | D-068 · FR-032 |
| DIR | Hướng A3 · Đêm Advent | – |

> **Lưu ý đánh số:** `DESIGN_DISCOVERY.md` mục 8.2 cũng dùng DQ-07 → DQ-14 cho các "quy tắc chi tiết" (độ dài trường, trường bắt buộc theo loại quà…). Hai bộ mã trùng nhau; trong Decision Log các quy tắc đó là D-069 – hãy dùng mã D-0xx khi nhắc tới.

## 6. Bộ tài liệu

| File | Nội dung |
|---|---|
| `DESIGN_DISCOVERY.md` | Phase 2.1 đầy đủ: scope, inventory, câu hỏi DQ, phản biện UX |
| `SITEMAP.md` · `USER_FLOW.md` | Sitemap, điều hướng, 8 user flow |
| `DESIGN_DIRECTION.md` | 3 hướng + A2, A3 và lý do chọn |
| `SCREEN_SPECIFICATION.md` | Spec 14 màn + dialog cho developer |
| `DESIGN_SYSTEM.md` | Tokens (CSS variables), typography, motion |
| `COMPONENT_SPECIFICATION.md` | Component, props, trạng thái, a11y |
| `RESPONSIVE_SPECIFICATION.md` | 1440 · 1280 · 768 · 390 · 360 |
| `DESIGN_VALIDATION_REPORT.md` | Tự kiểm tra + danh sách vấn đề còn mở |
| Canvas – trang 2.3 | WIREFRAME (14 màn + trạng thái) |
| Canvas – trang 2.4 | UI_DESIGN (DS + 30 artboard) |
| `ui-reference/` | Ảnh tham chiếu HTML đã xuất từ canvas (wireframe, UI, 24 motif ô lịch) – dùng để đối chiếu khi dựng |

## 7. Trạng thái bản dựng (07/12/2026)

- **Đã code** toàn bộ màn Must và Should: SCR-001 → SCR-014, POP-001, GL-04 và các dialog. Mã nguồn: `web/src/` (Vite + React + Tailwind 4); token trong `DESIGN_SYSTEM.md` map sang `@theme` ở `web/src/styles/app.css`.
- **Font tự host** bằng `@fontsource` (Be Vietnam Pro, Dancing Script, Caveat Brush) – không gọi Google Fonts khi chạy LAN (DB-03, V-08 đã đóng). 24 motif ô lịch dùng lại từ `ui-reference/calendar-tiles/` (đã bỏ metadata) ở `web/public/tiles/`.
- **Khác spec 1.0:** tên đăng nhập 2 – 30 ký tự (= tên hiển thị từ CHG-006), ảnh quà nhận WebP / GIF, cài đặt ngày bắt đầu không chọn ngày đã qua, nút nhạc tự ẩn khi chưa có file, thêm deep link `/?day=dd` – bảng đầy đủ ở cuối `SCREEN_SPECIFICATION.md`.
- **Chưa đối chiếu trực quan:** SCR-007 (đã đổi nội dung), SCR-010, upload ảnh meme, khu Quản trị trên mobile, hiệu ứng mở hộp OVL-001, kích thước 360 / 768 / 1280 – xem `DESIGN_VALIDATION_REPORT.md` mục 6.
