# Christmas World – R1 Responsive Specification (Phase 2.5)

| | |
|---|---|
| Phiên bản | 1.1 – 07/12/2026 (v1.0: 30/11/2026) · thêm mục 5 "Ghi chú bản dựng" |
| Artboard có sẵn | 390 (mọi màn người tham gia) · 1440 (Lịch, Thẻ quà, Đăng nhập, Đăng ký, mọi màn Quản trị) · 390 (Kho quà) |
| Kích thước còn lại | 360 · 768 · 1280 được mô tả bằng quy tắc dưới đây (không vẽ thêm artboard để tiết kiệm thời gian) |

## 1. Breakpoint

| Tên | Khoảng | Lề ngang | Đặc điểm |
|---|---|---|---|
| xs | 360 – 389 | 16 | Mobile nhỏ: thu nhỏ ô lịch, quả châu, font số |
| sm | 390 – 767 | 20 | Mobile chuẩn (thiết kế gốc) |
| md | 768 – 1279 | 32 | Tablet: nội dung giữa màn, dialog thay bottom sheet |
| lg | 1280 – 1439 | 64 | Laptop: bố cục 2 cột như desktop, nhỏ hơn |
| xl | ≥ 1440 | 120 (container 1200) | Desktop (thiết kế gốc) |

Không chỉ thu nhỏ: điều hướng, bố cục và kiểu overlay đổi theo breakpoint như bảng dưới.

## 2. Người tham gia

| Màn | xs 360 | sm 390 | md 768 | lg 1280 | xl 1440 |
|---|---|---|---|---|---|
| **SCR-004 Lịch** | Ô ≈ 61 × 64, khe 6, số 26; quả châu 52; nhãn "Hôm nay" 10 px | Ô ≈ 65 × 68, số 30; quả châu 58; mọi thứ ở trên fold 844 | 1 cột giữa, rộng 640: lời chào + Countdown cùng 1 hàng; lưới ô 104, khe 12; CTA 320 giữa | 2 cột: trái 380, lưới ô 104 khe 12; lề 64 | 2 cột: trái 420, lưới ô 112 khe 14 |
| **SCR-005 / 006 Thẻ quà** | Overlay toàn màn; thẻ lề 16 | Overlay toàn màn | Modal 520, nền tối 78%, cuộn trong modal nếu cao > 90vh | Modal 520 | Modal 520 |
| **SCR-001 Đăng nhập** | Hero 230 + sheet | Hero 248 + sheet | Thẻ 480 giữa màn trên nền Đêm + lưới ô mờ phía sau | Chia đôi 50 / 50 | Chia đôi 50 / 50 |
| ~~**SCR-002 Đăng ký**~~ — **SUPERSEDED (CHG-006)**, màn đã bỏ; không triển khai | Stepper 3 bước, chip xuống dòng | Stepper 3 bước | 1 trang, thẻ full width – lề; cột Đêm thành băng ngang trên cùng (logo + stepper ngang) | Thẻ 2 cột 960 | Thẻ 2 cột 960 |
| ~~**SCR-003**~~ — **SUPERSEDED (CHG-006)**, màn đã bỏ; không triển khai | Như SCR-002 xs | 1 trang dọc | Thẻ 640 giữa | Thẻ 640 | Thẻ 640 |
| **SCR-007 Hồ sơ** | 1 cột | 1 cột | Thẻ 720: 1 cột | 2 cột: Thông tin · Đổi mật khẩu | 2 cột, max 960 |
| **Dialog / Menu** | Bottom sheet | Bottom sheet | Dialog giữa (max 480) · Menu = dropdown | Dropdown | Dropdown |
| **Toast** | Đáy giữa, trên CTA | Đáy giữa | Đáy giữa | Đáy phải | Đáy phải |

Cảnh minh họa (núi, đồi tuyết, dây đèn) là SVG co giãn theo chiều ngang; số bông tuyết giảm còn 8 ở xs.

## 3. Quản trị

| Thành phần | ≤ 767 | 768 – 1279 | ≥ 1280 |
|---|---|---|---|
| Điều hướng | Thanh trên 64 + nút menu → drawer trái | Rail icon 72 (tooltip tên) hoặc drawer | Sidebar 260 cố định |
| DataTable | Danh sách thẻ (UI-SCR-008-390): badge loại + trạng thái, tiêu đề, meta, nút "Sửa" / "Ẩn" | Bảng; ẩn cột phụ (Kho quà: gộp Trọng số vào %; Người dùng: ẩn Ngày tạo); cuộn ngang trong khung nếu cần | Bảng đầy đủ |
| FilterBar | Tab cuộn ngang + nút "Lọc" mở bottom sheet | 1 hàng, xuống dòng nếu thiếu chỗ | 1 hàng |
| SCR-009 Form | 1 cột; Xem trước thành mục thu gọn "Xem trước thẻ" cuối form; thanh "Hủy / Lưu" dính đáy | 1 cột + Xem trước bên dưới | 2 cột (form + xem trước 360) |
| Dialog | Bottom sheet | Dialog 480 | Dialog 480 |

## 4. Quy tắc chung

- Vùng bấm ≥ 44 px ở mọi breakpoint; ô lịch ở xs vẫn ≥ 59 px.
- Font nhỏ nhất 12 px (nhãn "Hôm nay" 10–11 px là ngoại lệ có `aria-label` đầy đủ).
- Không cuộn ngang trang (trừ bảng trong khung ở md).
- Ô hôm nay phải nằm trong màn hình đầu tiên ở mọi kích thước (fold 640 với 360 × 640 → lưới có thể dùng ô 56 khi chiều cao < 700).
- Ảnh meme: `max-width: 100%`, tối đa cao 360 (mobile) / 420 (desktop).
- Dùng container query cho CalendarGrid và GiftCard để dùng lại trong modal / trang.

## 5. Quảng trường (Phase 2 – CHG-021)

Chuyển bố cục theo **bề rộng của app** (< 720 px = mobile), không theo màn hình thiết bị.

| Phần | < 720 (xs 360 · sm 390) | ≥ 720 (md 768 · lg 1280 · xl 1440) |
|---|---|---|
| Header | 64 px: logo 26 · chip thưởng chỉ icon + "+1" / "Đã nhận" · nút nhạc | 78 px: logo 32 · tab "Lịch Advent / Quảng trường" · chip đầy đủ · nhạc · avatar |
| Zoom cảnh | `clamp(0.5, vw / 620, 0.72)`; nhân vật ở 62% chiều cao | `clamp(0.62, vh / 980, 1.05)`; nhân vật ở 72% |
| Ngắm cây | zoom ≈ (vw − 16) / 430 | zoom ≤ 1.32, theo (vh − 200) / 560 |
| Điều hướng | Chip đi nhanh + thanh tab 72 (Lịch Advent · Quảng trường · Điều ước) + nút D-pad | Panel Địa điểm 268 góc trái dưới + gợi ý phím |
| Prompt | Card trên chip, lề 10 | Card 500 giữa đáy |
| SCR-016 | Toàn màn, nút cố định đáy | Modal 580 |
| DLG-010 | Bottom sheet | Thẻ treo 340 cạnh vật trang trí |
| SCR-017 | Sheet từ dưới, cách đỉnh 64 | Panel phải 430 |
| Thẻ thành công | Sheet trên thanh tab | Card 380 góc phải trên |
| Tiền cảnh / tuyết | Cành thông scale 0.5 · ≤ 240 bông | Scale theo vh/900 · ≤ 240 bông |

## 6. Ghi chú bản dựng (07/12/2026)

- **Quản trị:** dưới 1280 px dùng thanh trên + drawer (không làm rail icon 72 ở 768 – 1279, đây là phương án "drawer" của bảng mục 3); từ 1280 px sidebar cố định 260.
- **Điểm đổi 768:** menu tài khoản và popup POP-001 đổi từ bottom sheet sang dropdown / modal tại 768 px (Đăng ký 3 bước không còn – CHG-006).
- Kiểm tra trực quan mới thực hiện ở **390 và 1440**. Các kích thước 360 · 768 · 1280 dựng theo quy tắc trong tài liệu này nhưng chưa được xem trên trình duyệt (V-03).
