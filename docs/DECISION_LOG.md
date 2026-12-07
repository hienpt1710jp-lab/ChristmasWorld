# Christmas World – Decision Log

Cập nhật: 03/12/2026 (thêm D-057 → D-059; các quyết định D-020, D-028/029, D-050, D-051 đang lệch với thay đổi CHG-004/006/015/016 – chờ user duyệt cập nhật) · Bản Excel cùng nội dung: `ChristmasWorld_BA_Tracker_v6.xlsx` (sheet "Decision Log").

Trạng thái: **Confirmed** = đã chốt · **Superseded** = đã bị quyết định khác thay thế · **Approved / Rejected** = Change Request (CR) được duyệt / bị từ chối.

| ID | Quyết định | Trạng thái | Nguồn | Ghi chú |
|---|---|---|---|---|
| D-001 | Tên: Christmas World. Loại sản phẩm: Web Application | Confirmed | Project Context |  |
| D-002 | Chạy trên local server; các thiết bị cùng mạng LAN truy cập được | Confirmed | Project Context | Truy cập được cả cuối tuần (D-045) |
| D-003 | Có Database | Confirmed | Project Context |  |
| D-004 | ~~Người dùng là Guest, không đăng ký tài khoản~~ | Superseded | Project Context | Thay bằng D-027 (CR-002 đã duyệt) |
| D-005 | Hỗ trợ cả quà vật lý và quà online | Confirmed | Project Context | Định nghĩa từng loại: D-031 |
| D-006 | Ghép quà bằng thuật toán, không dùng AI | Confirmed | Project Context | C-10 xử lý bởi D-043 (tag + từ khóa, không AI) |
| D-007 | Cơ chế ghép quà: Gift Pool | Confirmed | Project Context | CR-001 bị từ chối. Chi tiết: D-036, D-042 |
| D-008 | Có trang quản trị (Admin) | Confirmed | Project Context |  |
| D-009 | Quy mô dưới 20 người tham gia | Confirmed | Project Context |  |
| D-010 | Người tham gia là đồng nghiệp | Confirmed | Vòng 1 – Q1.1 |  |
| D-011 | Không kiểm duyệt nội dung; giữ nguyên nội dung người dùng nhập | Confirmed | Vòng 1 – Q1.1 | Rủi ro C-8 được chấp nhận |
| D-012 | Mục tiêu chính: vui vẻ giải trí | Confirmed | Vòng 1 – Q1.2 |  |
| D-013 | Tiêu chí thành công: 80% người tham gia góp quà & viết điều ước; 100% nhận được quà đúng 25/12 | Confirmed | Vòng 1 – Q1.3 |  |
| D-014 | Chỉ dùng cho Noel 2026 (không quản lý nhiều mùa) | Confirmed | Vòng 1 – Q1.4 | Ảnh hưởng Time Capsule (C-6) |
| D-015 | ~~Go-live 01/12/2026; ưu tiên Màn hình Lịch; thêm Gửi thư và Cây giáng sinh nếu kịp~~ | Superseded | Vòng 1 – Q2.1 | Điều chỉnh bởi D-025, D-026 |
| D-016 | Thời gian sự kiện: 01/12/2026 → 25/12/2026 | Confirmed | Vòng 1 – Q2.2, Q2.3 | Lịch hiện 01 → 25/12; có quà từ ngày go-live đến 24/12 (D-046, D-052) |
| D-017 | Có buổi gặp mặt trực tiếp ngày 25/12/2026 để trao quà vật lý | Confirmed | Vòng 1 – Q2.4 | Xem C-11 |
| D-018 | Phải góp quà thì mới được nhận quà | Confirmed | Vòng 1 – Q3.2 |  |
| D-019 | Trần ngân sách: 100.000 VND/món quà vật lý | Confirmed | Vòng 1 – Q3.3 | Áp dụng cho quà vật lý (D-031) |
| D-020 | Quà online gồm: đường link, câu đố, thử thách, câu hỏi thật lòng, ảnh meme, bài hát, câu chuyện hài, gift voucher, thẻ điện thoại, "chúc may mắn lần sau", thẻ "1 người trong nhóm phải làm theo ý mình" | Confirmed | Vòng 1 – Q3.4 |  |
| D-021 | Quà online do Admin / ban tổ chức cung cấp | Confirmed | Vòng 1 – Q3.5 |  |
| D-022 | Admin gồm bạn (Super Admin) và người khác. Chỉ bạn được xem quà và điều ước; admin khác chỉ thấy thông tin ẩn danh | Confirmed | Vòng 1 – Q5.1, Q5.2 | Quyền admin khác: D-041 · C-16, C-17 xử lý bởi D-054 |
| D-023 | Admin cũng tham gia nhận quà | Confirmed | Vòng 1 – Q5.2 |  |
| D-024 | Admin không được xem ai là người gửi thư ẩn danh | Confirmed | Vòng 1 – Q5.3 |  |
| D-025 | Fast-track: Release 1 gồm Tài khoản + Màn hình Lịch + Admin nhập quà online; các chức năng khác phân tích song song | Confirmed | Vòng 2 – Q6.1 | Tài liệu: docs/R1_REQUIREMENTS.md (v1.0) |
| D-026 | Go-live R1 sớm nhất có thể, trễ nhất 06/12/2026 | Confirmed | Vòng 2 – Q6.2 | Ưu tiên Must / Should: D-056 |
| D-027 | Bắt buộc mọi người tạo tài khoản (thay D-004) | Confirmed | Vòng 2 – Q7.1 | CR-002 |
| D-028 | Đăng nhập bằng tên đăng nhập + mật khẩu | Confirmed | Vòng 2 – Q7.2 |  |
| D-029 | Ai trong mạng LAN cũng tự đăng ký được | Confirmed | Vòng 2 – Q7.3 | Rủi ro C-12 được chấp nhận (D-051) |
| D-030 | Quên mật khẩu: admin đặt lại mật khẩu | Confirmed | Vòng 2 – Q7.4 | Chỉ Super Admin làm (FR-006, D-054) |
| D-031 | Quà online = quà random hằng ngày trên Màn hình Lịch (admin nhập). Quà vật lý = quà người tham gia góp (≤ 100.000đ), trao ngày 25/12 | Confirmed | Vòng 2 – Q8.1 |  |
| D-032 | Mỗi người mở quà Lịch 1 lần/ngày; kết quả cố định | Confirmed | Vòng 2 – Q8.2 |  |
| D-033 | Bỏ lỡ ngày nào là mất quà ngày đó, không mở bù | Confirmed | Vòng 2 – Q8.3 | Trước go-live: D-052 · cuối tuần: D-045 · máy chủ lỗi: D-053 |
| D-034 | Quà có số lượng giới hạn: hết là tự rút khỏi danh sách random | Confirmed | Vòng 2 – Q8.4 |  |
| D-035 | Thẻ "làm theo ý mình": mỗi người trúng tối đa 1 thẻ (random) | Confirmed | Vòng 2 – Q8.5 |  |
| D-036 | Không ghép vòng tròn A→B→C; ghép theo độ tương thích giữa mô tả quà và điều ước / sở thích – càng hợp càng dễ được ghép | Confirmed | Vòng 2 – Q9.1 (ghi chú) | Xác nhận ở D-042; cách tính D-043 |
| D-037 | Ghép quà vào 11:11 ngày 25/12/2026 | Confirmed | Vòng 2 – Q9.2 |  |
| D-038 | Ràng buộc ghép: không ai nhận lại quà của chính mình | Confirmed | Vòng 2 – Q9.3 |  |
| D-039 | Người nhận không được biết ai tặng mình (giữ bí mật) | Confirmed | Vòng 2 – Q9.4 | Mâu thuẫn C-11 với D-017 – xử lý ở R3 |
| D-040 | Bạn (Super Admin) chấp nhận biết cả kết quả ghép của chính mình | Confirmed | Vòng 2 – Q10.1 |  |
| D-041 | Admin khác: nhập quà online cho Màn hình Lịch | Confirmed | Vòng 2 – Q10.2 |  |
| D-042 | Xác nhận Gift Pool: mỗi người góp 1 món quà vật lý kèm mô tả, không biết ai sẽ nhận; 11:11 ngày 25/12 hệ thống ghép quà cho từng người, quà càng hợp điều ước / sở thích càng dễ được ghép | Confirmed | Vòng 3 – Q11.1 | Chi tiết cho D-007, D-036 |
| D-043 | Độ tương thích tính bằng cả hai cách: tag chung (người góp gắn tag cho quà, mọi người chọn tag sở thích / điều ước từ cùng danh sách) và so khớp từ khóa trong câu mô tả | Confirmed | Vòng 3 – Q11.2 | Cách kết hợp 2 điểm: phân tích ở R3 |
| D-044 | ~~Lịch bắt đầu từ ngày go-live; không có ô cho các ngày trước go-live~~ | Superseded | Vòng 3 – Q12.1 | Phần hiển thị thay bằng D-052 |
| D-045 | Mọi người truy cập được cả cuối tuần → không xử lý riêng ngày nghỉ; "bỏ lỡ là mất" (D-033) áp dụng mọi ngày | Confirmed | Vòng 3 – Q12.2 | Cần máy chủ chạy 24/7 (NFR-007) |
| D-046 | Lịch kéo dài đến 25/12; ô 25/12 chỉ hiển thị, không có quà random → quà random từ ngày go-live đến 24/12 | Confirmed | Vòng 3 – Q12.3 |  |
| D-047 | Admin đặt tỷ lệ trúng cho từng quà online | Confirmed | Vòng 3 – Q12.4 | Cách tính: BR-017 (D-054) |
| D-048 | Voucher / thẻ điện thoại: cách trao tùy từng quà, admin chọn khi nhập (hiện mã trên web hoặc trao tận tay) | Confirmed | Vòng 3 – Q12.5 | Chi tiết: BR-022, BR-026, BR-027 (D-054) |
| D-049 | Câu đố / thử thách / câu hỏi thật lòng: người trúng có ô trả lời; admin xem câu trả lời | Confirmed | Vòng 3 – Q12.6 | Phân quyền xem: BR-024 (D-054) |
| D-050 | Đăng ký bắt buộc nhập tên hiển thị, ảnh đại diện và sở thích | Confirmed | Vòng 3 – Q13.1 | Danh sách tag: D-055 |
| D-051 | Chấp nhận rủi ro một người tạo nhiều tài khoản; không có chức năng khóa / xóa tài khoản | Confirmed | Vòng 3 – Q13.2 | Xử lý C-12 (rủi ro chấp nhận) |
| D-052 | Lịch hiển thị đủ các ô từ 01/12 đến 25/12; các ô trước ngày go-live hiển thị xám giống ngày đã trôi qua, không click được, không có quà | Confirmed | Vòng 4 – Q14.1 | Thay D-044 (phần hiển thị) · xử lý C-14 |
| D-053 | Máy chủ lỗi / tắt cả một ngày → chấp nhận mọi người mất quà ngày đó; không có chức năng mở lại | Confirmed | Vòng 4 – Q14.2 | Giảm rủi ro: NFR-005, NFR-007 · C-15 |
| D-054 | Chấp nhận toàn bộ 38 mục BA đề xuất trong R1 v0.2 (chọn chung "Đồng ý tất cả", không có ý kiến riêng) | Confirmed | Vòng 4 – Chốt đề xuất | Danh sách: sheet "Chốt đề xuất – kết quả" |
| D-055 | Danh sách tag: giữ nguyên 17 tag như đề xuất | Confirmed | Vòng 4 – Q14.3 (trả lời trong chat) | Danh sách: R1_REQUIREMENTS.md Phụ lục A |
| D-056 | Ưu tiên R1: Must = bắt buộc có ngày go-live; Should = được ra muộn vài ngày sau go-live nếu thiếu thời gian | Confirmed | Chat 30/11/2026 | Chi tiết: sheet "Ưu tiên R1", R1 mục 13 |
| D-057 | Áp dụng Change Management cho toàn dự án: mọi thay đổi BR / Business Rules / UI-UX / Technical / DB / API phải ghi `CHANGE_REQUESTS.md` (CHG-XXX), phân tích Impact, chờ user xác nhận rồi mới triển khai; sau đó ghi `CHANGELOG.md`, cập nhật `DECISION_LOG.md`, chỉ sửa phần tài liệu bị ảnh hưởng | Confirmed | Chat 03/12/2026 | Quy trình: `CHANGE_REQUESTS.md` · `CLAUDE.md` |
| D-058 | Design documents luôn phản ánh thiết kế mới nhất đã duyệt; `SYSTEM_CHANGE_SPEC.md` lưu nội dung, lý do, phạm vi từng đợt; `CHANGELOG.md` lưu lịch sử tổng quan; **không dùng design cũ đã bị thay thế làm căn cứ triển khai** | Confirmed | Chat 03/12/2026 | Áp dụng đầu tiên: CHG-019 |
| D-059 | Cổng cố định: API 3101, web 5180 – tuyệt đối không đổi | Confirmed | Chat 03/12/2026 | CHG-017 · `CLAUDE.md` |
| CR-001 | ~~Đổi D-007: Gift Pool → Secret Santa~~ | Rejected | Vòng 1 – Q3.1 | Từ chối ở Q9.1 → giữ Gift Pool |
| CR-002 | Đổi D-004: bỏ Guest, bắt buộc tạo tài khoản | Approved | Vòng 1 – Q4.1 | Duyệt ở Q7.1 → D-027 |

## Rủi ro đã chấp nhận

| Mã | Rủi ro | Xử lý |
|---|---|---|
| C-8 | Không kiểm duyệt + admin không xem người gửi ẩn danh. | Rủi ro bạn chấp nhận (D-011, D-024). |
| C-12 | Ai cũng tự đăng ký + Lịch có quà giá trị → một người tạo nhiều tài khoản. | Bạn chấp nhận rủi ro (D-051). |
| C-15 | Máy chủ lỗi cả ngày + không mở bù → mọi người mất ngày đó. | Bạn chấp nhận mất (D-053); giảm rủi ro bằng NFR-005, NFR-007. |

## Đang chờ trả lời

| Mã | Vấn đề | Câu hỏi liên quan |
|---|---|---|
| C-11 | Giữ bí mật người tặng (D-039) nhưng trao quà vật lý trực tiếp 25/12 (D-017). | Q16.3 (Vòng 5). Hướng đề xuất: nộp quà cho ban tổ chức trước, quà được dán mã. |
| C-19 | Ghép quà 11:11 ngày 25/12 cần dữ liệu đã khóa và quà vật lý có thật – chưa có hạn chót và cách xác nhận quà. | Q15.3, Q16.4 (Vòng 5) |
| C-20 | D-022 "chỉ bạn xem quà và điều ước" nhưng ý tưởng gốc có hint hộp quà và điều ước trên cây thông cho mọi người xem. | Tách nội dung công khai (ẩn danh) với thông tin ai viết: Q16.1, Q17.2 (Vòng 5) |
| C-21 | Thư ẩn danh + không kiểm duyệt (D-011) + admin không xem người gửi (D-024) → người nhận không có cách xử lý tin nhắn khó chịu. | Q18.2 (Vòng 5) |
| C-22 | "Ẩn danh 2 phía" chỉ có nghĩa khi hệ thống random người nhận. | Q18.1 (Vòng 5) |

## Vấn đề còn mở

| Mã | Vấn đề | Hướng xử lý |
|---|---|---|
| C-3 | "Chia sẻ mạng xã hội" nhưng web chỉ chạy LAN. | Chỉ có thể xuất ảnh – xử lý ở release sau. |
| C-6 | Time Capsule mở ngày 25/12/2027 nhưng D-014 chỉ dùng cho Noel 2026. | Xem lại phạm vi ở release sau. |
| C-23 | Hint hoặc điều ước quá cụ thể có thể làm lộ người viết. | Đề xuất nhắc người dùng ngay lúc nhập – đưa vào bản nháp R2. |
