# Christmas World – R1 Design Validation Report (Phase 2.7)

> **Lưu ý (CHG-019, 03/12/2026):** báo cáo này kiểm bản thiết kế 30/11/2026. Các mục về màn Đăng ký / Hoàn thiện hồ sơ (SCR-002, SCR-003) không còn áp dụng vì hai màn đã bỏ (CHG-006). Thiết kế hiện hành: `SCREEN_SPECIFICATION.md` v1.1 và `ui-reference/screens-r1.1/`.

| | |
|---|---|
| Ngày | 30/11/2026 |
| Phạm vi | Toàn bộ thiết kế R1 – hướng A3 Đêm Advent |
| Cách kiểm tra | Đối chiếu tự động mã FR / BR / UC trong `R1_REQUIREMENTS.md` với `SCREEN_SPECIFICATION.md`; tính tương phản màu bằng công thức WCAG; rà từng màn theo checklist brief (UI-AC-01 → 10) |
| Giới hạn | Artboard **chưa được render để kiểm tra trực quan** (quy tắc canvas không cho tự chạy kiểm tra) → cần bạn xem trên canvas (mục 4, V-01) |
| Cập nhật 07/12/2026 | Thêm **mục 6 – đối chiếu bản dựng**; đóng V-02, V-08, V-09 (mục 4). Phần còn lại giữ nguyên làm lịch sử của bản 30/11 |

## 1. Trả lời 9 câu hỏi kiểm tra

| # | Câu hỏi | Kết quả |
|---|---|---|
| 1 | Mọi Functional Requirement có màn / UI? | **Đạt.** 24 FR Must / Should (trừ FR-007, FR-025 – Won't), 27 BR, 9 UC đều xuất hiện trong spec. DATA-01 không có UI theo DQ-03 |
| 2 | Có chức năng bị bỏ sót? | **Không.** Thêm 3 mục đã duyệt ngoài Requirement: "Đã trao" (DQ-01), Xóa quà (DQ-02), đếm ngược (DQ-04) – BA cần cập nhật tài liệu |
| 3 | User Flow khớp Business Flow? | **Đạt.** UF-01 → UF-08 khớp UC-001 → UC-009 và User Journey mục 7; luồng mở quà có đủ E1 → E6 của UC-004 |
| 4 | Trạng thái nghiệp vụ đầy đủ? | **Đạt.** Ô ngày: 6 trạng thái + "hôm nay đã mở" · Quà: Đang hiện / Đã ẩn / Hết · Mã: chưa cấp / đã cấp (che với Admin) · Câu trả lời: chưa / đã lưu / đã khóa · Lịch chưa đặt ngày bắt đầu · sau 25/12 |
| 5 | Màn không có đường điều hướng hợp lý? | **Không có.** Mọi màn có đường về Lịch; Quản trị có "Về Lịch"; trang lỗi có nút quay về |
| 6 | Responsive tốt? | **Đạt một phần.** Có artboard 390 + 1440 cho màn chính; 360 · 768 · 1280 mới có quy tắc trong `RESPONSIVE_SPECIFICATION.md`, chưa vẽ (V-03) |
| 7 | Component nhất quán? | **Đạt.** Mọi artboard UI sinh từ cùng một bộ token / component (generator); khu Quản trị dùng cùng token với nền sáng |
| 8 | Triển khai được bằng HTML / CSS / JS? | **Đạt.** Chỉ dùng flex / grid, SVG nội tuyến, CSS gradient cho họa tiết; không cần thư viện đồ họa. Motif ô lịch định nghĩa dạng dữ liệu (`gen/advent.py`) → xuất SVG sprite |
| 9 | Có chỗ người dùng không biết làm gì tiếp? | **Đã xử lý:** ô trước go-live bấm không phản hồi (AC-006) → thêm chú thích "Ô tối: ngày đã qua"; sau khi mở quà luôn có "Về lịch"; hôm nay đã mở → CTA đổi thành "Xem lại quà hôm nay" |

## 2. Checklist nghiệm thu brief

| ID | Tiêu chí | Kết quả |
|---|---|---|
| UI-AC-01 | Đủ màn Must ở 390 và 1440 | Đạt với Lịch, Thẻ quà, Đăng nhập, Đăng ký, Quản trị (1440). SCR-003 chỉ có 390 (desktop theo quy tắc responsive) |
| UI-AC-02 | Lịch đủ 6 trạng thái, không chỉ bằng màu | Đạt – khóa, nhãn "Hôm nay", icon loại quà, "11:11" |
| UI-AC-03 | Ô hôm nay nổi bật nhất | Đạt – minh họa đủ màu + viền vàng + glow + nhãn; ô tương lai phủ sương đêm |
| UI-AC-04 | Thẻ quà 11 loại, sao chép mã, ô trả lời 3 trạng thái | Đạt – 11 loại trong wireframe, 6 biến thể có UI hoàn chỉnh; 5 loại còn lại (chuyện hài, meme, link, bài hát, thử thách) dùng cùng khung (V-04) |
| UI-AC-05 | Đăng ký đủ lỗi E1 – E4, bộ đếm tag | Đạt (lỗi ở wireframe WF-SCR-002; UI có bộ đếm 3/5) |
| UI-AC-06 | Khác biệt Admin / Super Admin | Đạt – sidebar ẩn nhóm "Chỉ Super Admin", mã che, câu trả lời ẩn danh, trang "Không có quyền" |
| UI-AC-07 | Tiếng Việt có dấu, chữ dài không cắt | Đạt về font (cả 3 font có tiếng Việt; Caveat Brush chỉ cho chữ số). Chữ dài: cần xem trực quan (V-01) |
| UI-AC-08 | Tương phản ≥ 4.5:1, vùng bấm ≥ 44 | Đạt sau khi sửa viền input (mục 3) |
| UI-AC-09 | Hiệu ứng mở quà ngắn, bỏ qua được | Đạt – 1,4 s, chạm để bỏ qua, reduce-motion |
| UI-AC-10 | Không emoji, không giống template dashboard | Đạt – icon SVG nét; khu Quản trị có nhận diện riêng (logo script, badge có icon) |

## 3. Tương phản màu (WCAG)

| Cặp màu | Tỉ lệ | Yêu cầu | |
|---|---|---|---|
| Chữ chính `#14274A` / Tuyết | 13.6 | 4.5 | Đạt |
| Chữ phụ `#4A5B78` / trắng | 6.9 | 4.5 | Đạt |
| Chữ phụ tối `#B9CDE6` / Đêm | 9.2 | 4.5 | Đạt |
| Trắng / Đỏ Noel (nút, nhãn "Hôm nay") | 4.7 | 4.5 | Đạt |
| Chữ tối / Vàng sao (nút trên nền tối) | 10.2 | 4.5 | Đạt |
| Số ô đã qua `#9DB0C8` / `#22385A` | 5.3 | 4.5 | Đạt |
| Đỏ / Băng (số ngày 30–48 px) | 3.5 | 3.0 (chữ lớn) | Đạt |
| Placeholder `#5E6F86` / trắng | 5.1 | 4.5 | Đạt |
| Vàng / Đêm (viền ô hôm nay) | 8.4 | 3.0 | Đạt |
| Viền input cũ `#8EA6C4` / trắng | 2.5 | 3.0 (thành phần UI) | **Không đạt → đã sửa** thành `#748CAE` (3.4), áp dụng cho input, select, chip; đã xuất lại 31 artboard |

## 4. Vấn đề cần xử lý

| ID | Mức | Vấn đề | Đề xuất / người làm |
|---|---|---|---|
| V-01 | Cao | Artboard chưa được kiểm tra trực quan (tràn chữ, chồng lớp, chiều cao frame) | Bạn xem canvas trang 2.4, đánh dấu bằng comment; tôi sửa |
| V-02 | Đã đóng | Tài liệu BA chưa phản ánh DQ-01 → DQ-06 và hướng A3 | **07/12:** `R1_REQUIREMENTS.md` v1.2 và `DECISION_LOG.md` (D-060 → D-079) đã cập nhật, gồm cả DQ-07 / DQ-08 |
| V-03 | Trung bình | 360 · 768 · 1280 chưa có artboard | Đủ để code theo quy tắc; nếu cần, vẽ thêm Lịch ở 768 và 360 |
| V-04 | Trung bình | 5 loại thẻ quà chỉ có ở wireframe | Code theo khung GiftCard chung; vẽ thêm nếu bạn muốn duyệt |
| V-05 | Trung bình | Nhãn "Hôm nay" 10–11 px nhỏ hơn mức tối thiểu 12 px | Chấp nhận (có `aria-label`) hoặc tăng lên 12 px khi ô ≥ 64 px |
| V-06 | Thấp | Motif lặp: bông tuyết (1, 11), quả châu (5, 17), cây thông (12, 23) | Khác màu nền nên vẫn phân biệt; có thể thêm motif sau go-live |
| V-07 | Thấp | Đếm ngược về 0 lúc 11:11 25/12 nhưng ghép quà thuộc R3 | Hiện "Đến giờ ghép quà!" tới khi R3 có kết quả; cần R3 đúng hạn |
| V-08 | Đã đóng | Artboard tải font từ Google Fonts | **07/12:** bản dựng tự host bằng `@fontsource` (DB-03) |
| V-10 | Đã đóng | POP-001 ghi "25/12 bốc thăm tên một đồng nghiệp và nhận quà từ người đó" – mâu thuẫn Gift Pool ghép 11:11 (D-007, D-042, D-043), CR-001 bị từ chối, D-039 giữ bí mật người tặng; ô 25/12 và đồng hồ đếm ngược đang ghi "Ghép quà lúc 11:11" | **PO 30/11: bỏ qua – POP-001 chỉ là màn thông báo.** Không đổi ô 25/12 / đếm ngược |
| V-11 | Trung bình | Nhạc nền (DQ-08): trình duyệt không cho tự phát khi vừa mở web; nhạc phải chạy liên tục khi chuyển màn; cần file nhạc có giấy phép; nhạc trong văn phòng có thể gây phiền | Phát từ thao tác đầu tiên + toast "Tắt nhạc"; app dạng SPA giữ trình phát; BTC cung cấp nhạc CC0 / royalty-free; nhớ lựa chọn tắt |
| V-09 | Đã đóng | Đề xuất ngoài Requirement trong UI: xem trước thẻ ở form thêm quà, "Tạo ngẫu nhiên" mật khẩu tạm, "Hoàn tác" khi đánh dấu đã trao | **07/12:** cả 3 đã được dựng và giữ lại (FR-029 gồm "Hoàn tác") |

## 5. Kết luận

Thiết kế R1 **đủ để bàn giao cho Claude Code** triển khai các màn Must trước 06/12: có wireframe 14 màn, UI hoàn chỉnh cho mọi màn, Design System, spec màn hình, component và responsive. Hai việc cần làm trước khi code: bạn rà trực quan canvas (V-01) và BA cập nhật tài liệu theo các quyết định mới (V-02).

*Cập nhật 07/12/2026:* bản dựng đã xong và V-02 đã đóng. Việc còn lại là kiểm tra trực quan phần chưa xem (mục 6.2).

## 6. Đối chiếu bản dựng (07/12/2026)

Bản dựng là ứng dụng `christmas-world` (Fastify + React, đã code toàn bộ màn Must + Should). Kiểm tra trực quan bằng trình duyệt tích hợp ở **390 và 1440 px** – đối chiếu bố cục, chữ, trạng thái với spec và `ui-reference/`, không so từng điểm ảnh với artboard.

### 6.1 Đã xem trực quan

| Màn | Kết quả |
|---|---|
| SCR-001 Đăng nhập (390 / 1440) · POP-001 (390 / 1440) | Đạt |
| SCR-004 Lịch (390 / 1440): 25 ô đủ trạng thái, đếm ngược 11:11, banner "Lịch bắt đầu từ ngày dd/mm", deep link | Đạt sau khi sửa 3 lỗi: nút "Mở quà" hiện 2 lần trên mobile, nền overlay bị lớp khác che, icon ở trang Cài đặt bị phóng to |
| SCR-005 Thẻ quà: thẻ link | Đạt. Các loại khác (chuyện hài, meme, bài hát, thử thách… – V-04) **chưa xem** |
| SCR-008 Kho quà · SCR-009 Thêm quà voucher có mã (bộ đếm "2 mã hợp lệ · 1 mã trùng", toast) | Đạt |
| SCR-011 Ai trúng quà gì · SCR-012 Người dùng · SCR-013 Cài đặt | Đạt |
| SCR-002 bước B1: báo lỗi khi nhập sai | Đạt – **nay không còn ý nghĩa:** SCR-002 bị bỏ ở CHG-006 (đăng nhập = đăng ký) |

### 6.2 Chưa xem trực quan

(SCR-002, SCR-003 đã bỏ – CHG-006.) SCR-007 (Cài đặt tài khoản, đã đổi nội dung) · SCR-001 bản "đóng tạo tài khoản" · SCR-010 · upload ảnh meme (SCR-009) · khu Quản trị trên mobile (drawer, danh sách thẻ) · hiệu ứng OVL-001 (trình duyệt kiểm tra đang bật "giảm chuyển động" nên app bỏ hiệu ứng đúng như spec) · kích thước 360 / 768 / 1280.

### 6.3 Trạng thái các vấn đề ở mục 4

| ID | Trạng thái 07/12 |
|---|---|
| V-01 | Thay bằng kiểm tra bản dựng (6.1, 6.2); canvas không còn là chuẩn nghiệm thu |
| V-02, V-08, V-09, V-10 | Đã đóng |
| V-03 | 360 / 768 / 1280 dựng theo quy tắc, chưa xem trên trình duyệt |
| V-04 | Đủ 11 biến thể thẻ quà trong code; mới xem thẻ link |
| V-05 | Chưa kiểm tra trên bản dựng |
| V-06 | Giữ nguyên (có thể thêm motif sau) |
| V-07 | Còn mở – cần R3 đúng hạn |
| V-11 | Một phần: nhạc phát từ thao tác đầu tiên, nhớ lựa chọn, nút tự ẩn khi chưa có file. **Chưa có file nhạc** (C-26) |

### 6.4 Khác spec 1.0

Tên đăng nhập 2 – 30 ký tự (nay = tên hiển thị – CHG-006) · ảnh quà nhận WebP / GIF động · cài đặt không chọn ngày đã qua + khối "Giờ máy chủ" · deep link `/?day=dd` · nút nhạc ẩn khi chưa có file · khu Quản trị dưới 1280 px dùng drawer. Chi tiết và nguồn quyết định: cuối `SCREEN_SPECIFICATION.md`.
