# UI Reference – Christmas World R1

Bản HTML tĩnh xuất từ canvas Design (hướng A3 · Đêm Advent), dùng làm **tham chiếu giao diện** khi triển khai. Đọc cùng `../SCREEN_SPECIFICATION.md`, `../DESIGN_SYSTEM.md`, `../COMPONENT_SPECIFICATION.md`, `../RESPONSIVE_SPECIFICATION.md`.

## ⚠️ Cập nhật thiết kế 03/12/2026 (CHG-019) – đọc trước

Thiết kế mới nhất nằm trong **`screens-r1.1/`** (ảnh PNG chụp từ bản chạy thật, phản ánh các thay đổi do PO yêu cầu trực tiếp; chưa vẽ lại trên canvas Design). Quy tắc: **spec thắng**, rồi tới `screens-r1.1/`, rồi mới tới các file HTML cũ; file cũ ghi **Superseded** không được dùng làm căn cứ triển khai. Nội dung, lý do và phạm vi từng đợt: `../../SYSTEM_CHANGE_SPEC.md`.

### Thiết kế mới – `screens-r1.1/` (khung 390 × 844 hoặc 1440 × 900/960; ảnh dài = cuộn hết trang)

| File | Màn | CHG |
|---|---|---|
| `UI-SCR-001-390.png` · `UI-SCR-001-1440.png` | SCR-001 Đăng nhập (đang đóng tạo tài khoản) | 006, 007, 015 |
| `UI-SCR-001-signup-open-390.png` · `…-1440.png` | SCR-001 khi mở tạo tài khoản ("Đăng nhập / Tạo tài khoản") | 006, 007, 015 |
| `UI-POP-001-390.png` · `UI-POP-001-390-full.png` · `UI-POP-001-1440.png` | POP-001 hiện trước đăng nhập, nội dung mới | 005 |
| `UI-SCR-004-390.png` · `UI-SCR-004-1440.png` | SCR-004 Lịch ("Event đổi quà 25/12") | 007 |
| `UI-Menu-390.png` | Menu tài khoản ("Cài đặt tài khoản") | 006 |
| `UI-SCR-007-390.png` | SCR-007 Cài đặt tài khoản | 006 |
| `UI-SCR-008-1440.png` | SCR-008 Kho quà (có loại "Quà tặng") | 004 |
| `UI-SCR-009-present-1440.png` | SCR-009 Quà tặng + xem trước | 004 |
| `UI-SCR-009-riddle-1440.png` | SCR-009 Câu đố có ô Đáp án + xem trước đáp án / pháo tay | 008 |
| `UI-SCR-009-song-1440.png` | SCR-009 Bài hát: tải file nhạc + trình nghe thử | 009 |
| `UI-SCR-012-1440.png` | SCR-012 Người dùng (nút Tắt tài khoản / Bật lại, badge "Đã tắt") | 016 |
| `UI-DLG-009-deactivate-1440.png` · `UI-DLG-009-reactivate-1440.png` | DLG-009 Tắt / Bật lại tài khoản | 016 |

### File cũ đã bị thay thế (Superseded) – không dùng làm căn cứ

| File cũ | Thay bằng | Lý do |
|---|---|---|
| `screens/UI-SCR-001-390.html` · `UI-SCR-001-1440.html` | `screens-r1.1/UI-SCR-001-*` | Gộp đăng ký vào đăng nhập; bỏ nút "Tạo tài khoản", đổi nhãn |
| `screens/UI-SCR-002-*.html` (B1, B2, B3, 1440) · `wireframes/WF-SCR-002.html` | *(bỏ màn)* → SCR-001 | CHG-006 |
| `screens/UI-SCR-003-390.html` · `wireframes/WF-SCR-003.html` | *(bỏ màn)* | CHG-006 |
| `screens/UI-SCR-007-390.html` · `wireframes/WF-SCR-007.html` | `screens-r1.1/UI-SCR-007-390.png` | Bỏ tên hiển thị, hồ sơ tùy chọn, đổi tên màn |
| `screens/UI-POP-001-*.html` | `screens-r1.1/UI-POP-001-*.png` | Nội dung chữ đổi; hiện trước đăng nhập |
| `screens/UI-SCR-004-390.html` · `UI-SCR-004-1440.html` · `UI-Menu-390.html` | `screens-r1.1/UI-SCR-004-*` · `UI-Menu-390` | Đổi chữ dòng đếm ngược, mục menu |
| `screens/UI-SCR-009-1440.html` | `screens-r1.1/UI-SCR-009-*` | Thêm loại Quà tặng, Đáp án, tải nhạc |
| `screens/UI-SCR-012-1440.html` | `screens-r1.1/UI-SCR-012-1440.png` | Thêm Tắt / bật tài khoản |
| `screens/UI-SCR-008-1440.html` | `screens-r1.1/UI-SCR-008-1440.png` | Loại "Quà tặng" |

Các file còn lại trong `screens/` (DLG-001/002/003, SCR-004-opened, SCR-005, SCR-006, SCR-010/011/013/014, MUSIC-states, DS-Foundations…) **không đổi**, vẫn là căn cứ. Lưu ý: `UI-SCR-005-types.html` chưa có biến thể Quà tặng / đáp án câu đố / trình phát bài hát – xem ảnh SCR-009 mới và `COMPONENT_SPECIFICATION.md` (GiftCard).

Ảnh mới chụp ở trạng thái app ngày 03/12/2026 (người dùng Super Admin; dữ liệu thật của DB hiện tại). Bản vẽ lại bằng canvas Design chưa làm.

## Cách dùng

- Mở file `.html` bằng trình duyệt để xem. Mỗi file là một khung cố định (rộng × cao ghi trong bảng), không phải trang responsive.
- Lấy màu, khoảng cách, bo góc, cỡ chữ, icon SVG trực tiếp từ inline style. Khi code, đổi sang CSS variables trong `DESIGN_SYSTEM.md` thay vì chép mã màu.
- Font đang tải từ Google Fonts **chỉ để xem**. Bản chạy LAN phải tự host `.woff2` (DB-03).
- Nội dung chữ là chữ thật (microcopy đã duyệt), dữ liệu là dữ liệu mẫu (Minh Anh, Quốc Bảo…).
- Nếu HTML tham chiếu khác spec, **spec thắng**.

## Ô lịch – `calendar-tiles/`

- `day-01.svg` → `day-24.svg`: motif minh họa từng ngày (viewBox 64 × 68, phủ toàn ô kiểu `slice`).
- `tiles.json`: nền CSS (màu đặc / chấm / sọc), màu motif, màu số, vị trí số, quy tắc trạng thái trên nền tối, ô 25/12 đặc biệt.
- `preview.html`: xem nhanh 24 ô ở trạng thái đầy đủ màu (như "Hôm nay").

## Màn UI – `screens/` (34 file)

| File | Màn | Khung (px) |
|---|---|---|
| `screens/UI-DLG-001-390.html` | DLG-001 · Quên mật khẩu · 390 | 390 × 844 |
| `screens/UI-DLG-002-390.html` | DLG-002 · Chưa đến / Đã lỡ (toast) · 390 | 390 × 844 |
| `screens/UI-DLG-003-390.html` | DLG-003 · Ô 25/12 · 390 | 390 × 844 |
| `screens/UI-MUSIC-states.html` | GL-04 · Nút nhạc nền – trạng thái & quy tắc | 1000 × 960 |
| `screens/UI-Menu-390.html` | Menu tài khoản (avatar) · 390 | 390 × 844 |
| `screens/UI-POP-001-1440.html` | POP-001 · Thông báo đổi quà · 1440 | 1440 × 1000 |
| `screens/UI-POP-001-390-full.html` | POP-001 · 390 · toàn bộ nội dung khi cuộn | 390 × 1720 |
| `screens/UI-POP-001-390.html` | POP-001 · Thông báo đổi quà · 390 (màn đầu) | 390 × 844 |
| `screens/UI-SCR-001-1440.html` | SCR-001 · Đăng nhập · 1440 | 1440 × 900 |
| `screens/UI-SCR-001-390.html` | SCR-001 · Đăng nhập · 390 | 390 × 844 |
| `screens/UI-SCR-002-1440.html` | SCR-002 · Đăng ký · 1440 (1 trang) | 1440 × 1240 |
| `screens/UI-SCR-002-390-B1.html` | SCR-002 · Đăng ký B1 · 390 | 390 × 900 |
| `screens/UI-SCR-002-390-B2.html` | SCR-002 · Đăng ký B2 · 390 | 390 × 844 |
| `screens/UI-SCR-002-390-B3.html` | SCR-002 · Đăng ký B3 · 390 | 390 × 1060 |
| `screens/UI-SCR-003-390.html` | SCR-003 · Hoàn thiện hồ sơ · 390 | 390 × 1080 |
| `screens/UI-SCR-004-1440.html` | SCR-004 · Lịch · 1440 | 1440 × 960 |
| `screens/UI-SCR-004-390-music.html` | GL-04 · Nhạc bắt đầu phát lần đầu · 390 | 390 × 844 |
| `screens/UI-SCR-004-390-opened.html` | SCR-004 · Lịch · 390 · hôm nay đã mở | 390 × 844 |
| `screens/UI-SCR-004-390.html` | SCR-004 · Lịch · 390 · hôm nay chưa mở | 390 × 844 |
| `screens/UI-SCR-005-1440.html` | SCR-005 · Thẻ quà · 1440 (modal) | 1440 × 960 |
| `screens/UI-SCR-005-390.html` | SCR-005 · Thẻ quà Câu đố · 390 | 390 × 844 |
| `screens/UI-SCR-005-types.html` | SCR-005 · Biến thể thẻ quà | 1744 × 900 |
| `screens/UI-SCR-006-390.html` | SCR-006 · Xem lại quà · 390 | 390 × 844 |
| `screens/UI-SCR-007-390.html` | SCR-007 · Hồ sơ · 390 | 390 × 1780 |
| `screens/UI-SCR-008-1440.html` | SCR-008 · Kho quà · 1440 | 1440 × 900 |
| `screens/UI-SCR-008-390.html` | SCR-008 · Kho quà · 390 (bảng → thẻ) | 390 × 844 |
| `screens/UI-SCR-009-1440.html` | SCR-009 · Thêm / sửa quà · 1440 | 1440 × 1060 |
| `screens/UI-SCR-010-1440.html` | SCR-010 · Câu trả lời (Super Admin thấy tên) · 1440 | 1440 × 1000 |
| `screens/UI-SCR-011-1440.html` | SCR-011 · Ai trúng quà gì · 1440 | 1440 × 900 |
| `screens/UI-SCR-012-1440.html` | SCR-012 · Người dùng · 1440 | 1440 × 900 |
| `screens/UI-SCR-012-DLG004.html` | DLG-004 · Đặt lại mật khẩu · 1440 | 1440 × 900 |
| `screens/UI-SCR-013-1440.html` | SCR-013 · Cài đặt · 1440 | 1440 × 900 |
| `screens/UI-SCR-014-390.html` | SCR-014 · Trang lỗi (Không có quyền) · 390 | 390 × 844 |
| `screens/DS-Foundations.html` | Design System · Đêm Advent (A3) | 1440 × 3900 |

## Wireframe – `wireframes/` (14 file)

Bố cục, thứ tự thông tin, điều hướng (nhãn "→ SCR-xxx") và mọi trạng thái Loading / Empty / Error / Success – kể cả các trạng thái chưa có bản UI.

| File | Màn | Khung (px) |
|---|---|---|
| `wireframes/WF-SCR-001.html` | SCR-001 · Đăng nhập | 956 × 1420 |
| `wireframes/WF-SCR-002.html` | SCR-002 · Đăng ký – 3 bước | 1832 × 1820 |
| `wireframes/WF-SCR-003.html` | SCR-003 · Hoàn thiện hồ sơ lần đầu | 956 × 1540 |
| `wireframes/WF-SCR-004.html` | SCR-004 · Màn hình Lịch (Home) | 1378 × 2500 |
| `wireframes/WF-SCR-005.html` | SCR-005 · Mở quà · Thẻ quà (11 loại) | 1816 × 2300 |
| `wireframes/WF-SCR-006.html` | SCR-006 · Xem lại quà đã mở | 956 × 1360 |
| `wireframes/WF-SCR-007.html` | SCR-007 · Hồ sơ cá nhân | 956 × 2020 |
| `wireframes/WF-SCR-008.html` | SCR-008 · Kho quà online | 1408 × 1900 |
| `wireframes/WF-SCR-009.html` | SCR-009 · Thêm / sửa quà | 1408 × 2240 |
| `wireframes/WF-SCR-010.html` | SCR-010 · Câu trả lời | 1408 × 1540 |
| `wireframes/WF-SCR-011.html` | SCR-011 · Ai trúng quà gì | 1408 × 1540 |
| `wireframes/WF-SCR-012.html` | SCR-012 · Người dùng | 1408 × 1840 |
| `wireframes/WF-SCR-013.html` | SCR-013 · Cài đặt | 1408 × 1480 |
| `wireframes/WF-SCR-014.html` | SCR-014 · Trang lỗi chung (Proposed) | 956 × 1060 |
