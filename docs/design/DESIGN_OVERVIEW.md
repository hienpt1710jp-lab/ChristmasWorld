# Christmas World – R1 Design Overview

| | |
|---|---|
| Phiên bản | 1.0 – bàn giao cho Claude Code (30/11/2026) |
| Nguồn | `R1_REQUIREMENTS.md` v1.0 · `R1_DESIGN_BRIEF.md` v1.0 · `DECISION_LOG.md` (D-001 → D-056) · các quyết định thiết kế DQ-01 → DQ-06 |
| Canvas | Design artifact "Christmas World – R1 UI/UX": trang 2.1 Discovery · 2.2 Direction · 2.3 Wireframe · 2.4 UI · 2.6 Design System |
| Go-live | ≤ 06/12/2026 – toàn bộ màn Must đã có UI |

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

| ID | Quyết định | BA cần cập nhật |
|---|---|---|
| DQ-01 | Thêm đánh dấu "Đã trao" cho quà trao tận tay (Should) | FR mới + State Transition |
| DQ-02 | Xóa quà khi chưa ai trúng, có xác nhận | Làm rõ FR-022 |
| DQ-03 | Nhật ký quản trị chỉ lưu, không có màn xem ở R1 | – |
| DQ-04 | Đếm ngược tới 11:11 ngày 25/12 trên màn Lịch | Ghi nhận UI enhancement |
| DQ-05 | Ngày bắt đầu lịch: 01 → 24/12, chỉ đổi khi chưa tới ngày đang đặt | Làm rõ FR-028 |
| DQ-06 | FR-012 Xem lại quà nâng lên Must | Priority Matrix |
| DQ-07 | Popup POP-001 "Thông báo mùa đổi quà" hiện 1 lần / tài khoản trên Lịch, xem lại từ menu | Thêm FR mới. PO: nội dung chỉ là thông báo, bỏ qua phần khác cơ chế Gift Pool |
| DQ-08 | Nhạc nền luôn bật mặc định + nút bật / tắt ở mọi màn (GL-04); phát sau thao tác đầu tiên do trình duyệt chặn tự phát | Thêm FR mới; BTC cung cấp file nhạc có giấy phép |
| DIR | Hướng A3 · Đêm Advent | – |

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
