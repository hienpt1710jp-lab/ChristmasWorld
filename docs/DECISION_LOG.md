# Christmas World – Decision Log

Cập nhật: 09/12/2026 (triển khai CHG-021 / CHG-022 trên branch `wish_plaza`: thêm D-089 → D-092 và C-31, chờ xác nhận) · 09/12/2026 (CHG-021 / CHG-022: thêm D-081 → D-088 và C-28 → C-30) · 07/12/2026 (CHG-023: thêm D-060 → D-080 và C-24 → C-27; D-020, D-028/029, D-050, D-051 đã ghi chú theo CHG-004/006/015/016 – xem cột Ghi chú) · Bản Excel `ChristmasWorld_BA_Tracker_v6.xlsx` (sheet "Decision Log") **dừng ở D-056** – từ D-057 trở đi chỉ có bản Markdown này (script sinh tracker đã mất; dựng lại khi cần).

Trạng thái: **Confirmed** = đã chốt · **Confirmed (ngầm định)** = chưa có xác nhận bằng văn bản nhưng đã được triển khai và dùng tiếp, sửa lại nếu không đúng ý · **Implemented – chờ xác nhận** = đã dựng theo yêu cầu trực tiếp hoặc quyết định khi dựng bản chạy, chờ user xác nhận hồi tố (CHG-001 → CHG-019 cũng ở trạng thái này) · **Superseded** = đã bị quyết định khác thay thế (một phần hoặc toàn bộ) · **Approved / Rejected** = Change Request (CR) được duyệt / bị từ chối.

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
| D-020 | Quà online gồm: đường link, câu đố, thử thách, câu hỏi thật lòng, ảnh meme, bài hát, câu chuyện hài, gift voucher, thẻ điện thoại, "chúc may mắn lần sau", thẻ "1 người trong nhóm phải làm theo ý mình" | Confirmed | Vòng 1 – Q3.4 | **Mở rộng thành 12 loại**: thêm "Quà tặng" (`present`) – D-079 · CHG-004 |
| D-021 | Quà online do Admin / ban tổ chức cung cấp | Confirmed | Vòng 1 – Q3.5 |  |
| D-022 | Admin gồm bạn (Super Admin) và người khác. Chỉ bạn được xem quà và điều ước; admin khác chỉ thấy thông tin ẩn danh | Confirmed | Vòng 1 – Q5.1, Q5.2 | Quyền admin khác: D-041 · C-16, C-17 xử lý bởi D-054 · Ngoại lệ D-083 (CHG-021): bài chia sẻ ở Quảng trường ẩn danh với mọi người, kể cả Super Admin |
| D-023 | Admin cũng tham gia nhận quà | Confirmed | Vòng 1 – Q5.2 |  |
| D-024 | Admin không được xem ai là người gửi thư ẩn danh | Confirmed | Vòng 1 – Q5.3 |  |
| D-025 | Fast-track: Release 1 gồm Tài khoản + Màn hình Lịch + Admin nhập quà online; các chức năng khác phân tích song song | Confirmed | Vòng 2 – Q6.1 | Tài liệu: docs/R1_REQUIREMENTS.md (v1.0) |
| D-026 | Go-live R1 sớm nhất có thể, trễ nhất 06/12/2026 | Confirmed | Vòng 2 – Q6.2 | Ưu tiên Must / Should: D-056 |
| D-027 | Bắt buộc mọi người tạo tài khoản (thay D-004) | Confirmed | Vòng 2 – Q7.1 | CR-002 |
| D-028 | Đăng nhập bằng tên đăng nhập + mật khẩu | Confirmed | Vòng 2 – Q7.2 | Từ CHG-006: tên đăng nhập **chính là** tên hiển thị, không đổi được; đăng nhập lần đầu = tạo tài khoản (D-076) |
| D-029 | Ai trong mạng LAN cũng tự đăng ký được | Confirmed | Vòng 2 – Q7.3 | Rủi ro C-12 được chấp nhận (D-051). Từ CHG-015: BTC có thể tạm đóng việc tạo tài khoản mới (D-077) – hiện ở máy của PO đang đóng |
| D-030 | Quên mật khẩu: admin đặt lại mật khẩu | Confirmed | Vòng 2 – Q7.4 | Chỉ Super Admin làm (FR-006, D-054) |
| D-031 | Quà online = quà random hằng ngày trên Màn hình Lịch (admin nhập). Quà vật lý = quà người tham gia góp (≤ 100.000đ), trao ngày 25/12 | Confirmed | Vòng 2 – Q8.1 |  |
| D-032 | Mỗi người mở quà Lịch 1 lần/ngày; kết quả cố định | Confirmed | Vòng 2 – Q8.2 | Bổ sung bởi D-082 (CHG-021): thêm tối đa 1 lượt thưởng chia sẻ / ngày · D-088 (CHG-022): số lượt cơ bản cấu hình `DAILY_DRAW_LIMIT`, mặc định 1 |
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
| D-050 | Đăng ký bắt buộc nhập tên hiển thị, ảnh đại diện và sở thích | Superseded (một phần) | Vòng 3 – Q13.1 | Danh sách tag: D-055. **Thay bởi D-076 (CHG-006):** không còn tên hiển thị riêng; ảnh và sở thích (tối đa 5) không bắt buộc |
| D-051 | Chấp nhận rủi ro một người tạo nhiều tài khoản; không có chức năng khóa / xóa tài khoản | Superseded (một phần) | Vòng 3 – Q13.2 | Xử lý C-12 (rủi ro chấp nhận). Phần "chấp nhận rủi ro nhiều tài khoản" vẫn đúng; phần "không có chức năng khóa tài khoản" **thay bởi D-078 (CHG-016)** |
| D-052 | Lịch hiển thị đủ các ô từ 01/12 đến 25/12; các ô trước ngày go-live hiển thị xám giống ngày đã trôi qua, không click được, không có quà | Confirmed | Vòng 4 – Q14.1 | Thay D-044 (phần hiển thị) · xử lý C-14 |
| D-053 | Máy chủ lỗi / tắt cả một ngày → chấp nhận mọi người mất quà ngày đó; không có chức năng mở lại | Confirmed | Vòng 4 – Q14.2 | Giảm rủi ro: NFR-005, NFR-007 · C-15 |
| D-054 | Chấp nhận toàn bộ 38 mục BA đề xuất trong R1 v0.2 (chọn chung "Đồng ý tất cả", không có ý kiến riêng) | Confirmed | Vòng 4 – Chốt đề xuất | Danh sách: sheet "Chốt đề xuất – kết quả" |
| D-055 | Danh sách tag: giữ nguyên 17 tag như đề xuất | Confirmed | Vòng 4 – Q14.3 (trả lời trong chat) | Danh sách: R1_REQUIREMENTS.md Phụ lục A |
| D-056 | Ưu tiên R1: Must = bắt buộc có ngày go-live; Should = được ra muộn vài ngày sau go-live nếu thiếu thời gian | Confirmed | Chat 30/11/2026 | Chi tiết: sheet "Ưu tiên R1", R1 mục 13 |
| D-057 | Áp dụng Change Management cho toàn dự án: mọi thay đổi BR / Business Rules / UI-UX / Technical / DB / API phải ghi `CHANGE_REQUESTS.md` (CHG-XXX), phân tích Impact, chờ user xác nhận rồi mới triển khai; sau đó ghi `CHANGELOG.md`, cập nhật `DECISION_LOG.md`, chỉ sửa phần tài liệu bị ảnh hưởng | Confirmed | Chat 03/12/2026 | Quy trình: `CHANGE_REQUESTS.md` · `CLAUDE.md` |
| D-058 | Design documents luôn phản ánh thiết kế mới nhất đã duyệt; `SYSTEM_CHANGE_SPEC.md` lưu nội dung, lý do, phạm vi từng đợt; `CHANGELOG.md` lưu lịch sử tổng quan; **không dùng design cũ đã bị thay thế làm căn cứ triển khai** | Confirmed | Chat 03/12/2026 | Áp dụng đầu tiên: CHG-019 |
| D-059 | Cổng cố định: API 3101, web 5180 – tuyệt đối không đổi | Confirmed | Chat 03/12/2026 | CHG-017 · `CLAUDE.md`. **Lưu ý (C-27, D-080):** `.env`, `vite.config.ts`, `.claude/launch.json` trong repo vẫn ghi 3100 / 5173 – PO chọn giữ nguyên |
| D-060 | Stack: TypeScript toàn phần trên Node.js (Fastify + Drizzle + PostgreSQL / PGlite + React / Vite) thay cho đề xuất Laravel + Inertia + Docker | Confirmed (ngầm định) | Chat 30/11 – 01/12/2026 · ADR-001 (`tech/TECH_PLAN.md`) | Lý do: máy dev không có PHP / Composer / Docker. Đã triển khai và đẩy lên GitHub từ 01/12 |
| D-061 | DQ-01: thêm đánh dấu "Đã trao" cho quà trao tận tay (Should) → FR-029 | Confirmed | Design 30/11 (`design/DESIGN_DISCOVERY.md` mục 8.0) | Có "Hoàn tác" 5 giây (V-09) |
| D-062 | DQ-02: có nút Xóa quà, chỉ khi chưa ai trúng, có xác nhận | Confirmed | Design 30/11 | Làm rõ FR-022 |
| D-063 | DQ-03: nhật ký quản trị chỉ lưu, không có màn xem ở R1 | Confirmed | Design 30/11 | Tự chốt theo đề xuất vì quá 1 phút không có phản hồi |
| D-064 | DQ-04: đếm ngược tới 11:11 ngày 25/12 trên Màn hình Lịch (chỉ hiển thị, theo giờ máy chủ UTC+7) → FR-030 | Confirmed | Design 30/11 | Về 0 lúc 11:11 25/12 hiện "Đến giờ ghép quà!" cho tới khi R3 có kết quả |
| D-065 | DQ-05: ngày bắt đầu lịch chọn trong 01 → 24/12; chỉ đổi được khi ngày đang đặt chưa tới, sau đó khóa; chưa đặt → mọi ô "Chưa đến" + "Lịch sắp bắt đầu" | Confirmed | Design 30/11 | Tự chốt theo đề xuất. Làm rõ FR-028, BR-028 |
| D-066 | DQ-06: FR-012 Xem lại quà nâng từ Should lên Must | Confirmed | Design 30/11 | Thay mức Should ở D-054 / D-056 cho riêng FR-012 |
| D-067 | Popup POP-001 "Thông báo mùa đổi quà": nội dung chỉ là thông báo của BTC, không đổi cơ chế Gift Pool; xem lại được từ menu → FR-031 | Confirmed | PO 30/11 · `DESIGN_OVERVIEW.md` ghi là "DQ-07" | Đóng V-10: không đổi ô 25/12 / đếm ngược. **Cách hiện đã đổi bởi CHG-005 (03/12):** hiện ngay khi mở web, **trước đăng nhập**, 1 lần / trình duyệt / phiên bản nội dung (ban đầu: 1 lần / tài khoản) |
| D-068 | Nhạc nền mặc định bật + nút bật / tắt ở mọi màn; BTC cung cấp file nhạc có giấy phép → FR-032 | Confirmed | PO 30/11 · `DESIGN_OVERVIEW.md` ghi là "DQ-08" | **CHG-002:** tự phát khi mở web, bị chặn thì phát ở tương tác đầu tiên. Playlist = file trong `data/music` (BTC thay bất cứ lúc nào, không ghi changelog); file nhạc **không nằm trong repo** |
| D-069 | Áp dụng các quy tắc chi tiết đề xuất ở `DESIGN_DISCOVERY.md` mục 8.2 (độ dài trường, trường bắt buộc theo loại quà, tiêu đề hiển thị trên thẻ, bỏ mã trùng, banner kho hết, thẻ "làm theo ý mình" chỉ hiển thị) → BR-009, UC-005 E1 | Confirmed (ngầm định) | Design 30/11 | **Trùng số:** mục 8.2 đánh số DQ-07 → DQ-14, còn `DESIGN_OVERVIEW.md` dùng DQ-07 / DQ-08 cho D-067 / D-068. Từ nay dùng mã D-0xx để tránh nhầm. Quy tắc "câu đố không có đáp án" **đã bị thay bởi D-079 (CHG-008)**. Hai điểm lệch khác: D-070, D-071 |
| D-070 | Tên đăng nhập 2 – 30 ký tự (thay 3 – 30) để ví dụ "an" của AC-001 hợp lệ | Implemented – chờ xác nhận | Triển khai 30/11 | Sửa BR-009. Từ CHG-006 tên đăng nhập = tên hiển thị, quy tắc 2 – 30 ký tự giữ nguyên (`SYSTEM_CHANGE_SPEC.md` A-5) |
| D-071 | Ảnh quà (meme / quà tặng): JPG / PNG / WebP / GIF ≤ 5 MB, giữ ảnh động (thay quy tắc "GIF động chưa hỗ trợ") | Implemented – chờ xác nhận | Triển khai 30/11 | BR-029. Upload multipart từ CHG-009 cho phép tới 25 MB, riêng ảnh vẫn ≤ 5 MB |
| D-072 | Cài đặt ngày bắt đầu: khi chưa khóa vẫn không chọn được ngày đã qua (ô "(đã qua)" bị vô hiệu) | Implemented – chờ xác nhận | Triển khai 30/11 | Chi tiết hóa D-065 / BR-028 |
| D-073 | Chạy theo giờ thật của máy chủ; bỏ `FAKE_NOW` khỏi `.env`. Tính năng giả lập giờ còn trong code cho dev / test và luôn bị bỏ qua khi `NODE_ENV=production` | Confirmed | Chat 01/12/2026 | Máy chủ phải bật đồng bộ giờ (T-02). Lượt mở tạo lúc giả lập đã dọn khỏi DB PGlite trong repo (C-24) |
| D-074 | Mã nguồn ở repo GitHub **riêng tư** `hienpt1710jp-lab/ChristmasWorld`, nhánh `main` (và `develop`); commit cả `.env` và `data/` (DB PGlite + ảnh); không commit `node_modules/`, `dist/` | Confirmed | Chat 01/12/2026 | Repo bắt buộc giữ private (có mật khẩu và dữ liệu tài khoản). Chỉ commit `data/` khi đã dừng server. Git không lưu thư mục rỗng → server tự tạo lại khi mở DB. **Lưu ý (C-27):** DB thật của PO là PostgreSQL local, không nằm trong repo |
| D-075 | CSDL **mặc định trong repo** là PGlite lưu tại `data/pglite` (`DATABASE_URL` để trống) – dùng cho dev / demo / clone repo chạy ngay. **Máy chạy thật của PO** dùng PostgreSQL local `christmas_world` (CHG-001) | Confirmed (hiện trạng) | Chat 01/12/2026 · CHG-001 | Chuyển PGlite → PostgreSQL cần lệnh sao chép dữ liệu (C-25); hai DB không đồng bộ với nhau (C-27) |
| D-076 | Đăng nhập = đăng ký: một màn "Vào chơi" (tên + mật khẩu). Tên chưa có và `SIGNUP_OPEN=true` → tự tạo tài khoản `participant`. Tên đăng nhập là tên hiển thị, không đổi được. Ảnh và sở thích tùy chọn. Bỏ Đăng ký 3 bước và Onboarding | Implemented – chờ xác nhận | PO yêu cầu 02/12/2026 · CHG-006, CHG-007 | Thay D-050 (một phần), đổi cách thực hiện D-028 / D-029. Quy tắc chi tiết: `SYSTEM_CHANGE_SPEC.md` mục 3.1 |
| D-077 | Tạm đóng việc tạo tài khoản mới bằng `SIGNUP_OPEN=false` (đổi `.env` rồi khởi động lại API); người đã có tài khoản vẫn đăng nhập; tên lạ → `403 SIGNUP_CLOSED` | Implemented – chờ xác nhận | PO yêu cầu 03/12/2026 · CHG-015 | Giá trị mặc định trong code / `.env.example` = `true`; máy của PO đang đặt `false` |
| D-078 | Tắt / bật tài khoản (xóa mềm, chỉ Super Admin): giữ nguyên lịch sử, xóa mọi phiên, giữ tên đăng nhập, ghi audit. Không tắt được Super Admin / chính mình | Implemented – chờ xác nhận | PO yêu cầu 03/12/2026 · CHG-016 | Thay D-051 (phần "không có chức năng khóa"). Từ nay dùng tắt tài khoản thay cho xóa cứng (CHG-012) |
| D-079 | 12 loại quà: thêm "Quà tặng" (ảnh tùy chọn, quà thường tham gia random); câu đố có ô "Đáp án" (người chơi chỉ thấy sau khi trả lời hoặc hết hạn); bài hát phát mp3 trên web (tải file MP3 / OGG / M4A / WAV ≤ 20 MB) | Implemented – chờ xác nhận | PO yêu cầu 02/12/2026 · CHG-004, CHG-008, CHG-009 | Mở rộng D-020; thay quy tắc "câu đố không có đáp án" ở D-069 |
| D-080 | Repo chỉ là bản mã nguồn: **giữ nguyên** `.env` (PORT 3100, PGlite, không có `SIGNUP_OPEN`), `vite.config.ts` và `.claude/launch.json` (5173) trong repo; **không** lập CR đồng bộ cổng 3101 / 5180, PostgreSQL, `SIGNUP_OPEN=false` vào repo. Cấu hình thật của PO (cổng cố định D-059, PostgreSQL local, `SIGNUP_OPEN=false`, `data/backup-20261203/`, `data/music/`) tiếp tục chỉ nằm trên máy PO | Confirmed | Chat 09/12/2026 (PO chọn "Giữ nguyên" cho C-27) | Đóng C-27. Hệ quả: clone repo mới chạy cổng 3100 / 5173 với DB PGlite demo, không có dữ liệu thật – đã ghi rõ ở `README.md`, `tech/BUILD_GUIDE.md`, `tech/TECH_PLAN.md`. Khi chạy trên máy PO vẫn tuân thủ `CLAUDE.md` (3101 / 5180). Đổi quyết định này cần CHG mới |
| D-081 | Phase 2: thêm **Quảng trường Giáng sinh** dạng 2.5D isometric (đi lại bằng click / chạm, WASD tùy chọn) với Cây thông chung và Hòm thư Giáng sinh; bài chia sẻ hoá thành vật trang trí trên cây. Màn mới SCR-015, SCR-016, SCR-017, DLG-010. Lịch Advent vẫn là nơi mở quà | Confirmed | Chat 09/12/2026 – duyệt CHG-021 | Prototype `design/prototype/christmas-plaza.html` · `design/PLAZA_DESIGN_SPEC.md` |
| D-082 | Lượt thưởng chia sẻ: bài hợp lệ **đầu tiên** trong ngày → +1 lượt mở quà; tối đa 1 lượt / ngày, dùng trong ngày (hết 23:59:59), không cộng dồn; quà thưởng dùng chung kho và quy tắc BR-013 → BR-017 (BR-015 vẫn 1 thẻ / người) | Confirmed | Chat 09/12/2026 – Q-01, Q-06 (CHG-021) | Bổ sung D-032 / BR-010 · rủi ro C-29 |
| D-083 | Bài chia sẻ **luôn ẩn danh**: không ai thấy người viết, kể cả Super Admin; tài khoản chỉ dùng để xác thực khi trao lượt thưởng, không trả ra API hay trang quản trị | Confirmed | Chat 09/12/2026 – Q-03 (CHG-021) | Ngoại lệ của D-022 · rủi ro C-28 |
| D-084 | **Không kiểm duyệt** bài chia sẻ: không duyệt trước, không ẩn bài, không báo cáo | Confirmed | Chat 09/12/2026 – Q-04 (CHG-021) | Theo tinh thần D-011 · rủi ro C-28 |
| D-085 | Bài chia sẻ chỉ văn bản 5–300 ký tự; không sửa, không xóa sau khi gửi; người viết không chọn loại – hình vật trang trí do hệ thống chọn ngẫu nhiên (quả châu, ngôi sao, tất Giáng sinh đỏ, chuông, lá thư); cây hiện 154 bài mới nhất, mọi bài đọc được trong Bộ sưu tập | Confirmed | Chat 09/12/2026 – Q-02, Q-05 (CHG-021, mặc định Design được duyệt) | Trái tim đổi thành tất Giáng sinh theo PO |
| D-086 | Gửi bài được từ 01 → 24/12 (giờ VN); từ 25/12 Quảng trường chỉ xem | Confirmed | Chat 09/12/2026 – Q-07 (CHG-021) | |
| D-087 | Tạm thời: Ghế ký ức, Góc quà, quầy Ca cao nóng chỉ là trang trí (tắt chức năng, bỏ chữ / thư); cột chỉ đường ẩn; không có nút nổi "Viết lời chúc". Bộ sưu tập vào qua panel Địa điểm (desktop) / tab Điều ước (mobile) | Confirmed | Chat 09/12/2026 | Bật lại bằng cờ `OFF` / `HIDE` trong prototype |
| D-088 | Số lượt mở quà cơ bản mỗi ngày cấu hình bằng `DAILY_DRAW_LIMIT` trong `.env` (1–10, mặc định 1); lượt thưởng chia sẻ là biến riêng `SHARE_BONUS_DRAWS_PER_DAY` (0–1, mặc định 1, 0 = tắt) cộng thêm. Mở bù ngày hôm trước: 1 lượt. Lượt không dùng không cộng dồn. Đổi giá trị cần khởi động lại server | Confirmed | Chat 09/12/2026 – duyệt CHG-022 | Bổ sung D-032 / BR-010 · kho quà tiêu hao theo số lượt (C-29) · **Rà soát khi gộp (CHG-023, 09/12):** code hiện **không có** mở bù ngày đã qua (D-053; `calendar.ts` báo `MISSED`) – chỉ có dung sai 10 giây quanh 00:00 (`MIDNIGHT_GRACE_MS`); câu "Mở bù ngày hôm trước: 1 lượt" cần PO xác nhận lại ý |
| D-089 | `daily_opens` có **cả** `draw_no` (khóa idempotent, unique `(user_id, day, draw_no)`) **và** `is_bonus` (= lượt vượt `DAILY_DRAW_LIMIT`, tức lượt thưởng). Lượt cơ bản dùng trước, lượt thưởng sau | Implemented – chờ xác nhận | Dev khi triển khai CHG-021 / CHG-022 (branch `wish_plaza`) | Trả lời mục rà soát 3 của CHG-021 (đề xuất cũ "chỉ dùng `draw_no`"): giữ thêm `is_bonus` để lịch sử không bị phân loại lại khi PO đổi `DAILY_DRAW_LIMIT` giữa mùa. Lượt thưởng được tính theo bài đầu tiên trong ngày VN (`posts.bonus_day`), độc lập với việc đã mở quà hay chưa |
| D-090 | Mức "ẩn danh" của bài Quảng trường (D-083): **API, trang quản trị, nhật ký, file sao lưu JSON** không bao giờ chứa người viết. `posts.author_user_id` + `bonus_day` **chỉ được ghi ở bài nhận lượt thưởng** (bài hợp lệ đầu tiên của mỗi người mỗi ngày) để chặn trùng (unique một phần), `ON DELETE SET NULL`; mọi bài còn lại để NULL, không gắn với tài khoản nào; `server/lib/backup.ts` chọn từng cột của `posts` | Implemented – chờ xác nhận | Dev khi triển khai CHG-021 | Trả lời mục rà soát 4 của CHG-021. Còn lại: người đọc trực tiếp DB (kể cả `data/pglite` nếu commit vào git sau khi migrate) vẫn truy được tác giả của các bài nhận thưởng → rủi ro C-31 |
| D-091 | Q-22.2 theo mã nguồn: **không có "mở bù ngày đã qua"**; chỉ có dung sai 10 giây quanh 00:00 (EC-03) và trong dung sai đó chỉ được **tối đa 1 lượt** (BR-042) | Implemented – chờ xác nhận | Dev khi triển khai CHG-022 | Chốt mục rà soát của CHG-022 / D-088: câu "Mở bù ngày hôm trước: 1 lượt" được hiểu là dung sai 10 giây này |
| D-092 | Cây hiển thị **154** ô = 112 ô trên cây chính + 42 ô trên 6 cây thông nhỏ; bài cũ nhất thứ k ở ô `k mod 154` (hàm `slotOfIndex`, `shared/plaza.ts`) nên vật trang trí không nhảy chỗ khi có bài mới; bài thứ 155 thay đúng bài cũ nhất đang hiện | Implemented – chờ xác nhận | Dev khi triển khai CHG-021 | Prototype chỉ có 149 ô (< 154 của BR-038 / D-P6) → chỉnh khoảng cách ô cho đủ 154. Có test `tests/plaza-scene.test.ts` |
| CR-001 | ~~Đổi D-007: Gift Pool → Secret Santa~~ | Rejected | Vòng 1 – Q3.1 | Từ chối ở Q9.1 → giữ Gift Pool |
| CR-002 | Đổi D-004: bỏ Guest, bắt buộc tạo tài khoản | Approved | Vòng 1 – Q4.1 | Duyệt ở Q7.1 → D-027 |

## Rủi ro đã chấp nhận

| Mã | Rủi ro | Xử lý |
|---|---|---|
| C-8 | Không kiểm duyệt + admin không xem người gửi ẩn danh. | Rủi ro bạn chấp nhận (D-011, D-024). |
| C-12 | Ai cũng tự đăng ký + Lịch có quà giá trị → một người tạo nhiều tài khoản. | Bạn chấp nhận rủi ro (D-051). |
| C-15 | Máy chủ lỗi cả ngày + không mở bù → mọi người mất ngày đó. | Bạn chấp nhận mất (D-053); giảm rủi ro bằng NFR-005, NFR-007. |
| C-28 | Bài chia sẻ công khai, ẩn danh tuyệt đối (kể cả Super Admin) và không kiểm duyệt → không có cách xử lý hay truy người viết nội dung không phù hợp. | Bạn chấp nhận rủi ro (D-083, D-084). Giảm nhẹ: nhắc trong form "đừng viết chi tiết giúp người khác đoán ra bạn"; môi trường nội bộ ~20 người. |
| C-29 | Lượt thưởng (CHG-021) và số lượt cơ bản > 1 (CHG-022) làm kho quà tiêu hao nhanh hơn theo số lượt. | Bạn chấp nhận (D-082, D-088); BTC theo dõi tồn kho, hết kho thì rơi vào quà dự phòng (BR-016). |

## Đang chờ trả lời

| Mã | Vấn đề | Câu hỏi liên quan |
|---|---|---|
| C-11 | Giữ bí mật người tặng (D-039) nhưng trao quà vật lý trực tiếp 25/12 (D-017). | Q16.3 (Vòng 5). Hướng đề xuất: nộp quà cho ban tổ chức trước, quà được dán mã. |
| C-19 | Ghép quà 11:11 ngày 25/12 cần dữ liệu đã khóa và quà vật lý có thật – chưa có hạn chót và cách xác nhận quà. | Q15.3, Q16.4 (Vòng 5) |
| C-20 | D-022 "chỉ bạn xem quà và điều ước" nhưng ý tưởng gốc có hint hộp quà và điều ước trên cây thông cho mọi người xem. | Tách nội dung công khai (ẩn danh) với thông tin ai viết: Q16.1, Q17.2 (Vòng 5) |
| C-21 | Thư ẩn danh + không kiểm duyệt (D-011) + admin không xem người gửi (D-024) → người nhận không có cách xử lý tin nhắn khó chịu. | Q18.2 (Vòng 5) |
| C-22 | "Ẩn danh 2 phía" chỉ có nghĩa khi hệ thống random người nhận. | Q18.1 (Vòng 5) |
| C-30 | Quan hệ Quảng trường (Phase 2) với R2 cũ: "điều ước trên cây", góp quà vật lý, ghép quà 11:11. | Q-08 trong CHG-021 – chờ PO. |
| C-31 | Ẩn danh của bài Quảng trường chỉ được bảo đảm ở API / trang quản trị / nhật ký / file sao lưu (D-090); các bài nhận lượt thưởng (bài đầu tiên của mỗi người mỗi ngày) vẫn gắn `author_user_id` + `bonus_day` trong DB để chống trùng, nên người đọc trực tiếp DB (hoặc `data/pglite` đã commit vào git) truy được tác giả của các bài đó (các bài khác không có tác giả). | Chờ PO xác nhận chấp nhận (D-090). Nếu cần ẩn danh tuyệt đối trong DB: tách bảng lượt thưởng riêng chỉ lưu băm `(user, day)` và không lưu `author_user_id` – cần CR mới (CHG-024). |

## Vấn đề còn mở

| Mã | Vấn đề | Hướng xử lý |
|---|---|---|
| C-3 | "Chia sẻ mạng xã hội" nhưng web chỉ chạy LAN. | Chỉ có thể xuất ảnh – xử lý ở release sau. |
| C-6 | Time Capsule mở ngày 25/12/2027 nhưng D-014 chỉ dùng cho Noel 2026. | Xem lại phạm vi ở release sau. |
| C-23 | Hint hoặc điều ước quá cụ thể có thể làm lộ người viết. | Đề xuất nhắc người dùng ngay lúc nhập – đưa vào bản nháp R2. |
| C-24 | DB PGlite trong repo (`data/pglite`) còn tài khoản "Hien" có lượt mở quà ngày 08/12 (kèm câu trả lời) tạo lúc còn giả lập giờ; tới 08/12 thật tài khoản này sẽ thấy ô đã mở sẵn. (9 lượt tương tự của `minhanh`, `thuha` ngày 01/12 đã xóa.) Trên DB PostgreSQL của PO, "Hien" và "Test" đã bị xóa cứng (CHG-012) nên không còn vấn đề. | Chỉ cần xử lý nếu còn dùng DB PGlite trong repo: xóa hoặc giữ. |
| C-25 | Chưa có lệnh nhập lại bản sao lưu JSON và lệnh chuyển dữ liệu PGlite → PostgreSQL (D-075). PO đã có bản `pg_dump` thủ công (`data/backup-20261203/db.sql`, CHG-013) nhưng chưa có quy trình khôi phục viết thành lệnh. | Viết lệnh khi quyết định cách chuyển / khôi phục. |
| C-26 | Mốc go-live R1 trễ nhất 06/12 (D-026) đã qua. Chưa có thông tin về máy chủ sự kiện (máy PO chạy LAN `192.168.1.9:5180` theo CHG-001) và việc mở cho mọi người; `SIGNUP_OPEN` đang `false` (D-077). | BTC xác nhận máy chủ, IP, thời điểm mở cho mọi người (`tech/TECH_PLAN.md` mục 10). |
| C-27 | **Repo lệch với tài liệu và môi trường thật của PO.** Tài liệu (`CLAUDE.md`, CHG-001, CHG-017, D-059) nói API 3101 + web 5180 + PostgreSQL local + `SIGNUP_OPEN=false`; nhưng trong repo (nhánh `develop` 5ec90ad): `.env` = `PORT=3100`, không có `DATABASE_URL` / `SIGNUP_OPEN` (→ PGlite, tạo tài khoản mở); `vite.config.ts` và `.claude/launch.json` = cổng 5173; `data/backup-20261203/` và `data/music/` không có trong repo. Nghĩa là clone repo về sẽ chạy cổng 3100 / 5173 với DB PGlite cũ (không có dữ liệu thật của PO). | **Đã quyết 09/12/2026 – giữ nguyên (D-080).** Không đổi cấu hình trong repo; chỉ ghi nhận lệch trong tài liệu. (Phương án đã loại: commit `vite.config.ts` / `launch.json` và `.env.example` ghi cổng 3101 / 5180 qua một CR riêng.) Không commit mật khẩu / `DATABASE_URL` thật. |
