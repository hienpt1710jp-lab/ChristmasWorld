# Christmas World – Change Requests

Mọi thay đổi liên quan **Business Requirement, Business Rules, UI/UX Design, Technical Design, Database hoặc API** phải đi qua file này **trước khi sửa tài liệu gốc hoặc code**.

## Quy trình
1. **Ghi nhận** Change Request mới ở cuối file này, Change ID `CHG-XXX` duy nhất (tăng dần, không dùng lại), trạng thái `Proposed`.
2. **Phân tích**: Before / After; tài liệu, chức năng, màn hình, thành phần kỹ thuật bị ảnh hưởng; Impact Analysis và rủi ro.
3. **Trình bày phương án và chờ user xác nhận** → `Approved` (hoặc `Rejected`). Chỉ user mới được duyệt.
4. **Triển khai** → khi thực sự hoàn tất (code + kiểm thử + tài liệu) và user xác nhận → `Implemented`.
5. Sau khi triển khai: ghi `CHANGELOG.md`; cập nhật `DECISION_LOG.md` nếu có quyết định mới / đổi quyết định cũ; chỉ sửa **phần tài liệu gốc bị ảnh hưởng**, kiểm tra các tài liệu liên quan không mâu thuẫn nhau.

Trạng thái: `Proposed` → `Approved` → `Implemented` · hoặc `Rejected` · `Withdrawn`. Không được ghi `Approved` / `Implemented` nếu chưa có xác nhận tương ứng của user.

## Mẫu

```
## CHG-XXX – Tiêu đề ngắn
- Trạng thái: Proposed | Ngày đề xuất: dd/mm/yyyy | Người yêu cầu: …
- Loại: BR / UI / TECH / DB / API
- Lý do / yêu cầu:
- Before:
- After:
- Ảnh hưởng – tài liệu:
- Ảnh hưởng – chức năng / màn hình:
- Ảnh hưởng – kỹ thuật (code, DB, API, dữ liệu):
- Impact Analysis & rủi ro:
- Phương án (và phương án thay thế nếu có):
- Xác nhận của user: (chưa có)
- Kế hoạch kiểm thử / hoàn tác:
```

## Danh mục

| ID | Tiêu đề | Trạng thái | Ghi chú |
|---|---|---|---|
| CHG-037 | Đổi quà Giáng sinh: phát số bí mật, popup số quà trên Lịch, trang `/admin/exchange` quay 2 vòng trên iPad | **Approved** (21/12/2026) | Nhánh `gift_exchange` (tách từ `expense_management` `96f6789`). Thêm 2 bảng (migration 0007), 6 API, biến `.env` `EXCHANGE_SECRET`. Xem chi tiết bên dưới |
| CHG-036 | Popup nhắc sự kiện đổi quà 25/12 (20 → 24/12) | **Approved** (20/12/2026) – code xong, chờ PO xác nhận | Code + test trên `expense_management`. Dùng khung POP-002 của CHG-028, không đổi DB / API. Xem chi tiết bên dưới |
| CHG-035 | Màn hình Chi phí phía admin: ghi lại / xem các khoản chi (tên sản phẩm, số lượng, số tiền) | **Approved** (20/12/2026) – code xong, chờ PO xác nhận | Code + test trên `expense_management`. Thêm bảng `expenses` (migration 0006), 4 API `/api/admin/expenses`. Xem chi tiết bên dưới |
| CHG-031 | Quảng trường: chặn lời chúc "nhập cho có" (test, asdf, zakakdfs, aaaa…) | **Approved** (11/12/2026) – code xong, chờ PO xác nhận | Code + test + tài liệu trên `wish_plaza` (chưa commit). Chỉ kiểm tra theo mẫu ký tự, không kiểm tra tiếng Việt. Xem chi tiết bên dưới |
| CHG-028 | Popup thông báo hằng ngày trên màn Lịch (chức năng mới, tin vui, nhắc nhở) | **Approved** (09/12/2026) – code xong, chờ PO xác nhận | Code + test trên `winner_ticker` (`e192af6`, `afe4451`), gộp vào `develop` qua PR #2 (`winner_ticker`). Prototype `design/prototype/announcement/` |
| CHG-027 | Giỏ quà – màn danh sách tất cả quà đã nhận | **Approved** (09/12/2026) – code xong, chờ PO xác nhận | Code + test trên `winner_ticker` (`703c90f`), gộp vào `develop` qua PR #2 (`winner_ticker`). Prototype `design/prototype/gift-basket/` |
| CHG-026 | Ẩn danh tuyệt đối bài Quảng trường trong database và file backup (không lưu tài khoản người viết cùng bài; tách bảng lượt thưởng) | **Proposed** (09/12/2026) | Chờ user duyệt; chưa code. Thay thiết kế `posts.author_user_id` + `bonus_day` đang chạy (D-090, rủi ro C-31). Xem chi tiết bên dưới |
| CHG-025 | Dải thông báo người trúng quà trên màn Lịch (ông già Noel + tuần lộc kéo) | **Approved** (09/12/2026) – code xong, chờ PO xác nhận | Code + test trên `winner_ticker` (`ffa0113`), gộp vào `develop` qua PR #2 (`winner_ticker`). Prototype `design/prototype/winner-ticker/` |
| CHG-024 | Quảng trường: người chúc được chọn giữ "Ẩn danh" hoặc nhập một tên hiển thị tự do cho từng lời chúc | **Implemented** (user xác nhận 09/12/2026; Approved 09/12/2026, phương án A + mặc định Q-24.1 → Q-24.7) | Sửa một phần D-083 / BR-034 (tài khoản vẫn không bao giờ lộ). Code + test + tài liệu trên `wish_plaza` (11/12/2026 gộp `develop` vào `wish_plaza` – vào `develop` qua PR #3). Xem "Kết quả triển khai" bên dưới |
| CHG-023 | Đồng bộ tài liệu gốc (Decision Log, Requirements, Tech, README) và phần design còn lại với bản dựng develop | **Approved** (đã triển khai, chờ xác nhận) | Xem chi tiết bên dưới. Đổi số từ CHG-020 (trùng với CHG-020 vẽ lại canvas) – commit `abc72db` vẫn ghi nhãn cũ |
| CHG-022 | Số lượt mở quà tối đa mỗi ngày cấu hình được trong `.env` (`DAILY_DRAW_LIMIT`) | **Implemented** (user xác nhận 09/12/2026; Approved 09/12/2026) | Code + test + tài liệu trên `wish_plaza` (11/12/2026 gộp `develop` vào `wish_plaza` – vào `develop` qua PR #3). Xem "Kết quả triển khai" bên dưới |
| CHG-021 | Phase 2 – Quảng trường cây thông + viết chia sẻ được +1 lượt mở quà / ngày | **Implemented** (user xác nhận 09/12/2026; Approved 09/12/2026) | Code + test + tài liệu trên `wish_plaza` (11/12/2026 gộp `develop` vào `wish_plaza` – vào `develop` qua PR #3). Còn mở Q-08 và rủi ro C-31 (mức ẩn danh trong DB – chưa được xác nhận chấp nhận riêng) |
| CHG-020 | Vẽ lại canvas Design + HTML tham chiếu theo thiết kế R1.1 | **Approved** (đã triển khai 08/12, chờ xác nhận) | Trang canvas "R1.1 · CHG-020" + 22 file `screens-r1.1/*.html` |
| CHG-019 | Đồng bộ tài liệu thiết kế UI/UX | **Approved** (đã triển khai, chờ xác nhận) | Xem chi tiết bên dưới |
| CHG-001 → CHG-018 | Các thay đổi 01–03/12/2026 (xem `CHANGELOG.md`) | **Chờ xác nhận hồi tố** | Triển khai theo yêu cầu trực tiếp của user trước khi có quy trình này; chưa có Change Request chi tiết. Khi user xác nhận sẽ chuyển sang `Implemented`. |

## Chi tiết Change Request

## CHG-019 – Đồng bộ tài liệu thiết kế UI/UX với thiết kế mới nhất
- Trạng thái: **Approved** (user yêu cầu trực tiếp 03/12/2026) · Triển khai xong phần tài liệu, **chờ user xác nhận hoàn tất** trước khi chuyển `Implemented`.
- Loại: UI/UX Design (tài liệu)
- Lý do: Design documents phải phản ánh thiết kế mới nhất đã duyệt; không dùng design cũ đã bị thay thế làm căn cứ triển khai.
- Before: `docs/design/*` còn mô tả Đăng ký 3 bước, Onboarding, POP-001 sau đăng nhập, Hồ sơ có tên hiển thị, 11 loại quà…
- After: cập nhật phần bị ảnh hưởng của `SCREEN_SPECIFICATION`, `USER_FLOW`, `SITEMAP`, `COMPONENT_SPECIFICATION`, `ui-reference/README`; đánh dấu file thiết kế cũ là **Superseded**; thêm ảnh thiết kế mới `ui-reference/screens-r1.1/` chụp từ bản chạy thật; `SYSTEM_CHANGE_SPEC.md` ghi nội dung, lý do, phạm vi từng đợt.
- Ảnh hưởng: chỉ tài liệu; không đổi code, DB, API.
- Rủi ro: ảnh chụp là trạng thái app lúc 03/12; wireframe (`WF-*`) và HTML canvas cũ không được vẽ lại.
- Hoàn tác: các file cũ được giữ nguyên, chỉ gắn nhãn Superseded.

## CHG-020 – Vẽ lại canvas Design và HTML tham chiếu theo thiết kế R1.1
- Trạng thái: **Approved** (user duyệt 08/12/2026: "duyệt, vẽ lại thiết kế" – phương án A) | Ngày đề xuất: 08/12/2026 | Người yêu cầu: user (hỏi "đã cập nhật design mới từ repo chưa") · đề xuất bởi Claude (Design)
- Loại: UI/UX Design (artifact thiết kế + tài liệu tham chiếu)
- Lý do / yêu cầu: CHG-019 chỉ đồng bộ tài liệu chữ; thiết kế mới `ui-reference/screens-r1.1/` là **ảnh chụp bản chạy**, canvas Design chưa vẽ lại (SYSTEM_CHANGE_SPEC §13.1). Còn thiếu thiết kế cho: thẻ quà thật (Quà tặng, câu đố sau khi trả lời + đáp án, bài hát có trình phát), SCR-008/009/012 bản 390, lỗi form đăng nhập (§13.2); câu pháo tay đang dùng emoji, trái quy ước icon SVG (§13.6).
- Before: canvas trang 2.3 / 2.4 còn thiết kế R1 (Đăng ký 3 bước, Hoàn thiện hồ sơ, Hồ sơ có tên hiển thị, 11 loại quà, POP-001 sau đăng nhập, không có Tắt tài khoản). `ui-reference/screens-r1.1/` chỉ có PNG.
- After:
  1. Canvas: thêm trang mới **"R1.1"**, vẽ lại theo `SCREEN_SPECIFICATION.md` v1.1 (spec thắng, ảnh PNG để đối chiếu): SCR-001 (đóng / mở tạo tài khoản, lỗi; 390 + 1440) · POP-001 trước đăng nhập (390, 390 cuộn, 1440) · SCR-004 chữ mới (390, 1440) · Menu "Cài đặt tài khoản" · SCR-007 Cài đặt tài khoản (390) · GiftCard biến thể mới: Quà tặng có ảnh, Câu đố trước / sau trả lời có đáp án, Bài hát có trình phát · SCR-008, SCR-009 (quà tặng / câu đố / bài hát), SCR-012 + DLG-009 (1440 + 390).
  2. Trang canvas cũ giữ nguyên làm lịch sử; các artboard bị thay thế (SCR-002, SCR-003, …) gắn nhãn **Superseded**.
  3. Xuất HTML tham chiếu vào `docs/design/ui-reference/screens-r1.1/*.html` (đặt cạnh PNG, PNG giữ nguyên) + cập nhật bảng trong `ui-reference/README.md`.
  4. Câu pháo tay: thiết kế dùng icon SVG; việc sửa code cho khớp **tách thành CR riêng** nếu user muốn.
- Ảnh hưởng – tài liệu: `design/ui-reference/README.md`, `SYSTEM_CHANGE_SPEC.md` §13 (đóng mục 1–2, 6 nếu duyệt), `CHANGELOG.md`. `SCREEN_SPECIFICATION.md` chỉ sửa nếu khi vẽ phát hiện mâu thuẫn spec ↔ bản chạy – sẽ báo user trước, không tự quyết.
- Ảnh hưởng – chức năng / màn hình: không đổi chức năng; chỉ bổ sung / làm mới thiết kế các màn ở mục After.
- Ảnh hưởng – kỹ thuật (code, DB, API, dữ liệu): **không**.
- Impact Analysis & rủi ro: ảnh chụp và spec có thể lệch nhau → ghi danh sách điểm lệch để user chốt; tốn thời gian / token (≈ 20–25 artboard, sinh bằng generator có sẵn).
- Phương án: (A – đề xuất) trang canvas mới "R1.1", giữ lịch sử · (B) sửa đè lên trang 2.4 – gọn hơn nhưng mất đối chiếu R1.
- Xác nhận của user: Approved 08/12/2026 (chat). Chờ xác nhận hoàn tất → Implemented.
- Kết quả triển khai (08/12/2026): canvas Design thêm trang **"R1.1 · CHG-020"** với 22 artboard; 20 artboard cũ ở trang 2.3 / 2.4 đổi tên "SUPERSEDED (R1.1) · …" (không xóa); xuất 22 file `docs/design/ui-reference/screens-r1.1/*.html`; cập nhật `ui-reference/README.md`, `SYSTEM_CHANGE_SPEC.md` §13, `CHANGELOG.md`. Không đổi code / DB / API / spec. **7 điểm lệch spec ↔ bản chạy** ghi ở `ui-reference/README.md` – chờ user chốt (có thể cần CR riêng để sửa code hoặc spec).
- Kế hoạch kiểm thử / hoàn tác: user rà trực quan trên canvas và so với `screens-r1.1/*.png`; hoàn tác = xóa trang "R1.1" và các file `.html` mới, PNG và file cũ không bị đụng tới.

## CHG-021 – Phase 2: Quảng trường cây thông + viết chia sẻ nhận thêm lượt mở quà
- Trạng thái: **Implemented** (user xác nhận 09/12/2026 – chat: "xác nhận"; đã Approved 09/12/2026) – code trên branch `wish_plaza` (đã push; 11/12/2026 gộp `develop` vào `wish_plaza` – vào `develop` qua PR #3) | Ngày đề xuất: 09/12/2026 | Người yêu cầu: user (PO) · phân tích & đề xuất bởi Claude (Design)
- Loại: BR / UI / API / DB (+ TECH nếu chọn 3D)
- Lý do / yêu cầu (nguyên văn ý PO): viết lời chúc / điều ước / tâm sự / nội dung bất kỳ → được cộng thêm 1 lượt quay số / ngày; thêm màn "Quảng trường" có cây thông Noel, các bài chia sẻ thành vật trang trí trên và quanh cây; đồng nhất design hiện tại; nếu được thì đi lại trong quảng trường kiểu 3D.
- Before: mỗi tài khoản mở tối đa **1 quà / ngày** (BR-010, D-032, G-04, AC-003/004; dữ liệu "mỗi (tài khoản, ngày) chỉ 1 kết quả"). Chưa có nơi viết / đọc chia sẻ công khai. R2 cũ (Cây giáng sinh góp quà vật lý, điều ước, Gửi thư, Bầu trời sao – Vòng 5 chưa trả lời) chưa làm.
- After (đề xuất – chờ chốt):
  1. Màn mới **SCR-015 Quảng trường** + **SCR-016 Viết chia sẻ** (bottom sheet) + **DLG-010 Đọc chia sẻ**; điều hướng thêm tab "Quảng trường" (mobile: thanh tab Lịch · Quảng trường).
  2. Bài chia sẻ: 4 loại → vật trang trí: Lời chúc = quả châu · Điều ước = ngôi sao · Tâm sự = đèn lồng · Chia sẻ = hộp quà.
  3. Lượt thưởng: bài hợp lệ đầu tiên trong ngày → +1 lượt mở quà, dùng trong ngày; Lịch hiện "Mở thêm 1 quà · lượt thưởng"; một ngày có thể có 2 kết quả (chính + thưởng).
  4. Quản trị: ẩn bài không phù hợp; Super Admin thấy người viết.
- Câu hỏi cần PO chốt (đề xuất mặc định trong ngoặc):
  - Q-01 Lượt thưởng tối đa mỗi ngày? (1 lượt, không cộng dồn, hết hạn 23:59:59)
  - Q-02 Điều kiện bài hợp lệ? (20–500 ký tự, chỉ văn bản; không cần duyệt trước)
  - Q-03 Hiện tên người viết? (người viết tự chọn hiện tên hoặc "Ẩn danh"; SA luôn biết) – liên quan D-022, C-20, C-23
  - Q-04 Kiểm duyệt? (không duyệt trước theo D-011, nhưng Admin / SA ẩn được bài) – liên quan C-21
  - Q-05 Người viết sửa / xóa bài? (không sửa; được xóa; lượt đã nhận không thu hồi)
  - Q-06 Quà thưởng dùng chung kho và quy tắc random? (có – BR-013 → BR-017, BR-015 vẫn 1 thẻ / người)
  - Q-07 Thời gian: viết được đến khi nào; sau 25/12? (lượt thưởng đến 24/12; sau 25/12 chỉ xem)
  - Q-08 Quan hệ với R2 cũ: tính năng này thay phần "điều ước trên cây" của R2? Phần góp quà vật lý / ghép quà 11:11 còn làm không (POP-001 đang nói bốc thăm trực tiếp)?
- Phương án giao diện Quảng trường (canvas trang "Phase 2 · Quảng trường (đề xuất)"):
  - **A – 2D minh họa**: SVG / CSS, kéo – phóng; nhẹ nhất; ~2–3 ngày.
  - **B – 2.5D có nhân vật đi lại** (cuộn ngang, chạm để đi): Canvas 2D / PixiJS; ~4–5 ngày.
  - **C – 3D** (three.js / react-three-fiber, low-poly dựng bằng code): C1 xoay / phóng quanh cây ~5–7 ngày · C2 đi bộ tự do (joystick / WASD) ~8–12 ngày; bắt buộc có chế độ 2D dự phòng.
  - **Đề xuất của Design:** làm 2 bước dùng chung dữ liệu / API – Bước 1: luồng viết + lượt thưởng + Quảng trường A (để mọi người viết sớm); Bước 2: nâng lên C1, giữ A làm chế độ dự phòng / trợ năng. C2 chỉ khi còn thời gian sau 20/12.
- Ảnh hưởng – tài liệu: `R1_REQUIREMENTS.md` (BR-010, G-04, AC-003/004, mục 9 dữ liệu), `DECISION_LOG.md` (D-032 và quyết định mới), `design/*` (SITEMAP, USER_FLOW, SCREEN_SPECIFICATION thêm SCR-015/016, DLG-010; COMPONENT_SPECIFICATION thêm Ornament, PlazaScene, ShareComposer, BonusDrawBadge; RESPONSIVE), `tech/TECH_PLAN.md`.
- Ảnh hưởng – chức năng / màn hình: SCR-004 Lịch (lượt thưởng, thanh tab), SCR-005 / 006 (2 thẻ quà trong 1 ngày), SCR-008 / 011 (quà thưởng trong thống kê), menu, quản trị bài chia sẻ (màn mới cho Admin / SA).
- Ảnh hưởng – kỹ thuật: bảng mới `posts` (loại, nội dung, ẩn danh, trạng thái ẩn, thời điểm); bảng kết quả mở quà cho phép 2 kết quả / (tài khoản, ngày) với cờ `is_bonus` + ràng buộc idempotent riêng; API viết / đọc / ẩn bài, lấy lượt thưởng; nếu chọn C: thêm three.js đóng gói offline, kiểm thử hiệu năng điện thoại tầm trung.
- Impact Analysis & rủi ro: đổi luật cốt lõi "1 quà / ngày" → kho quà tiêu hao nhanh gấp tối đa 2 lần (cần BTC bổ sung quà, xem CHG-011); người dùng có thể viết cho có để lấy lượt (giảm bằng độ dài tối thiểu + 1 lượt / ngày); nội dung công khai không kiểm duyệt (C-21); 3D có rủi ro tiến độ (còn 16 ngày tới 25/12) và hiệu năng / pin.
- Phương án thay thế: không cộng lượt mà tặng "vật phẩm trang trí" / huy hiệu (giữ BR-010); hoặc lượt thưởng chỉ 1 lần trong cả mùa.
- **Cập nhật 09/12/2026 – câu trả lời PO + thiết kế 2.5D (vẫn Proposed):**
  - Q-01 → **tối đa +1 lượt / ngày** (bài hợp lệ đầu tiên trong ngày).
  - Q-03 → **luôn ẩn danh**: không ai thấy người viết, kể cả Super Admin; tài khoản chỉ dùng để xác thực khi trao lượt thưởng (không trả ra API / trang quản trị). Thay đổi so với D-022 (SA thấy tất cả) – cần ghi quyết định mới vào DECISION_LOG khi duyệt.
  - Q-04 → **không kiểm duyệt** (không duyệt, không ẩn bài, không báo cáo) – chấp nhận rủi ro C-21. Bỏ mục 4 "Quản trị: ẩn bài" ở phần After.
  - Hướng giao diện: PO gửi brief "Premium 2.5D Immersive Christmas Plaza" → chọn **2.5D isometric** (làng Giáng sinh, đi lại bằng click / chạm, WASD tùy chọn), thay cho A / B / C. Bản đề xuất A / B / C cũ trên canvas coi là v1 (PO nhận xét "hơi xấu").
  - Bỏ chọn loại bài (4 chip): hình vật trang trí do hệ thống chọn ngẫu nhiên trong 5 dạng (quả châu, ngôi sao, trái tim, chuông, lá thư).
  - Mặc định Design đề xuất (chờ PO xác nhận): Q-02 5–300 ký tự; Q-05 không sửa / không xóa; Q-07 viết được 01 → 24/12, lượt thưởng hết hạn 23:59:59 cùng ngày; cây hiện 154 bài mới nhất, bài cũ hơn đọc trong Bộ sưu tập.
  - Điểm brief khác thực tế đã xử lý: lựa chọn hiện tên / trạng thái private-rejected-reported (bỏ theo Q-03, Q-04); stack Laravel + Inertia (repo dùng React + Vite, Node TS, Drizzle + PostgreSQL – thiết kế chỉ cần SVG + CSS + Canvas, không cần three.js); microcopy tiếng Anh (giữ tiếng Việt theo NFR-006); ảnh tham chiếu làng Giáng sinh không nhận được.
  - Màn hình đề xuất: SCR-015 Quảng trường · SCR-016 Chia sẻ (Letter) · DLG-010 Đọc điều ước (Gift tag) · SCR-017 Bộ sưu tập điều ước · banner trên SCR-004.
  - Chỉnh theo PO (09/12): giữ hình Ghế ký ức, Góc quà, quầy Ca cao nóng nhưng bỏ chức năng (ẩn thư trên ghế, bỏ chữ "Góc quà" và "Ca cao nóng"); tạm ẩn cột chỉ đường; đổi trái tim → tất Giáng sinh; bỏ nút nổi "Viết lời chúc" (vào form qua Hòm thư, chip thưởng, Prompt cây); Bộ sưu tập vào qua panel Địa điểm / tab Điều ước.
  - Chỉnh theo PO (09/12): ghế ở vị trí Ghế ký ức xoay 180° (lưng ghế quay ra ngoài, mặt ghế hướng về cây).
  - Sản phẩm thiết kế: `design/prototype/christmas-plaza.html` (prototype tương tác, 16 trạng thái, desktop + mobile) · `design/PLAZA_DESIGN_SPEC.md` (spec + handoff).
- Xác nhận của user: **Approved 09/12/2026** (chat: "oke, duyệt") – duyệt kèm các mặc định Design (Q-02 5–300 ký tự, Q-05 không sửa / xóa, Q-06 dùng chung kho và quy tắc random, Q-07 viết 01 → 24/12, lượt thưởng hết hạn 23:59:59). Còn mở: Q-08 (quan hệ với R2 cũ – C-30).
- Đã cập nhật (09/12): `R1_REQUIREMENTS.md` (BR-010, BR-018, FR-034 → FR-039, BR-033 → BR-040, UC-011, AC-024 → AC-028, mục 9), `DECISION_LOG.md` (D-081 → D-087, C-28 → C-30), `SYSTEM_CHANGE_SPEC.md` (§3.9, §11, §12), `CHANGELOG.md`, `design/SCREEN_SPECIFICATION.md` (SCR-015/016/017, DLG-010, SCR-004 bổ sung), `SITEMAP.md`, `USER_FLOW.md` (UF-10, UF-11), `COMPONENT_SPECIFICATION.md` (§4), `RESPONSIVE_SPECIFICATION.md` (§5), `DESIGN_SYSTEM.md` (§6), `design/ui-reference/README.md` + `screens-p2/` (20 ảnh), canvas Design trang "Phase 2 · Quảng trường (CHG-021)".
- **Kết quả triển khai (09/12/2026, branch `wish_plaza`; user xác nhận 09/12/2026 → `Implemented`):** làm CHG-022 trước rồi CHG-021, 6 commit code nhỏ (`ad08bc6`, `a6097b4`, `7fcbcbb`, `6159401`, `ee113ca`, `6420ccf`) + 1 commit tài liệu; đã push lên `origin/wish_plaza` theo yêu cầu của user; **chưa gộp `develop`**.
  - *DB:* migration `0003_chg021_022_multi_draw_plaza` – bảng `posts` (nội dung, dạng + màu vật trang trí, `created_at`; `author_user_id` + `bonus_day` chỉ được ghi ở bài nhận lượt thưởng để chống trùng, unique một phần `(author_user_id, bonus_day)`; các bài khác để NULL); DB demo `data/pglite` đang commit trong git **chưa** được migrate (chạy khi khởi động server).
  - *API:* `GET /api/plaza/posts` (mới nhất trước, phân trang con trỏ) · `POST /api/plaza/posts` → `{post, bonusGranted, bonusClaimedToday}` · `GET /api/plaza/state` (bổ sung ngoài spec: `phase`, `canPost`, `bonusEnabled`, `bonusClaimedToday`, `bonusAvailable`). 5–300 ký tự sau trim, gửi 01 → 24/12 giờ VN, từ 25/12 `403 PLAZA_READONLY`, trước 01/12 `403 PLAZA_CLOSED`. Dạng + màu vật trang trí do **máy chủ** chọn ngẫu nhiên. Lượt thưởng cấp theo bài hợp lệ đầu tiên trong ngày VN, không phụ thuộc trạng thái Lịch; 2 tab gửi cùng lúc chỉ +1.
  - *Ẩn danh:* DTO chọn từng trường (`id, content, shape, color, createdAt`); `author_user_id` / `bonus_day` không ra API, log, audit hay file sao lưu (D-090, C-31).
  - *Web:* route `/plaza` (lazy, chunk riêng) · header tab "Lịch Advent · Quảng trường" (≥ 720px) + thanh tab dưới "Lịch Advent · Quảng trường · Điều ước" (< 720px; "Điều ước" → `/plaza?collection=1`) · banner mời chia sẻ ở Lịch khi còn lượt thưởng · cảnh isometric port từ prototype (A* click-to-walk, WASD, D-pad mobile, camera bám theo, tuyết canvas), thẻ đọc điều ước, thư "Chia sẻ Giáng sinh của bạn" (nháp lưu `localStorage`), hiệu ứng bay lên cây, thẻ thành công + vé "+1 lượt", Bộ sưu tập (tìm không dấu, lọc, mới nhất / ngẫu nhiên), trạng thái tải / lỗi / trống / chỉ xem / chưa mở, `prefers-reduced-motion`. Cờ prototype giữ TẮT (Ghế ký ức, Góc quà, quầy ca cao chỉ là trang trí; ẩn cột chỉ đường; không có nút nổi "Viết lời chúc"; không có bộ chuyển "Trạng thái thiết kế" và dữ liệu mẫu).
  - *Lệch / bổ sung so với spec – đã ghi vào `DECISION_LOG.md` (D-089 → D-092), chờ PO xác nhận:* `draw_no` **và** `is_bonus` cùng có (D-089) · mức ẩn danh vs DB / sao lưu (D-090) · Q-22.2 chỉ có dung sai 10 giây, tối đa 1 lượt (D-091) · sức chứa cây 154 ô = 112 + 42, prototype chỉ có 149 (D-092). Không cần CR mới cho các điểm lệch này – chưa có thay đổi nghiệp vụ / thiết kế ngoài phạm vi đã duyệt. (Sau đó PO yêu cầu thêm tên người chúc → CR riêng **CHG-024**, phía dưới.)
  - *Kiểm thử:* typecheck sạch · **80/80 test Vitest** (7 file; mới: `multi-draw` 13, `plaza` 20, `plaza-scene` 9) · `npm run build` qua · đã duyệt tay trên trình duyệt desktop + mobile 375 (luồng gửi + thưởng, gửi lần 2 khi đã nhận thưởng, đọc nhãn, Bộ sưu tập + tìm không dấu, chỉ xem 26/12, chưa mở 30/11, màn lỗi + Thử lại, Lịch có banner). Chưa kiểm: hiệu năng khung hình trên máy thật (môi trường kiểm tra chỉ đạt ~2 fps ở cả trang Lịch), `prefers-reduced-motion` bằng trình duyệt thật.
- Kế hoạch kiểm thử / hoàn tác: test idempotent lượt thưởng (2 tab), đổi ngày lúc 00:00, kho hết khi mở quà thưởng; tắt lượt thưởng bằng `SHARE_BONUS_DRAWS_PER_DAY=0` (CHG-022) nếu có sự cố.
- **Rà soát khi gộp (CHG-023, 09/12/2026) – chờ PO / dev chốt trước khi code** (không sửa nội dung đã duyệt ở trên):
  1. *Số hiệu đã đổi khi gộp vào `develop`* (trùng với CHG-023 đã push): FR-029 → FR-035 ⇒ FR-034 → FR-040 · BR-029 → BR-039 ⇒ BR-033 → BR-043 · AC-017 → AC-024 ⇒ AC-024 → AC-031 · UC-010 ⇒ UC-011 · D-060 → D-067 ⇒ D-081 → D-088 · C-24 → C-26 ⇒ C-28 → C-30. Nội dung CR này ở trên đã dùng số mới.
  2. *Bảng dữ liệu:* dòng "Ảnh hưởng – kỹ thuật" (bảng `posts` có cột ẩn danh / trạng thái ẩn / loại) đã cũ so với Q-03, Q-04 và việc bỏ chip loại; căn cứ để code là mục 9 `R1_REQUIREMENTS.md` (đã sửa).
  3. *Cờ lượt thưởng:* CR này nói cột `is_bonus` trên `daily_opens`, CHG-022 nói cột `draw_no` + unique `(user_id, day, draw_no)`. Hai thiết kế khác nhau cho cùng một bảng – cần chốt một (đề xuất: chỉ dùng `draw_no`).
  4. *Mức ẩn danh (D-083):* để chặn trùng lượt thưởng vẫn phải lưu được ai đã nhận thưởng; `server/lib/backup.ts` hiện xuất mọi bảng (`users`, `daily_opens`, …) ra JSON mỗi 03:00. Cần chốt "ẩn danh" là chỉ ở giao diện / API hay cả trong DB và file backup (nếu cả backup: không lưu người viết trong `posts`, tách bảng lượt thưởng và loại khỏi backup).
  - **PO chốt 09/12/2026 (sau rà soát):** điểm 3 → dùng **`draw_no` + cờ `is_bonus`** trên `daily_opens`, unique `(user_id, day, draw_no)` (Design chốt kỹ thuật, khớp CHG-022); điểm 4 → **ẩn danh cả trong database và file backup** (thực thi ở **CHG-026**, Proposed): bảng `posts` không có cột người viết; bảng riêng `share_bonus_claims (user_id, day)` unique `(user_id, day)`, không lưu `post_id` và không lưu giờ nhận; `posts.id` dùng UUID ngẫu nhiên (không đánh số tăng dần) để không đối chiếu được thứ tự.
  - **Ghi chú kỹ thuật – đối chiếu `tech/TECH_PLAN.md` (09/12/2026):**
    - Ẩn danh cả ở log: route gửi bài **không** ghi `audit_logs` có `actor_id`, và log request (pino) của route này không ghi user id / IP (IP + giờ gửi đủ để đoán người viết trong LAN). Chống spam (nếu cần) chỉ giữ trong bộ nhớ, không lưu.
    - Tên gọi: `TECH_PLAN.md` mục 6 dùng "Phase 2" cho Quả cầu ký ức; Quảng trường (CHG-021) cần một mục riêng trong lộ trình kỹ thuật để không trùng tên. Kế hoạch R2 "Cây giáng sinh – bảng `wishes` có `author_id`" chồng lấn với Quảng trường – **PO 09/12: giữ lại trong `TECH_PLAN.md` với ghi chú "Xem xét thay đổi spec"**, chờ Q-08 (C-30).

## CHG-022 – Số lượt mở quà tối đa mỗi ngày cấu hình được trong `.env`
- Trạng thái: **Implemented** (user xác nhận 09/12/2026 – chat: "xác nhận"; đã Approved 09/12/2026) – code trên branch `wish_plaza` (đã push; 11/12/2026 gộp `develop` vào `wish_plaza` – vào `develop` qua PR #3) | Ngày đề xuất: 09/12/2026 | Người yêu cầu: user (PO) · phân tích: Claude (Design)
- Loại: BR / TECH / DB / API / UI
- Lý do / yêu cầu (ý PO): "số lượt bốc quà tối đa trong ngày có thể set được trong file config hoặc env".
- Before: cứng 1 lượt / tài khoản / ngày – `daily_opens` có unique index `daily_opens_user_day_uq (user_id, day)`; `gift-engine.ts` trả lại kết quả cũ khi đã mở (`alreadyOpened`); `calendar.ts` gom kết quả theo ngày (`openedMap`, `todayOpened`); `server/config.ts` chưa có biến giới hạn.
- After (đề xuất):
  1. Biến mới trong `.env` (schema zod ở `server/config.ts`): `DAILY_DRAW_LIMIT` – số nguyên 1–10, mặc định **1** (không khai báo thì hành vi giữ y như hiện tại). Đọc lúc khởi động server; đổi giá trị cần khởi động lại. Ghi vào `.env.example`.
  2. Nếu CHG-021 được duyệt: thêm `SHARE_BONUS_DRAWS_PER_DAY` (0–1, mặc định 1; 0 = tắt thưởng chia sẻ). Tổng lượt trong ngày = `DAILY_DRAW_LIMIT` + lượt thưởng đã nhận.
  3. DB: thêm cột `draw_no` vào `daily_opens`, đổi unique thành `(user_id, day, draw_no)`, migration Drizzle (dữ liệu cũ `draw_no = 1`). Mở quà trong transaction: đếm lượt đã mở trong ngày, còn lượt thì chèn `draw_no` kế tiếp; unique index chặn bấm đúp / 2 tab.
  4. API: lịch trả thêm `drawLimitToday`, `drawsUsedToday`, `drawsLeftToday` và danh sách kết quả mỗi ngày; mở quà trả `drawNo`, `drawsLeftToday`; hết lượt trả lỗi thân thiện mã `DAILY_LIMIT_REACHED`.
  5. UI (Design vẽ sau khi duyệt): ô "Hôm nay" hiện "Còn N lượt" khi còn nhiều hơn 1; màn kết quả có nút "Mở tiếp · còn N lượt"; ô ngày mở nhiều quà có huy hiệu "×2"; Hồ sơ / thống kê liệt kê nhiều quà một ngày; câu đố gắn theo từng lượt. Khi `DAILY_DRAW_LIMIT=1` giao diện không đổi.
- Câu hỏi PO (mặc định đề xuất trong ngoặc):
  - Q-22.1 Giới hạn là lượt cơ bản, lượt thưởng chia sẻ (CHG-021) cộng thêm ngoài giới hạn? (có – 2 biến riêng)
  - Q-22.2 Mở bù ngày hôm trước (grace) được mấy lượt? (1 lượt như hiện tại)
  - Q-22.3 Lượt chưa dùng có cộng dồn sang hôm sau? (không)
  - Q-22.4 Cần đổi giới hạn khi đang chạy mà không khởi động lại? (không – dùng `.env`; nếu cần thì làm CR riêng: bảng settings + màn quản trị)
- Ảnh hưởng – tài liệu: `R1_REQUIREMENTS.md` (BR-010, G-04, AC-003/004, mục dữ liệu), `DECISION_LOG.md` (D-032 + quyết định mới), `SYSTEM_CHANGE_SPEC.md`, `design/SCREEN_SPECIFICATION.md` (SCR-004/005/006/008/011), `.env.example`, hướng dẫn triển khai.
- Ảnh hưởng – kỹ thuật: `server/config.ts`, `server/db/schema.ts` + migration trong `drizzle/`, `server/modules/gift-engine.ts`, `server/modules/calendar.ts`, thống kê quản trị (`admin-gifts.ts`, `admin-other.ts`), kiểu dữ liệu trong `shared/`, màn Lịch + kết quả trong `web/`, tests.
- Impact Analysis & rủi ro: kho quà tiêu hao nhanh gấp N lần (cộng thêm lượt thưởng nếu có CHG-021) – BTC cần đủ quà, khi hết kho sẽ rơi vào quà dự phòng; tăng giới hạn giữa mùa chỉ áp dụng từ lúc đổi (người mở các ngày trước không được bù); migration đổi unique index – backup trước khi chạy.
- Phương án thay thế: giữ cứng 1 lượt; hoặc đặt giới hạn trong bảng settings + màn Admin cho Super Admin đổi không cần khởi động lại.
- Xác nhận của user: **Approved 09/12/2026** (chat: "duyệt CHG-022") – theo các mặc định: Q-22.1 hai biến riêng (lượt cơ bản + lượt thưởng chia sẻ); Q-22.2 mở bù ngày hôm trước chỉ 1 lượt; Q-22.3 không cộng dồn; Q-22.4 đặt trong `.env`, đổi giá trị cần khởi động lại.
- Ghi chú kết hợp CHG-021: `SHARE_BONUS_DRAWS_PER_DAY=0` thay cho cờ tắt `SHARE_BONUS_ENABLED=false` nêu trong kế hoạch hoàn tác của CHG-021 (chỉ dùng một biến).
- Đã cập nhật (09/12): `R1_REQUIREMENTS.md` (BR-010, BR-041 → BR-043, FR-040, AC-029 → AC-031), `DECISION_LOG.md` (D-088), `SYSTEM_CHANGE_SPEC.md` (§3.10), `CHANGELOG.md`, `design/SCREEN_SPECIFICATION.md` (mục "Nhiều lượt mở quà / ngày – CHG-022").
- **Kết quả triển khai (09/12/2026, branch `wish_plaza`; user xác nhận 09/12/2026 → `Implemented`):** commit `ad08bc6` (cấu hình + schema), `a6097b4` (API), `7fcbcbb` (giao diện Lịch); đã push lên `origin/wish_plaza`, chưa gộp `develop`.
  - *Cấu hình:* `DAILY_DRAW_LIMIT` (1–10, mặc định 1) và `SHARE_BONUS_DRAWS_PER_DAY` (0–1, mặc định 1; 0 = tắt) trong `server/config.ts` + `.env.example`, đọc lúc khởi động. **`.env` của repo không bị đổi** (mặc định cho hành vi cũ khi không khai báo).
  - *DB:* migration `0003` – `daily_opens.draw_no` (dữ liệu cũ = 1) + `is_bonus`; unique `(user_id, day)` → `(user_id, day, draw_no)`.
  - *API:* `openGift` trong 1 transaction, khóa dòng user; lượt cơ bản dùng trước, lượt thưởng sau; hết lượt → `DAILY_LIMIT_REACHED`; xin sai thứ tự → `DRAW_OUT_OF_ORDER`; xin cùng `drawNo` hai lần (bấm đúp / 2 tab) chỉ tạo 1 kết quả. Lịch trả `drawLimitToday`, `drawsUsedToday`, `drawsLeftToday`, `bonusDrawsToday`, `bonusAvailable`, và `draws` mỗi ô; mở quà trả `drawNo`, `isBonus`, `drawsTotal`; `GET` kết quả một ngày trả `opens[]` (giữ `open` = lượt 1 để tương thích R1). Hết kho giữa chừng: lượt đó nhận quà dự phòng. Dung sai 10 giây quanh 00:00 chỉ cho tối đa 1 lượt (D-091).
  - *Giao diện:* ô "Hôm nay" hiện "Còn N lượt", ô nhiều quà có huy hiệu "×N", CTA "Mở quà hôm nay" / "Mở tiếp · còn N lượt" / "Mở thêm 1 quà · lượt thưởng" / "Xem lại quà hôm nay", thẻ quà có "Lượt i / N" hoặc "Lượt thưởng" (ẩn khi ngày đó chỉ có 1 quà), câu đố gắn theo từng lượt; Ai trúng gì (SCR-011) mỗi lượt một dòng, cột "Lượt" chỉ hiện khi có người đã mở lượt thứ 2 trở lên hoặc lượt thưởng. Khi `DAILY_DRAW_LIMIT=1` và không có thưởng, giao diện giữ y như R1.
  - *Kiểm thử:* `tests/multi-draw.test.ts` (13 ca: kiểm tra cấu hình, hồi quy AC-031 = R1, AC-029 giới hạn 3, bấm đúp / 2 tab / request đồng thời không vượt lượt, BR-015 / BR-016 / BR-026 qua nhiều lượt, câu trả lời theo lượt, qua 00:00 giờ VN và dung sai 10 giây, quản trị mỗi lượt một dòng) + toàn bộ 80/80 test qua.
- Kế hoạch kiểm thử / hoàn tác: hồi quy với giới hạn 1 (phải giống hiện tại); giới hạn 2, 3; bấm đúp / 2 tab; qua 00:00 giờ VN (`FAKE_NOW`); hết kho giữa lượt; hoàn tác = đặt `DAILY_DRAW_LIMIT=1` (kết quả đã mở vẫn giữ).
- **Rà soát khi gộp (CHG-023, 09/12/2026) – chờ PO chốt:** Q-22.2 ghi "mở bù ngày hôm trước (grace) 1 lượt như hiện tại", nhưng code **không có mở bù**: `calendar.ts` báo `MISSED` "ô … không mở bù được" (D-053); thứ duy nhất có là dung sai 10 giây quanh 00:00 (`MIDNIGHT_GRACE_MS`). Đề nghị sửa Q-22.2 thành "không mở bù; giữ dung sai 10 giây" (D-088 đã ghi chú). Số hiệu đã đổi khi gộp: FR-029 → FR-035 ⇒ FR-034 → FR-040 · BR-029 → BR-039 ⇒ BR-033 → BR-043 · AC-017 → AC-024 ⇒ AC-024 → AC-031 · UC-010 ⇒ UC-011 · D-060 → D-067 ⇒ D-081 → D-088 · C-24 → C-26 ⇒ C-28 → C-30.
- **PO chốt 09/12/2026:** Q-22.2 → **không có mở bù** ngày hôm trước ("lỡ là mất", D-053); giữ dung sai 10 giây quanh 00:00 (`MIDNIGHT_GRACE_MS`).
- **Ghi chú kỹ thuật – đối chiếu `tech/TECH_PLAN.md` mục 5.2 (09/12/2026):**
  - Hiện "mở quà" idempotent theo `(user, day)`: bấm đúp trả lại đúng 1 kết quả. Với nhiều lượt, bấm đúp có thể **tiêu 2 lượt**. Client phải gửi `drawNo` muốn mở (= số lượt đã mở + 1): đã có `(user, day, drawNo)` → trả lại kết quả cũ; `drawNo` khác lượt kế tiếp → không mở thêm (bản dựng trên nhánh `wish_plaza` trả lỗi `DRAW_OUT_OF_ORDER`, PO chốt theo code 09/12/2026). Giữ khóa `users … FOR UPDATE` như cũ.
  - **PO xác nhận 09/12/2026:** làm theo cách trên. Xem lại ngày có nhiều quà: phương án "Lật trang ‹ Quà i / n ›", quà mới nhất trước (D-096).
  - **Đã thêm 09/12/2026:** 3 biến `DAILY_DRAW_LIMIT=1`, `SHARE_BONUS_DRAWS_PER_DAY=1`, `WINNER_TICKER_ENABLED=true` vào `.env`, `.env.example` và `tech/BUILD_GUIDE.md` mục 4 (chưa có hiệu lực tới khi code xong; config hiện bỏ qua biến lạ).
  - Deep link thẻ quà `/?day=dd` cần thêm số lượt khi một ngày có nhiều quà (`/?day=dd&draw=n`).
  - `.env` trên máy chạy thật của PO khác `.env` trong repo (C-27): khi triển khai phải thêm `DAILY_DRAW_LIMIT`, `SHARE_BONUS_DRAWS_PER_DAY`, `WINNER_TICKER_ENABLED` vào **cả hai**, và ghi vào `BUILD_GUIDE.md` mục 4.

## CHG-023 – Đồng bộ tài liệu gốc và phần design còn lại với bản dựng
- Trạng thái: **Approved** (user yêu cầu trực tiếp 07/12/2026: "check lại thay đổi trong branch develop và update tài liệu, design") · Triển khai xong phần tài liệu, **chờ user xác nhận hoàn tất** trước khi chuyển `Implemented`.
- Loại: BR / UI / TECH (chỉ tài liệu)
- Lý do: sau CHG-001 → CHG-019, `DECISION_LOG.md`, `R1_REQUIREMENTS.md`, `tech/*` và `README.md` còn mô tả đăng ký 3 bước, cổng 3100 / 5173, 11 loại quà, 33 test; đồng thời nhiều chỗ bản dựng đã khác spec 1.0 mà chưa ghi lại (FR-029 → FR-032, quy tắc ảnh GIF, ngày bắt đầu lịch, giờ thật, DB trong git).
- Before: `SYSTEM_CHANGE_SPEC.md` mục 10 liệt kê các tài liệu gốc còn mâu thuẫn "chờ duyệt".
- After:
  - `DECISION_LOG.md`: D-060 → D-080 (D-057 → D-059 đã dùng cho CHG-017 / CHG-019); ghi chú lại D-020, D-028, D-029, D-050, D-051; thêm C-24 → C-27 (C-27 = repo lệch môi trường thật của PO).
  - `R1_REQUIREMENTS.md` v1.2: FR đăng nhập / hồ sơ / người dùng, 12 loại quà, FR-029 → FR-032, BR-009, BR-028, BR-029, UC, AC.
  - `tech/TECH_PLAN.md`, `BUILD_GUIDE.md`, `PROGRESS.md`, `README.md`: API đăng nhập, `SIGNUP_OPEN`, migration 0001 / 0002, `seed-luck`, 38 test, quy tắc cổng 3101 / 5180 và PostgreSQL local so với mặc định trong repo, Change Management.
  - `design/*`: chỉ bổ sung phần CHG-019 chưa có (ghi chú bản dựng, deep link `/?day=dd`, GIF, ngày bắt đầu không chọn được ngày đã qua, khối "Giờ máy chủ", nhạc ở `data/music`); không vẽ lại ảnh.
- Ảnh hưởng – tài liệu: các file trên. **Không đổi code, DB, API, cấu hình.**
- Ảnh hưởng – chức năng / màn hình / kỹ thuật: không.
- Impact Analysis & rủi ro:
  - Tài liệu ghi cổng 3101 / 5180 và PostgreSQL local là môi trường của PO, nhưng repo vẫn mặc định 3100 / 5173 / PGlite (**C-27**) – tài liệu ghi rõ cả hai, không sửa cấu hình (đổi cấu hình cần CR riêng; `CLAUDE.md` cấm đổi cổng). **PO chọn "Giữ nguyên" 09/12/2026 (D-080)** → không lập CR, C-27 đóng.
  - Các quyết định D-070 → D-072 và D-076 → D-079 ở trạng thái *Implemented – chờ xác nhận*: nếu user không đồng ý thì phải sửa lại cả code và tài liệu.
- Phương án thay thế: chỉ ghi chú vào `SYSTEM_CHANGE_SPEC.md` mà không sửa tài liệu gốc (bị loại vì gốc vẫn mâu thuẫn).
- Hoàn tác: `git revert` commit tài liệu; bản gốc trước CHG-023 ở commit `5ec90ad`.
- **Gộp với CHG-021 / CHG-022 (09/12/2026):** CR này lập 07/12 với nhãn CHG-020 (commit `abc72db` vẫn ghi nhãn đó) nhưng trùng số với "CHG-020 vẽ lại canvas" của bản Design → **đổi thành CHG-023** (PO duyệt đổi số CHG của bản này). Các số hiệu phần Phase 2 cũng được đánh số lại cho nối tiếp: FR-029 → FR-035 ⇒ FR-034 → FR-040 · BR-029 → BR-039 ⇒ BR-033 → BR-043 · AC-017 → AC-024 ⇒ AC-024 → AC-031 · UC-010 ⇒ UC-011 · D-060 → D-067 ⇒ D-081 → D-088 · C-24 → C-26 ⇒ C-28 → C-30.

## CHG-024 – Quảng trường: chọn "Ẩn danh" hoặc nhập tên hiển thị người chúc
- Trạng thái: **Implemented** (user xác nhận 09/12/2026 – chat: "xác nhận"; đã Approved 09/12/2026) – code trên branch `wish_plaza` (đã push; 11/12/2026 gộp `develop` vào `wish_plaza` – vào `develop` qua PR #3) | Ngày đề xuất: 09/12/2026 | Người yêu cầu: user (PO) · phân tích: Claude
- Loại: BR / UI / API / DB
- Lý do / yêu cầu (ý PO): "cho phép người dùng giữ nguyên là Ẩn danh hoặc nhập một text mới làm tên hiển thị người chúc".
- Before (đã duyệt ở CHG-021, đã code trên `wish_plaza`): bài **luôn ẩn danh** (D-083, BR-034, AC-026). Form SCR-016 có khối cố định "Luôn ẩn danh – Không ai thấy tên bạn, kể cả Admin"; mọi nơi hiện bài đều ghi nhãn "Ẩn danh": thẻ đọc điều ước (DLG-010), thẻ xem nhanh trên cảnh, Bộ sưu tập (SCR-017), thẻ thành công, dòng mô tả Hòm thư "Viết lời chúc · luôn ẩn danh", thẻ chào, tiêu đề Bộ sưu tập "tất cả đều ẩn danh". `PostDto = {id, content, shape, color, createdAt}`; bảng `posts` không có trường tên.
- After (đề xuất):
  1. **Form SCR-016:** thay khối "Luôn ẩn danh" bằng lựa chọn **Người chúc**: ◉ **Ẩn danh** (mặc định mỗi lần mở form) · ○ **Hiện tên** + ô nhập "Tên bạn muốn hiện (vd: Santa, Team Dev…)". Dòng chú thích dưới ô: "Tên do bạn tự nhập, không gắn với tài khoản. Không sửa / xóa được sau khi gửi." Dòng xem trước khi chọn "Hiện tên": "Sẽ hiện: «Tên»".
  2. **Hiển thị:** nơi nào đang ghi "Ẩn danh" thì ghi **tên đã nhập** (biểu tượng người thay cho mặt nạ); chưa nhập thì vẫn "Ẩn danh" như cũ. Bài đã gửi trước đây giữ "Ẩn danh".
  3. **Dữ liệu / API:** `posts.signature` (text, null = ẩn danh, ≤ 30 ký tự); `POST /api/plaza/posts` nhận thêm `signature` tùy chọn; `PostDto` thêm `signature: string | null`. **Tài khoản người viết vẫn không bao giờ ra API / trang quản trị / log / sao lưu** – chỉ thông tin người viết *tự chọn* tiết lộ mới hiện.
  4. **Quy tắc:** tên bỏ khoảng trắng đầu / cuối, 1–30 ký tự Unicode, không xuống dòng / ký tự điều khiển; để trống hoặc chọn "Ẩn danh" = không lưu tên. Không kiểm duyệt (D-084), không sửa / xóa (D-085).
  5. **Sao chép đổi:** "luôn ẩn danh" → "mặc định ẩn danh" ở Prompt Hòm thư, thẻ chào, thẻ thành công ("… mọi người sẽ thấy nó, ẩn danh" → theo lựa chọn), tiêu đề Bộ sưu tập ("tất cả đều ẩn danh" → "n điều ước"), `aria-label`.
- Câu hỏi PO cần chốt (mặc định đề xuất trong ngoặc):
  - Q-24.1 Tên là **text tự do, không xác thực** (ai cũng có thể ghi tên người khác hoặc tên bất kỳ)? (Có – phù hợp "nhập một text mới" và D-084 không kiểm duyệt. Nếu cần chống mạo danh: chỉ cho chọn giữa "Ẩn danh" và **tên tài khoản** đã xác thực – xem Phương án B.)
  - Q-24.2 Độ dài tên? (1–30 ký tự, một dòng)
  - Q-24.3 Nhớ lựa chọn lần trước trên thiết bị? (Không – mỗi lần mở form mặc định "Ẩn danh" để tránh lộ tên do quên bỏ chọn)
  - Q-24.4 Bài cũ (đã gửi trước khi có tính năng) giữ "Ẩn danh", không cho người viết bổ sung tên sau? (Có – cùng lý do D-085 không sửa bài)
  - Q-24.5 Ô tìm kiếm Bộ sưu tập tìm cả theo tên người chúc (không dấu vẫn khớp)? (Có – tìm nội dung **và** tên)
  - Q-24.6 Thêm bước chặn nhầm khi gửi với tên thật (xem trước "Sẽ hiện: «Tên»", không cần hộp xác nhận riêng)? (Có – chỉ xem trước)
  - Q-24.7 Mạo danh / tên phản cảm không xử lý được vì không kiểm duyệt (mở rộng C-28)? (Chấp nhận; giảm nhẹ bằng giới hạn 30 ký tự, một dòng, nhãn "tự nhập" không cần thiết trừ khi PO muốn)
- Ảnh hưởng – tài liệu: `R1_REQUIREMENTS.md` (FR-035, FR-037, FR-038; **BR-034** viết lại: tài khoản không lộ, tên hiển thị do người viết tự chọn; BR-033 thêm quy tắc tên; **AC-026** sửa, thêm AC mới cho chọn tên / tên không hợp lệ / bài cũ; mục 9 dữ liệu `posts`), `DECISION_LOG.md` (**D-083 Superseded một phần** + quyết định mới D-093; D-090 / C-31 giữ nguyên vì tài khoản vẫn được bảo vệ; C-28 cập nhật), `design/SCREEN_SPECIFICATION.md` (SCR-015 Prompt, SCR-016, DLG-010, SCR-017), `design/PLAZA_DESIGN_SPEC.md`, `design/COMPONENT_SPECIFICATION.md`, `SYSTEM_CHANGE_SPEC.md` §3.9, `tech/TECH_PLAN.md` (§4.1 `posts`, §5.8), `CHANGELOG.md`. Ảnh `ui-reference/screens-p2/` và prototype `christmas-plaza.html` còn ghi "Ẩn danh" cố định – **chỉ ghi chú lệch, không vẽ lại** (trừ khi PO yêu cầu Design vẽ lại).
- Ảnh hưởng – chức năng / màn hình: SCR-016 (khối chọn người chúc), DLG-010, thẻ xem nhanh, SCR-017 (dòng người chúc + tìm kiếm), thẻ thành công, copy ở SCR-015.
- Ảnh hưởng – kỹ thuật: migration `0004` thêm `posts.signature` (nullable, không ảnh hưởng dữ liệu cũ); `shared/plaza.ts` (`SIGNATURE_MAX`, `checkSignature`), `shared/api-types.ts` (`PostDto.signature`, body tạo bài), `server/modules/plaza.ts`, `server/lib/backup.ts` (xuất `signature` – là nội dung công khai; vẫn **không** xuất `author_user_id` / `bonus_day`), `web/src/plaza/parts.tsx` (ShareLetter, SuccessCard, WishTag, Collection, PlacesPanel), `web/src/pages/PlazaPage.tsx` (payload gửi bài, thẻ xem nhanh), `tests/plaza.test.ts` (sửa kiểm tra ẩn danh: DTO vẫn không có tài khoản nhưng có `signature`; kiểm tra độ dài, trống, xuống dòng, bài cũ). Khối lượng ước tính ≈ 0,5 – 1 ngày.
- Impact Analysis & rủi ro:
  - **Mất "an toàn tâm lý" của ẩn danh:** người viết tâm sự có thể lỡ nhập tên thật; giảm bằng mặc định "Ẩn danh", dòng xem trước, cảnh báo "không sửa / xóa được".
  - **Mạo danh / tên phản cảm:** không kiểm duyệt (D-084) nên không gỡ được – rủi ro C-28 tăng; chấp nhận hoặc chọn Phương án B.
  - **Suy ra người viết:** người dùng chọn tên có thể bị đoán; tài khoản vẫn không lộ (D-090 / C-31 không đổi).
  - Tài liệu / ảnh design còn ghi "luôn ẩn danh" trong khi bản chạy cho phép hiện tên → phải ghi chú lệch rõ ràng, tránh hiểu nhầm khi đọc spec cũ (`screens-p2/`).
  - Không đổi lượt thưởng, kho quà, cửa sổ ngày, hay cách cộng +1.
- Phương án:
  - **A (đề xuất, đúng yêu cầu):** "Ẩn danh" hoặc **tên tự nhập** cho từng bài, như mô tả ở After.
  - **B:** "Ẩn danh" hoặc **tên tài khoản** (đã xác thực, không mạo danh được, không cần nhập; nhưng người viết không đặt được tên mới như yêu cầu).
  - **C:** cả ba: "Ẩn danh" / "Tên tài khoản" / "Tên khác…". Nhiều lựa chọn hơn, form phức tạp hơn.
  - Không làm: giữ nguyên "luôn ẩn danh" (D-083).
- Xác nhận của user: **Approved 09/12/2026** (chat: "Duyệt A, làm đi") – chọn **phương án A** và chấp nhận toàn bộ mặc định đề xuất: Q-24.1 tên tự do, không xác thực · Q-24.2 1–30 ký tự, một dòng · Q-24.3 không nhớ lựa chọn lần trước · Q-24.4 bài cũ giữ "Ẩn danh" · Q-24.5 tìm cả theo tên · Q-24.6 chỉ xem trước "Sẽ hiện: «Tên»" · Q-24.7 chấp nhận rủi ro mạo danh / tên phản cảm.
- Kế hoạch kiểm thử / hoàn tác: test API (có tên / trống / chỉ khoảng trắng / 31 ký tự / có xuống dòng; bài cũ `signature = null`; DTO không chứa tài khoản; sao lưu có `signature` nhưng không có `author_user_id`); duyệt tay form (chọn "Ẩn danh" ↔ "Hiện tên", xem trước, mobile 375), nơi hiển thị (thẻ đọc, xem nhanh, Bộ sưu tập, thẻ thành công), tìm theo tên không dấu; hoàn tác = bỏ cột `signature` và hiển thị luôn "Ẩn danh" (migration hoàn tác thêm một bước; dữ liệu tên đã nhập sẽ mất).
- **Kết quả triển khai (09/12/2026, branch `wish_plaza`; user xác nhận 09/12/2026 → `Implemented`; đã push lên `origin/wish_plaza` – `85f2664`; 11/12/2026 gộp `develop` vào `wish_plaza` – vào `develop` qua PR #3):**
  - *DB:* migration `0004_chg024_post_signature` thêm `posts.signature` (text, nullable); bài cũ = null = "Ẩn danh".
  - *API / shared:* `checkSignature` / `signatureLabel` / `SIGNATURE_MAX = 30` (`shared/plaza.ts`); `POST /api/plaza/posts` nhận `{content, signature?}` – tên sai trả `400 VALIDATION` ở `fields.signature`; `PostDto.signature`; sao lưu xuất `signature`, vẫn không xuất `author_user_id` / `bonus_day`.
  - *Web:* khối "Người chúc" ở SCR-016 (mặc định Ẩn danh mỗi lần mở, không nhớ lần trước; nháp chỉ lưu nội dung), xem trước "Sẽ hiện: «Tên»", bộ đếm `n/30`, lỗi hiện ngay khi nhập sai; tên (icon người) ở thẻ đọc, thẻ xem nhanh, Bộ sưu tập, thẻ thành công; Bộ sưu tập tìm cả theo tên; đổi chữ "luôn ẩn danh" → "mặc định ẩn danh".
  - *Lệch / quyết định khi dựng:* (1) chọn "Hiện tên" nhưng để trống → vẫn gửi và hiện "Ẩn danh" (đúng quy tắc 4 của After; dòng xem trước ghi rõ "Chưa nhập tên — lời chúc sẽ hiện là «Ẩn danh»"), không chặn gửi; (2) bộ đếm tên đếm theo giá trị sẽ lưu (đã gộp khoảng trắng); (3) tab → khoảng trắng, xuống dòng ở hai đầu bị bỏ như khoảng trắng; (4) thêm icon "người" vào bộ icon Quảng trường. Quyết định ghi ở D-093.
  - *Kiểm thử:* typecheck sạch · **85/85 test Vitest** (7 file; `plaza` 25 ca, +5) · `npm run build` qua · duyệt tay trên trình duyệt desktop + mobile 375 (mặc định Ẩn danh, chọn Hiện tên, xem trước + gộp khoảng trắng, tên 35 ký tự báo lỗi, gửi tên "Team Dev" → thẻ thành công, thẻ đọc, Bộ sưu tập, tìm "DEV" chỉ ra bài đó, bài cũ "Ẩn danh", mở lại form về mặc định Ẩn danh, không lưu tên trong localStorage). Chưa kiểm tay: thẻ xem nhanh trên mobile; hiệu năng trên máy thật (T-13).
  - *Tài liệu đã sửa:* xem `CHANGELOG.md` mục CHG-024. Prototype `christmas-plaza.html` và `screens-p2/` chưa vẽ lại (ghi lệch trong spec).

## CHG-025 – Dải thông báo người trúng quà trên màn Lịch
- Trạng thái: **Approved** (09/12/2026) – tài liệu đã cập nhật; code xong 10/12/2026 trên `winner_ticker`, đã gộp vào `develop` qua PR #2 – chờ PO xác nhận để chuyển `Implemented` | Ngày đề xuất: 09/12/2026 | Người yêu cầu: user (PO) · phân tích & thiết kế: Claude (Design)
- Loại: BR / UI / API
- Lý do / yêu cầu (ý PO): dải chạy trên màn Lịch, có hình ông già Noel và tuần lộc kéo, thông báo ai đã trúng quà gì. Người xem chưa bốc hoặc bốc trúng "Chúc may mắn" → "A đã trúng XYZ. Còn bạn thì sao, lại chờ may mắn đến à? (mặt cười đểu)" với A là một người trúng bất kỳ; người xem đã trúng quà → "Chúc mừng bạn đã bốc trúng XYZ nhé. Ngày mai lại bốc quà tiếp nè!". Dải ở trên hoặc dưới màn Lịch.
- Before: chỉ Super Admin xem được ai trúng gì (SCR-011, D-022, BR-020); người tham gia chỉ thấy quà của mình.
- After (đề xuất – chờ chốt):
  1. Thành phần mới **GL-05 Dải thông báo trúng quà** trên SCR-004, **cố định ở chân màn hình** (PO chọn 09/12): desktop cao 42, mobile cao 40; khi có thanh tab dưới của Quảng trường (CHG-021) thì dải nằm ngay trên thanh tab; nội dung trang có khoảng đệm dưới bằng chiều cao dải để không bị che. Xe tuần lộc (con đầu mũi đỏ) kéo xe ông già Noel, xe kéo một dải băng giấy chứa câu thông báo, chạy phải → trái (~72 px/giây desktop, ~55 px/giây mobile), đổi người sau mỗi lượt chạy. Rê chuột / focus / nút tạm dừng ở cuối dải (WCAG 2.2.2). Giảm chuyển động: dải đứng yên, câu xuống tối đa 3 dòng (dải cao lên phía trên).
  2. Câu hiển thị theo tình huống của người xem:
     - Chưa bốc hôm nay, hoặc chỉ trúng "Chúc may mắn" / quà dự phòng: "**A** đã trúng **XYZ**. Còn bạn thì sao, lại chờ may mắn đến à? (mặt cười đểu)".
     - Đã trúng quà hôm nay: "Chúc mừng bạn đã bốc trúng **XYZ** nhé. Ngày mai lại bốc quà tiếp nè!" (dải băng vàng; nhiều quà thì lấy quà mới nhất).
     - Đã trúng quà nhưng còn lượt (CHG-022 / lượt thưởng CHG-021): "Chúc mừng bạn đã bốc trúng **XYZ** nhé. Hôm nay còn N lượt – bốc tiếp nè!".
     - Hôm nay chưa ai trúng quà thật (PO bổ sung 09/12): lấy **ngẫu nhiên 1 người đã trúng ở ngày gần nhất trước đó** – "Hôm qua **A** đã trúng **XYZ**. Còn bạn thì sao, lại chờ may mắn đến à?"; nếu ngày đó không phải hôm qua thì ghi "Ngày dd/12, **A** đã trúng…"; mỗi lượt chạy đổi người.
     - Chưa có ai trúng quà thật ở bất kỳ ngày nào: "Quà hôm nay vẫn đang chờ người may mắn đầu tiên. Bạn thử vận may chưa?".
  3. Chọn A: ngẫu nhiên trong người trúng quà thật hôm nay; hôm nay chưa có ai thì trong người trúng ở ngày gần nhất trước đó (loại "Chúc may mắn" và quà dự phòng khi hết kho, trừ chính người xem và tài khoản đã tắt).
  4. Chỉ hiện tên hiển thị + tên quà; không bao giờ hiện mã voucher / thẻ, đáp án, ảnh hay nội dung quà.
  5. Ẩn trước ngày bắt đầu lịch và từ 25/12; ẩn lặng lẽ khi API lỗi. Cấu hình `WINNER_TICKER_ENABLED` (mặc định true).
  6. "Mặt cười đểu" vẽ bằng icon SVG (Design System không dùng emoji); đổi sang emoji nếu PO muốn.
- Câu hỏi PO (mặc định đề xuất trong ngoặc):
  - Q-25.1 Đồng ý công khai "ai trúng quà gì" (một người ngẫu nhiên, chỉ tên + tên quà) cho mọi người – thay đổi D-022 / BR-020 vốn chỉ Super Admin xem? (đồng ý)
  - Q-25.2 Có cho người dùng tắt hiện tên mình trên dải không? (không – môi trường nội bộ)
  - Q-25.3 Quà loại câu đố / thử thách / câu hỏi thật lòng có được nêu tên trên dải? (có, chỉ tên quà)
  - Q-25.4 Vị trí → **đã chốt 09/12: chân màn hình**.
  - Q-25.5 Mặt cười: icon SVG (đề xuất) hay emoji?
- Ảnh hưởng – tài liệu: `R1_REQUIREMENTS.md` (BR-020 + FR / BR / AC mới), `DECISION_LOG.md` (D-022 + quyết định mới), `design/SCREEN_SPECIFICATION.md` (SCR-004, GL-05), `COMPONENT_SPECIFICATION.md` (WinnerTicker), `RESPONSIVE_SPECIFICATION.md`, `DESIGN_SYSTEM.md` (motion ticker), `USER_FLOW.md`.
- Ảnh hưởng – kỹ thuật: API mới `GET /api/ticker` → `{ mode, winner?: { name, giftTitle, day }, myGift?: { title }, drawsLeft }` (server chọn ngẫu nhiên, loại người xem; cache ngắn 30–60 giây); không đổi DB (dùng `daily_opens`, `users`, snapshot quà); cờ `WINNER_TICKER_ENABLED`.
- Impact Analysis & rủi ro: lộ thông tin trúng quà của người khác (riêng tư – người trúng có thể không muốn); có thể gây so sánh; câu đùa "chờ may mắn" có thể bị coi là chọc – giữ giọng vui, nhẹ; thêm chuyển động liên tục trên trang chính (đã có nút dừng và chế độ giảm chuyển động).
- Phương án thay thế: (a) chỉ hiện "Hôm nay đã có N người trúng quà" không nêu tên; (b) dải chỉ nói về quà của chính người xem.
- Thiết kế: prototype "Dải thông báo trúng quà" (desktop + mobile, 7 tình huống) · `design/prototype/winner-ticker/index.html` (mở bằng trình duyệt).
- Xác nhận của user: **Approved 09/12/2026** (chọn trong chat): Q-25.1 **công khai tên + tên quà**; Q-25.2 **không** cho tự tắt tên; Q-25.3 mọi loại quà trừ "Chúc may mắn" / quà dự phòng (kể cả câu đố, thử thách); Q-25.4 **chân màn hình**; Q-25.5 **icon SVG**; bổ sung: hôm nay chưa ai trúng thì lấy ngẫu nhiên người trúng ở ngày gần nhất trước đó.
- Đã cập nhật (09/12): `R1_REQUIREMENTS.md` (BR-020, FR-041, BR-044 → BR-047, AC-034 → AC-037), `DECISION_LOG.md` (D-094, D-095, C-32), `SYSTEM_CHANGE_SPEC.md` (§3.11), `CHANGELOG.md`, `design/SCREEN_SPECIFICATION.md` (GL-05), `design/COMPONENT_SPECIFICATION.md` (§5 WinnerTicker), prototype `design/prototype/winner-ticker/`.
- **Kế hoạch release (PO 09/12/2026):** tách CHG-025 sang branch riêng **`winner_ticker`** (từ `develop`), release **trước** CHG-021 / CHG-022 (`wish_plaza`). Khi release riêng:
  - Mỗi ngày vẫn 1 lượt như hiện tại → không có câu "Hôm nay còn N lượt"; API vẫn trả `drawsLeft` (0 / 1) để CHG-022 dùng tiếp.
  - Mobile chưa có thanh tab dưới → dải nằm sát đáy màn hình; khi CHG-021 vào thì dải nằm ngay trên thanh tab.
  - Chỉ dùng `WINNER_TICKER_ENABLED`; hai biến `DAILY_DRAW_LIMIT`, `SHARE_BONUS_DRAWS_PER_DAY` chưa có tác dụng.
  - Khi làm `wish_plaza` sau khi `winner_ticker` đã gộp vào `develop`: cập nhật dải theo nhiều lượt (D-096, BR-044 câu "còn N lượt") và vị trí trên thanh tab.
- Kế hoạch kiểm thử / hoàn tác: chọn A không trùng người xem, không lấy "Chúc may mắn", không lấy tài khoản đã tắt; đủ 5 tình huống; ẩn trước ngày bắt đầu và từ 25/12; tắt bằng `WINNER_TICKER_ENABLED=false`.

## CHG-026 – Ẩn danh tuyệt đối bài Quảng trường trong database và file backup
- Trạng thái: **Proposed** (chưa có xác nhận thực thi của user) | Ngày đề xuất: 09/12/2026 | Người yêu cầu: user (PO) · phân tích: Claude
- Loại: BR / DB / TECH
- Lý do / yêu cầu (ý PO): "PO muốn ẩn danh tuyệt đối" cho bài chia sẻ ở Quảng trường: không ai – kể cả người đọc trực tiếp database hoặc file backup – truy được ai viết bài nào. Khớp chốt của PO ở CHG-021 (09/12/2026): "ẩn danh cả trong database và file backup".
- Before (bản dựng trên nhánh `wish_plaza` – D-090, rủi ro C-31 ở nhánh đó): `posts.author_user_id` + `bonus_day` được ghi ở bài nhận lượt thưởng (bài hợp lệ đầu tiên của mỗi người mỗi ngày) để chặn trùng bằng unique một phần, `ON DELETE SET NULL`; các bài khác để NULL. API, trang quản trị, log và file sao lưu JSON không chứa người viết (backup chọn từng cột), nhưng người đọc DB trực tiếp (kể cả `data/pglite` nếu commit vào git) truy được tác giả của các bài nhận thưởng.
- After (đề xuất):
  1. `posts` **không có cột người viết** và không có `bonus_day`; `posts.id` là UUID ngẫu nhiên (không đánh số tăng dần).
  2. Bảng riêng `share_bonus_claims` ghi ai đã nhận lượt thưởng ngày nào, unique theo người + ngày; **không** có `post_id`, **không** lưu giờ nhận; hai bảng không có khóa chung. Gửi bài hợp lệ đầu tiên trong ngày: một transaction chèn `share_bonus_claims` (`ON CONFLICT DO NOTHING`) – chèn được thì cộng lượt thưởng (`daily_opens.is_bonus`) – và chèn `posts`.
  3. Route gửi bài không ghi `audit_logs` có `actor_id`; log request không ghi user id / IP; chống spam (nếu cần) chỉ giữ trong bộ nhớ.
  4. Migration: tạo `share_bonus_claims`, chuyển dữ liệu từ `posts.author_user_id` + `bonus_day` (nếu đã có), rồi bỏ hai cột và unique một phần. Backup trước khi chạy.
- Câu hỏi PO (mặc định đề xuất trong ngoặc):
  - Q-26.1 `share_bonus_claims` lưu `(user_id, day)` rõ như chốt ngày 09/12, hay lưu **dấu băm có khóa** `HMAC(khóa trong .env, user_id + day)`? Ngày nào chỉ có một người gửi bài thì với dạng rõ vẫn suy ra được người viết (trong nhóm khoảng 20 người, nhiều ngày sẽ như vậy); dạng băm thì người đọc DB / backup không có `.env` không truy được. (đề xuất: băm – đúng tinh thần "tuyệt đối")
  - Q-26.2 `share_bonus_claims` có vào file backup không? (nếu băm: có, để khôi phục không cho nhận lại lượt; nếu dạng rõ: không đưa vào cùng file với `posts`, chấp nhận khôi phục có thể cho nhận lại lượt của ngày đó)
  - Q-26.3 Giờ gửi `posts.created_at` vẫn hiện trên bài – chấp nhận (không liên quan người viết khi đã băm)? (có)
- Ảnh hưởng – tài liệu: `R1_REQUIREMENTS.md` (BR-034, mục 9), `DECISION_LOG.md` (D-083; ở nhánh `wish_plaza`: D-090, C-31), `SYSTEM_CHANGE_SPEC.md` (§3.9), `design/PLAZA_DESIGN_SPEC.md`, `tech/TECH_PLAN.md`. Phần mô tả mục tiêu đã sửa theo chốt PO 09/12; chưa có code.
- Ảnh hưởng – kỹ thuật (làm trên nhánh `wish_plaza`): `server/db/schema.ts` + migration mới trong `drizzle/`, `server/modules/plaza.ts` (gửi bài, chặn trùng lượt thưởng), `server/lib/backup.ts`, `tests/`.
- Ảnh hưởng – CHG-024 (người chúc chọn hiện tên, nhánh `wish_plaza`): **không trái** – tên hiển thị là chữ tự gõ, công khai, không gắn tài khoản; chỉ cần đảm bảo `signature` không nằm cùng dòng với tài khoản (đúng khi bỏ `author_user_id`).
- Impact Analysis & rủi ro: mất khả năng truy người viết kể cả khi cần xử lý nội dung xấu (đã chấp nhận ở C-28 / D-084); khó gỡ lỗi hơn (không biết ai viết bài); migration đổi cấu trúc bảng có dữ liệu thật; lỗi ở chặn trùng lượt thưởng có thể cho nhận hai lần.
- Phương án thay thế: giữ D-090 như đã dựng và chấp nhận rủi ro C-31 (người đọc DB truy được tác giả của các bài nhận thưởng).
- Xác nhận của user: (chưa có) – hướng "ẩn danh tuyệt đối" do PO nêu; **chưa duyệt thực thi**.
- Kế hoạch kiểm thử / hoàn tác: gửi 2 bài cùng ngày → chỉ 1 lượt thưởng; 2 tab gửi đồng thời; kiểm tra `posts` và file backup không có cột / giá trị nào truy ra người viết; không có `audit_logs` của route gửi bài; hoàn tác = `git revert` + migration ngược (dữ liệu người viết đã bỏ thì không khôi phục được).

## CHG-027 – Giỏ quà: màn danh sách tất cả quà đã nhận
- Trạng thái: **Approved** (09/12/2026) – tài liệu đã cập nhật; code xong 10/12/2026 trên `winner_ticker`, đã gộp vào `develop` qua PR #2 – chờ PO xác nhận để chuyển `Implemented` | Ngày đề xuất: 09/12/2026 | Người yêu cầu: user (PO) · phân tích & thiết kế: Claude (Design)
- Loại: UI / API (không đổi DB)
- Lý do / yêu cầu (ý PO): thêm chức năng "Giỏ quà" – một màn hiển thị danh sách tất cả quà tặng đã nhận; làm trên nhánh `winner_ticker` (release cùng CHG-025).
- Before: chỉ xem lại từng quà bằng cách bấm từng ô đã mở trên Lịch (SCR-006); không có danh sách tổng.
- After:
  1. Màn mới **SCR-018 Giỏ quà** (route `/gifts`): header như Lịch + "Về Lịch"; minh họa giỏ mây đầy quà; tiêu đề "Giỏ quà của bạn"; số liệu "n món quà · n chờ nhận tận tay · n lời chúc may mắn".
  2. Hai tab: **"Quà (n)"** và **"Lời chúc may mắn (n)"** – "Chúc may mắn" và quà dự phòng khi hết kho (BR-016) nằm ở **tab riêng**, không tính vào "món quà".
  3. Lọc theo nhóm (chỉ ở tab "Quà"): Tất cả · Voucher & thẻ (voucher, thẻ điện thoại) · Quà tặng · Giải trí (chuyện hài, ảnh vui, link, bài hát) · Câu đố & thử thách (câu đố, thử thách, câu hỏi thật lòng) · Thẻ ước ("Làm theo ý mình").
  4. Mỗi quà là một thẻ giấy kiểu gift tag, mới nhất trước: icon loại · tên loại · tiêu đề (đỏ) · 2 dòng mô tả · tem ngày "dd/12 + thứ" · **mã voucher / thẻ hiện ngay trên thẻ** (ô mã viền vàng nét đứt, chữ đơn cách) + nút "Sao chép" · chip trạng thái: "Chờ nhận tận tay" / "Đã trao" (theo "Đã trao" của Super Admin – FR-029) · "Đã trả lời" / "Chưa trả lời" · "Có trình phát" (bài hát) · "Hiếm · tối đa 1 thẻ" (thẻ ước, viền chỉ khâu vàng) · "Xem quà".
  5. Bấm thẻ → thẻ quà như SCR-006 (GiftCard, nội dung lưu lúc trúng; mã hiện đầy đủ + "Sao chép"). Bấm "Sao chép" trên thẻ danh sách không mở thẻ.
  6. Lối vào: nút giỏ quà trên header (cạnh nút nhạc) có huy hiệu = số món quà (ẩn khi 0); mục "Giỏ quà" trong menu tài khoản.
  7. Trạng thái: giỏ trống ("Giỏ quà đang trống – Mở quà hôm nay để món đầu tiên rơi vào giỏ nhé!" + "Mở quà hôm nay"), lọc không có kết quả, đang tải (skeleton), lỗi tải ("Không tải được giỏ quà." + "Thử lại").
  8. Desktop: lưới thẻ 3 cột; mobile: 1 cột, minh họa giỏ trên tiêu đề, số liệu 3 ô ngang.
  9. Khi CHG-022 vào (nhiều lượt / ngày): mỗi lượt một thẻ, thêm chip "Lượt 2" / "Lượt thưởng".
  10. Chỉ chủ tài khoản thấy giỏ quà của mình.
- Câu hỏi PO – **đã trả lời 09/12/2026** (chọn trong chat):
  - Q-27.1 "Chúc may mắn" → **tab riêng** "Lời chúc may mắn".
  - Q-27.2 Lối vào → **nút trên header + mục trong menu tài khoản**.
  - Q-27.3 Mã voucher → **hiện luôn trong danh sách** (khác phương án đề xuất "chỉ hiện khi mở thẻ") – rủi ro C-33.
  - Q-27.4 Release → **cùng dải thông báo (CHG-025) trên `winner_ticker`**.
- Số hiệu: FR-042 · BR-048 → BR-050 · AC-038 → AC-041 · D-097, D-098 · C-33 · SCR-018. (Nhánh `wish_plaza` giữ D-089 → D-093, C-31 – không trùng.)
- Ảnh hưởng – tài liệu: `R1_REQUIREMENTS.md` (mục 4.5, 5.6, AC), `DECISION_LOG.md`, `SYSTEM_CHANGE_SPEC.md` §3.12, `design/SCREEN_SPECIFICATION.md` (SCR-018, SCR-004 header, menu tài khoản), `design/SITEMAP.md` (route `/gifts`), `design/COMPONENT_SPECIFICATION.md` §6 (GiftTagCard, BasketHero, CodeChip), `CHANGELOG.md`.
- Ảnh hưởng – kỹ thuật: API mới `GET /api/me/gifts` → danh sách kết quả mở quà của **chính người đang đăng nhập** (không nhận tham số người dùng): `day`, `drawNo`/`isBonus` (khi có CHG-022), `type`, `title`, mô tả ngắn, `code` (nếu có), `handedOver` (quà trao tận tay), `answered` (câu đố / thử thách / câu hỏi thật lòng), `isLuck` (Chúc may mắn / quà dự phòng), `openedAt`; trả header `Cache-Control: no-store`. Mở thẻ dùng API xem lại sẵn có. **Không đổi DB.** Web: route `/gifts`, nút header + huy hiệu, mục menu.
- Impact Analysis & rủi ro: thấp về kỹ thuật. Rủi ro chính: mã hiện ngay trong danh sách → dễ lộ khi chia sẻ / chiếu màn hình hoặc người bên cạnh nhìn thấy (C-33 – PO chấp nhận). Phải test kỹ API chỉ trả quà của chính người gọi.
- Phương án thay thế: chỉ thêm liên kết "Xem tất cả quà" trên Lịch mở danh sách đơn giản (không minh họa, không lọc).
- Thiết kế: prototype "Giỏ quà – Prototype" (desktop + mobile, có quà / giỏ trống, mở thẻ, sao chép mã) · `design/prototype/gift-basket/index.html`.
- Xác nhận của user: **Approved 09/12/2026** – PO chọn phương án cho Q-27.1 → Q-27.4 trong chat (như cách duyệt CHG-025).
- Kế hoạch kiểm thử / hoàn tác: chỉ thấy quà của mình (gọi kèm id người khác vẫn chỉ trả quà của mình; chưa đăng nhập → 401); mã đúng với quà đã trúng; "Sao chép" chép đúng mã, không mở thẻ; chip trạng thái đúng theo loại / trao / trả lời; tab "Lời chúc may mắn" không tính vào số món quà; giỏ trống; huy hiệu header. Hoàn tác = gỡ route, nút header và mục menu (không có dữ liệu cần dọn).

## CHG-028 – Popup thông báo hằng ngày trên màn Lịch
- Trạng thái: **Approved** (09/12/2026) – tài liệu đã cập nhật; code xong 10/12/2026 trên `winner_ticker`, đã gộp vào `develop` qua PR #2 – chờ PO xác nhận để chuyển `Implemented` | Ngày đề xuất: 09/12/2026 | Người yêu cầu: user (PO) · phân tích & thiết kế: Claude (Design)
- Loại: UI / TECH / API (không đổi DB)
- Lý do / yêu cầu (ý PO): popup hiển thị ở màn hình chính, chuyên để thông báo hằng ngày – thường là thông báo chức năng mới; bật / tắt được bằng config; design có thể đổi theo từng thông báo.
- Before: chỉ có POP-001 (thể lệ đổi quà, nội dung cố định); không có kênh báo tin mới trong web.
- After:
  1. **POP-002 Popup thông báo** hiện trên SCR-004 (màn Lịch) sau khi đăng nhập và lịch tải xong (chờ 600 ms).
  2. **Mỗi thông báo là một file code** trong web (`web/src/announcements/<id>.tsx`), khai báo: `id`, `from` → `to` (ngày VN theo giờ máy chủ), `theme`, `badge`, 1–3 trang (minh họa, nhãn nhỏ, tiêu đề, đoạn văn, gạch đầu dòng, nút chính + đích chuyển trang), tùy chọn chỉ 1 nút.
  3. **Khung chung + biến thể:** màu `night` (navy + sao) / `festive` (đỏ sọc vàng) / `snow` (xanh băng); minh họa có sẵn (giỏ quà, xe tuần lộc, hộp quà, tờ lịch 25) hoặc ảnh riêng; nhãn "Mới" / "Tin vui" / "Nhắc nhẹ"; cố định: dây đèn trên hero, mép giấy lượn sóng, nút X (PO bỏ dòng "Thông báo này chỉ hiện một lần.")
  4. **Mỗi thông báo hiện 1 lần với mỗi tài khoản** (trên trình duyệt đó); đóng bằng X / "Đóng" / Esc / nút chính → ghi "đã xem", không hiện lại; **không có mục xem lại**. Bấm ra ngoài không đóng.
  5. Mỗi lượt vào chỉ hiện 1 thông báo (cái có `from` mới nhất chưa xem); không hiện khi đang có POP-001 / mở quà / thẻ quà / deep link `/?day=` / hộp thoại 25/12, và không hiện trong lượt vào web đã hiện POP-001.
  6. Bật / tắt toàn bộ bằng `ANNOUNCEMENT_POPUP_ENABLED` (mặc định `true`) trong `.env`.
  7. Desktop: hộp thoại 520 px giữa màn; mobile: bottom sheet, nút xếp dọc. Trong lúc mở, dải thông báo trúng quà (GL-05) tạm dừng.
- Câu hỏi PO – **đã trả lời 09/12/2026** (chọn trong chat):
  - Q-28.1 Nguồn nội dung → **mỗi thông báo là 1 đoạn code** (không có màn quản trị, không lưu DB).
  - Q-28.2 Design → **khung chung + biến thể**.
  - Q-28.3 Tần suất → **1 lần / thông báo, đóng rồi là thôi, không cần mục "Tin mới" để xem lại**.
  - Q-28.4 Release → **cùng `winner_ticker`**; thông báo đầu tiên giới thiệu Giỏ quà + dải thông báo trúng quà.
- Số hiệu: FR-043 · BR-051 → BR-053 · AC-042 → AC-045 · D-099, D-100 · C-34 · POP-002.
- Ảnh hưởng – tài liệu: `R1_REQUIREMENTS.md` (mục 4.6, 5.7, AC), `DECISION_LOG.md`, `SYSTEM_CHANGE_SPEC.md` §3.13 + §6, `design/SCREEN_SPECIFICATION.md` (POP-002), `design/SITEMAP.md`, `design/COMPONENT_SPECIFICATION.md` §7, `tech/BUILD_GUIDE.md` §4, `.env.example`, `CHANGELOG.md`.
- Ảnh hưởng – kỹ thuật: web – thư mục `web/src/announcements/` (registry + mỗi thông báo 1 file), component `AnnouncementModal` + hàm `defineAnnouncement`; "đã xem" lưu `localStorage` khóa `cw-announce-seen:<userId>` (danh sách id). Server – biến `ANNOUNCEMENT_POPUP_ENABLED` (zod, mặc định true); `GET /api/auth/me` thêm `announcementPopupEnabled`; ngày hiện tại lấy từ ngày máy chủ mà API lịch đã trả (dùng được `FAKE_NOW`). **Không đổi DB.** Đổi / thêm thông báo = sửa code + build + khởi động lại web.
- Impact Analysis & rủi ro: thấp. "Đã xem" lưu ở trình duyệt → đổi máy / trình duyệt / xóa dữ liệu duyệt web thì thấy lại 1 lần (C-34). Thêm thông báo phải qua dev + deploy.
- Phương án thay thế: lưu "đã xem" ở server (bảng mới, đổi DB) để mọi thiết bị đồng bộ; hoặc Super Admin soạn thông báo trên web (màn quản trị + DB).
- Thiết kế: prototype "Popup thông báo – Prototype" (desktop + mobile, 3 biến thể, 2 trang, giảm chuyển động) · `design/prototype/announcement/index.html`.
- Xác nhận của user: **Approved 09/12/2026** – PO chọn phương án cho Q-28.1 → Q-28.4 trong chat.
- Kế hoạch kiểm thử / hoàn tác: AC-042 → AC-045; hiện đúng khoảng `from` → `to` theo giờ máy chủ; tắt bằng biến môi trường; không chồng với POP-001 / thẻ quà. Hoàn tác = `ANNOUNCEMENT_POPUP_ENABLED=false` hoặc gỡ component.

## CHG-031 – Quảng trường: chặn lời chúc "nhập cho có"
- Trạng thái: **Approved** (11/12/2026) – code xong 11/12/2026 trên `wish_plaza` (typecheck sạch, 130/130 Vitest, build qua; chưa duyệt tay trên trình duyệt) – chờ PO xác nhận để chuyển `Implemented` | Ngày đề xuất: 11/12/2026 | Người yêu cầu: user (PO) · phân tích: Claude
- Loại: BR / UI (không đổi DB, không đổi hình dạng API)
- Lý do / yêu cầu (ý PO): không cho người dùng gửi lời chúc gõ bừa kiểu "test", "zakakdfs". Chọn phương án **lọc tự động khi gửi**; **không** kiểm tra có phải tiếng Việt hay không; **không** làm chặn bài trùng, không đổi cách cộng lượt thưởng, không làm báo cáo / ẩn bài. Thông báo lỗi do PO chốt: "🚨 Phát hiện nội dung có dấu hiệu nhập cho có. Yêu cầu thêm chút tâm huyết!"
- Before: `checkPostContent` (`shared/plaza.ts`) chỉ kiểm tra độ dài 5–300 ký tự (BR-033) → "test test", "zakakdfs", "aaaaaaa", "12345" đều treo được lên cây (và vẫn được +1 lượt nếu là bài đầu tiên trong ngày).
- After (đề xuất):
  1. Sau khi qua kiểm tra độ dài như cũ, nội dung được tách thành **từ** (chuỗi chữ / số liền nhau; chữ thường, bỏ dấu chỉ để so khớp). Một từ là **"nhập cho có"** nếu thuộc một trong các dấu hiệu:
     - (a) nằm trong **danh sách từ rác** cố định: `test`, `tests`, `testing`, `asd`, `asdf`, `qwe`, `qwer`, `qwert`, `qwerty`, `zxc`, `zxcv`, `abc`, `abcd`, `xyz`, `abcxyz`, `123`, `1234`, `12345`, `123456`, `aaa`, `xxx`;
     - (b) có **một ký tự lặp từ 4 lần liền** trở lên (`aaaa`, `hhhhh`, `1111`);
     - (c) **cả từ là dãy liền nhau từ 4 ký tự** (xuôi hoặc ngược) trên một hàng bàn phím (`qwertyuiop`, `asdfghjkl`, `zxcvbnm`, `1234567890`) hoặc theo bảng chữ cái (`abcde`, `hjkl`, `lkjh`, `56789`);
     - (d) có **từ 4 phụ âm liền nhau** trở lên (sau khi bỏ dấu; `y` tính là nguyên âm) – bắt kiểu gõ bừa như `zakakdfs` (`kdfs`), `sdfgh`, `hjkl`. Đây là mẫu ký tự chung, **không** phải kiểm tra tiếng Việt.
  2. **Chặn gửi** khi số từ "nhập cho có" **≥ một nửa** tổng số từ. Nội dung không có từ nào (chỉ emoji / ký hiệu, vd "🎄❤️🎄") vẫn được gửi (Q-31.2). Một từ lẻ trong câu dài (vd "Chúc team pass test cuối năm") vẫn được gửi.
  3. Thông báo lỗi (web hiện ngay dưới ô nhập khi bấm gửi; server trả `400 VALIDATION`, `fields.content`): **"🚨 Phát hiện nội dung có dấu hiệu nhập cho có. Yêu cầu thêm chút tâm huyết!"** – các lỗi độ dài giữ nguyên thông báo cũ.
  4. Chỉ áp dụng cho **nội dung lời chúc**; ô tên người chúc (CHG-024) giữ quy tắc cũ. Bài đã đăng không bị ảnh hưởng. Danh sách và ngưỡng nằm trong code (`shared/plaza.ts`), đổi = sửa code + deploy.
  - *Không có `tet` trong danh sách – "Tết" bỏ dấu cũng thành `tet` (Q-31.3).*
- Ví dụ: bị chặn – `test`, `test test test`, `zakakdfs`, `asdfgh`, `aaaaaaa`, `12345`, `abc xyz`, `hjkl ok`. Được gửi – `Chúc mọi người Giáng sinh vui vẻ`, `Merry Christmas`, `Chúc team pass test cuối năm`, `Năm 2026 thật nhiều sức khỏe`, `hihi chúc vui nha`, `Tết vui vẻ`, `🎄❤️🎄🎁⭐`.
- Câu hỏi PO – **đã trả lời 11/12/2026** (→ câu trả lời):
  - Q-31.1 Áp dụng thêm cho ô tên người chúc? → **Không** – tên tự do theo CHG-024
  - Q-31.2 Bài chỉ có emoji / ký hiệu, không có chữ (vd "🎄❤️🎄") có chặn không? → **Không** – vẫn gửi được
  - Q-31.3 Bỏ `tet` khỏi danh sách từ rác để không chặn nhầm "Tết"? → **Có**
  - Q-31.4 Thông báo lỗi có emoji 🚨 – ngoại lệ so với quy ước không dùng emoji trong giao diện? (Có – PO chỉ định nguyên văn) → **Chấp nhận**
- Ảnh hưởng – tài liệu: `R1_REQUIREMENTS.md` (BR-033 thêm quy tắc chống nhập cho có; thêm AC mới), `DECISION_LOG.md` (quyết định mới: lọc theo mẫu ký tự, không kiểm tra ngôn ngữ, không chặn trùng; rủi ro chặn nhầm / lọt lưới), `design/SCREEN_SPECIFICATION.md` + `design/PLAZA_DESIGN_SPEC.md` (SCR-016 – trạng thái lỗi mới), `SYSTEM_CHANGE_SPEC.md` §3.9, `tech/TECH_PLAN.md` (§5.8 dòng kiểm tra nội dung), `CHANGELOG.md`.
- Ảnh hưởng – chức năng / màn hình: SCR-016 (form viết lời chúc – thêm một lỗi khi gửi). Không đổi màn khác.
- Ảnh hưởng – kỹ thuật: `shared/plaza.ts` (`checkPostContent` + hàm phát hiện, danh sách từ, hằng thông báo) – dùng chung cho web (`web/src/plaza/parts.tsx`) và server (`server/modules/plaza.ts`) nên không phải sửa 2 nơi; `tests/plaza.test.ts` (ca chặn / cho qua như phần Ví dụ). Không migration, không đổi DTO / route. Khối lượng ≈ 0,5 ngày.
- Impact Analysis & rủi ro:
  - **Chặn nhầm:** câu ngắn có nhiều từ viết tắt / tiếng lóng (vd "kkkk vui ghê" = 1/3 từ rác → vẫn qua; "kkkk hihi" = 1/2 → bị chặn). Giảm bằng ngưỡng "≥ một nửa" và thông báo mời viết thêm.
  - **Lọt lưới:** câu đúng chính tả nhưng vô nghĩa ("con mèo cái bàn") vẫn qua – không có bộ lọc nào chặn hết khi không kiểm duyệt (D-084).
  - Không đổi lượt thưởng, kho quà, ẩn danh (BR-034 / D-090), giới hạn độ dài.
- Phương án: **A (đề xuất, theo PO)** – như After. Thay thế (PO đã loại 11/12/2026): kiểm tra âm tiết tiếng Việt, chặn bài trùng, chỉ cộng lượt thưởng khi bài đạt, báo cáo / ẩn bài.
- Xác nhận của user: **Approved 11/12/2026** – PO chọn hướng xử lý + câu thông báo, trả lời Q-31.1 → Q-31.4 trong chat ("1. không. 2. không. 3. có. 4. chấp nhận").
- Kế hoạch kiểm thử / hoàn tác: unit test các ví dụ chặn / cho qua; test API `POST /api/plaza/posts` trả 400 + đúng câu thông báo, bài hợp lệ vẫn tạo và vẫn +1 lượt; duyệt tay SCR-016 desktop + mobile 375 (lỗi hiện dưới ô nhập, nội dung nháp không mất). Hoàn tác = bỏ bước phát hiện trong `checkPostContent`.

## CHG-029 – Đổi tên, lời mời Premium tặng thẻ ước, lượt thưởng lời chúc ×2 ngày 14/12 và popup chức năng mới 12/12
- Trạng thái: **Approved** (11/12/2026 – user gửi gói yêu cầu `christmas-world-chg029-chg030.zip` và yêu cầu code ngay; câu hỏi còn mở làm theo phương án đề xuất của handoff mục 6.2) – code xong 11/12/2026 trên branch `chg029-030` (typecheck sạch, 143/143 Vitest (11 file), build qua; chưa duyệt tay trên trình duyệt) – chờ PO xác nhận để chuyển `Implemented` | Ngày đề xuất: 11/12/2026 | Người yêu cầu: user (PO) · thiết kế: Claude (UI/UX)
- Loại: BR / UI / API / DB (1 migration: `gifts.giver_user_id` + unique index một phần)
- Before: tên đăng nhập = tên hiển thị, không đổi được (D-076); lượt thưởng chia sẻ +1 / ngày, chữ "lời chúc đầu tiên"; POP-002 có tin 10/12 (hạn 13/12).
- After: (1) SCR-007 khối Tên của bạn – đổi tên (một tên cho đăng nhập và hiển thị; lần sau đăng nhập bằng tên mới), không trùng người khác; (2) POP-003 (2 trang): "Viết lời chúc, thêm lượt mở quà" + "Đổi tên – đặc quyền Premium"; Premium = tặng 1 thẻ "Làm theo ý mình" vào kho quà (bấm là lưu, không rút lại; Không đồng ý vẫn đổi tên; đổi ý một chiều qua DLG-011); thẻ ghi tên hiện tại của người tặng, Giỏ quà ghi danh tính thật được công bố ngày 25/12 (BTC công bố, không trong app); (3) ai viết lời chúc cũng được thưởng (1 lần / người / ngày), 14/12 thưởng +2, banner riêng ngày 14/12; (4) tin 10/12 rút hạn còn 11/12 – không nhắc lại.
- Thiết kế: `docs/design/prototype/rename-premium/` · `docs/design/ui-reference/screens-rename-premium/` · `docs/design/_handoff/rename-premium.md`.
- Câu hỏi PO: đã chốt ở handoff 6.1 (gồm Q-29.1, 29.2, 29.4, 29.6, 29.10 → 29.14, 29.18); còn theo đề xuất Q-29.3, 29.5, 29.7 → 29.9, 29.15 → 29.17 (handoff 6.2).
- Impact & rủi ro: handoff mục 7, 8. Hoàn tác: gỡ thông báo hoặc `ANNOUNCEMENT_POPUP_ENABLED=false`; ẩn khối Tên của bạn (tên đã đổi giữ nguyên); `SHARE_BONUS_DOUBLE_DAYS=` (rỗng); ẩn thẻ ước của thành viên (`status = hidden`); cột `giver_user_id` để nguyên.
- Số hiệu chính thức: FR-044, FR-045, FR-048, FR-049 · BR-054 → BR-058, BR-065 → BR-069 · AC-047 → AC-054, AC-064 → AC-069 (handoff đề xuất AC-046 → AC-053 / AC-063 → AC-068; AC-046 đã dùng cho CHG-031 nên dời +1) · D-102 → D-105 · C-36.
- Triển khai: migration `drizzle/0005_chg029_member_wish.sql` (`gifts.giver_user_id` + unique index một phần); API `PATCH /api/profile/name`, `PUT /api/profile/premium`, `/api/auth/me` thêm `premiumChoice`; `SHARE_BONUS_DOUBLE_DAYS` (mặc định `14`); web: POP-003 (`web/src/announcements/2026-12-12-loi-chuc-doi-ten.tsx`), khối Tên của bạn (`components/name-card.tsx`), PremiumOffer / DLG-011 (`components/premium.tsx`), GiverBox trên thẻ quà, nhãn thẻ ước của thành viên ở Kho quà / Ai trúng quà gì; test `tests/chg029-030.test.ts`.

## CHG-030 – Chuỗi chăm chỉ 14 → 24/12 và mở bù quà cuối tuần ngày 25/12
- Trạng thái: **Approved** (11/12/2026 – user gửi gói yêu cầu `christmas-world-chg029-chg030.zip` và yêu cầu code ngay; câu hỏi còn mở làm theo phương án đề xuất của handoff mục 6.2) – code xong 11/12/2026 trên branch `chg029-030` (typecheck sạch, 143/143 Vitest (11 file), build qua; chưa duyệt tay trên trình duyệt) – chờ PO xác nhận để chuyển `Implemented` | Ngày đề xuất: 11/12/2026 | Người yêu cầu: user (PO) · thiết kế: Claude (UI/UX)
- Loại: BR / UI / API (đề xuất không đổi schema DB)
- Before: bỏ lỡ là mất, không mở bù (D-033, D-045, D-053, D-088; BR-012, BR-042). Dải tuần lộc chỉ có câu trúng quà.
- After: (1) GL-05 chạy câu nhắc chuyên cần cùng lượt, sau câu trúng quà, cách một khoảng 200 / 140 px (chữ PO, 🎁 → icon SVG); (2) chuỗi chăm chỉ = bốc ≥ 1 lượt mỗi ngày làm việc 14 → 24/12, hiện ở thẻ / chip trên Lịch + DLG-012; (3) đủ chuỗi → 25/12 11:11 → 23:59 mở bù mỗi T7 / CN đã lỡ (từ ngày bắt đầu lịch đến 20/12), 1 lượt / ngày, cùng kho quà, ngay trên ô lịch; thẻ quà có nhãn "Mở bù".
- Thiết kế: `docs/design/prototype/weekend-makeup/` · `docs/design/ui-reference/screens-weekend-makeup/` · `docs/design/_handoff/weekend-makeup.md`.
- Câu hỏi PO: đã trả lời Q-30.1 → 30.7, 30.9, 30.13 (chat 11/12/2026); còn theo đề xuất Q-30.8, 30.10, 30.11, 30.12 (handoff mục 6.2).
- Impact & rủi ro: handoff mục 7, 8. Hoàn tác: `WEEKEND_MAKEUP_ENABLED=false`; lượt đã mở bù giữ nguyên trong `daily_opens`.
- Số hiệu chính thức: FR-046, FR-047 · BR-059 → BR-064 · AC-055 → AC-063 (handoff đề xuất AC-054 → AC-062, dời +1) · D-106 → D-108 · C-37.
- Triển khai: không migration (mở bù = dòng `daily_opens` bình thường, nhận diện bằng `opened_at` ≥ ngày + 2 ngày); `shared/streak.ts`; `GET /api/calendar` thêm `streak`, `makeup`, tile `makeup`; `POST /api/calendar/makeup` (mới); `GET /api/ticker` thêm `reminder`; `isMakeup` ở thẻ quà / Giỏ quà / Ai trúng quà gì; `WEEKEND_MAKEUP_ENABLED` (mặc định `true`); web: câu nhắc trên dải GL-05, StreakCard / StreakChip / DLG-012 (`components/streak.tsx`), ô Mở bù, banner + nút mở bù, toast theo ngữ cảnh.

## CHG-032 – Dải thông báo: gộp mọi câu vào một dải, lặp liên tục, tuần lộc luôn kéo chạy
- Trạng thái: **Rejected** (14/12/2026 – user quyết định không sửa dải thông báo; không code, dải giữ nguyên) | Ngày đề xuất: 14/12/2026 | Người yêu cầu: user (PO)
- Loại: UI/UX (không đổi BR về nội dung, API, DB)
- Yêu cầu (nguyên ý): các thông báo nằm trên **cùng một dải**, không tách ra; giữa hai câu cách một khoảng đủ rộng; lặp lại (câu 1 … câu 2 … câu 1 …); tuần lộc kéo dải chạy như trước.
- Before:
  - Có chuyển động: một "đoàn" = xe tuần lộc → băng tin trúng quà → khoảng trống 200 / 140 px → băng câu chuyên cần (băng riêng, màu xanh băng). Đoàn chạy hết mới gọi lại API và chạy đoàn mới.
  - Giảm chuyển động (Windows tắt hiệu ứng): dải đứng yên, **2 hàng** xếp chồng (tin trúng quà · câu chuyên cần bản ngắn), tuần lộc không chạy. Máy đang dùng để xem có tắt hiệu ứng (kiểm tra 14/12) nên hiện bản này.
- After (đề xuất):
  1. **Một dải băng liền** chứa tất cả câu đang có, cách nhau 200 px (desktop) / 140 px (mobile); xe tuần lộc kéo ở đầu dải. Một nền chung (kem; chúc mừng thì cả dải vàng), câu chuyên cần giữ màu nhấn ở chữ.
  2. **Lặp liên tục:** các vòng (xe + dải) nối đuôi nhau cách đúng một khoảng trên, chân màn không lúc nào trống. Hết một vòng thì lấy người trúng mới cho vòng sau (giữ BR-045 "đổi người sau mỗi lượt chạy"). Chỉ có một câu (đứt chuỗi) thì lặp một câu đó.
  3. **Chạy cả khi máy tắt hiệu ứng chuyển động**; giữ nút tạm dừng, dừng khi rê chuột / focus và khi popup đang mở. Bỏ chế độ tĩnh 2 hàng.
  4. Câu chuyên cần dùng **bản ngắn** đúng ví dụ user đưa (bản dài của PO ở CHG-030 không còn hiện trên dải).
- Ảnh hưởng: `web/src/components/ticker.tsx`, `web/src/styles/app.css` (`.tk-*`); tài liệu FR-041 / BR-060 (`R1_REQUIREMENTS.md`), `SCREEN_SPECIFICATION.md` GL-05 (cả bổ sung CHG-030), `COMPONENT_SPECIFICATION.md` (WinnerTicker), `DECISION_LOG.md` (điều chỉnh D-107 + quyết định mới). Prototype `winner-ticker` / `weekend-makeup` không cập nhật.
- Impact & rủi ro:
  - Bỏ qua thiết lập "giảm chuyển động" cho riêng dải này: người nhạy cảm với chuyển động vẫn thấy chữ chạy, chỉ dừng được bằng nút / rê chuột (vẫn đạt WCAG 2.2.2 nhờ nút dừng).
  - Chữ chạy liên tục dễ gây chú ý hơn trên màn Lịch; câu dài trên mobile đọc chậm (55 px/giây).
- Phương án thay thế: giữ bản tĩnh cho máy tắt hiệu ứng, chỉ gộp 2 hàng thành một đoạn (máy hiện tại vẫn không thấy tuần lộc chạy).
- Xác nhận của user: **không làm** (14/12/2026, chat: "không cần sửa dải thông báo").
- Kế hoạch kiểm thử / hoàn tác: duyệt trên trình duyệt desktop 1440 + mobile 390, có và không bật giảm chuyển động (chạy, lặp, tạm dừng, popup mở); typecheck + Vitest. Hoàn tác = revert commit; tắt hẳn dải bằng `WINNER_TICKER_ENABLED=false`.

## CHG-033 – Quảng trường: đổi chữ "điều ước" thành "lời chúc"
- Trạng thái: **Implemented** (14/12/2026 – user yêu cầu trực tiếp trong chat, chỉ định từng câu; duyệt và cho đẩy code cùng ngày) | Người yêu cầu: user (PO)
- Loại: UI/UX (chữ hiển thị; kèm 1 thông điệp lỗi của API). Không đổi BR, DB, mã lỗi.
- Before: chữ trên Quảng trường dùng cả "điều ước" lẫn "lời chúc".
- After: mọi chữ "điều ước" trên Quảng trường (kể cả tab mobile "Điều ước" → "Lời chúc", bộ sưu tập, chế độ ngắm cây, thẻ trống, thông báo từ 25/12) đổi thành "lời chúc". Riêng "Đang treo điều ước lên cây…" → "Đang treo lên cây…".
- Giữ nguyên theo yêu cầu (3 câu mời viết): "Gửi lời chúc, điều ước hay tâm sự — …" (prompt Hòm thư) · "Một lời chúc, một điều ước, một tâm sự nhỏ — …" (câu dẫn lá thư) · "Viết một lời chúc, một điều ước, một tâm sự nhỏ…" (gợi ý trong ô nhập).
- Ngoài phạm vi: câu trên thẻ ước của thành viên ("…giúp một điều ước nhỏ thành hiện thực", `shared/names.ts`), "điều ước" của R2 (ghép quà), chú thích trong code.
- Ảnh hưởng: `web/src/plaza/parts.tsx`, `web/src/pages/PlazaPage.tsx`, `web/src/components/shell.tsx`, `server/modules/plaza.ts`, `tests/plaza.test.ts`; tài liệu `SCREEN_SPECIFICATION.md` (SCR-015 → 017, DLG-010), `PLAZA_DESIGN_SPEC.md`, `SITEMAP.md`, `USER_FLOW.md`, `COMPONENT_SPECIFICATION.md`, `R1_REQUIREMENTS.md` (FR-038), `DECISION_LOG.md` (D-109).
- Impact & rủi ro: chỉ đổi chữ; các chuỗi mới ngắn hơn hoặc bằng nên không ảnh hưởng bố cục. Hoàn tác = revert.

## CHG-035 – Màn hình Chi phí phía admin
- Trạng thái: **Approved** (20/12/2026 – user yêu cầu trực tiếp trong chat, giao Claude tự quyết định thiết kế và nội dung) – code xong 20/12/2026 trên `expense_management` (tách từ `wish_plaza` `1a46c44`; typecheck sạch, 158/158 Vitest, `npm run build` qua, đã duyệt tay trên trình duyệt desktop / tablet / mobile) – chờ PO xác nhận để chuyển `Implemented` | Ngày đề xuất: 20/12/2026 | Người yêu cầu: user (PO) · phân tích: Claude
- Loại: UI / DB / API
- Lý do / yêu cầu (ý PO): thêm 1 màn hình phía admin để ghi lại và hiển thị chi phí. Gồm **Tên sản phẩm (bắt buộc)**, **Số lượng (không bắt buộc)**, **Số tiền (bắt buộc)**. Thiết kế do Claude tự quyết định.
- Before: không có nơi nào trong hệ thống ghi chi phí ban tổ chức; menu quản trị chỉ có Kho quà, Câu trả lời và 3 mục chỉ Super Admin.
- After:
  1. Mục menu quản trị mới **"Chi phí"** (icon ví) – hiện cho cả Admin và Super Admin, đường dẫn `/admin/expenses`.
  2. Màn hình gồm: 2 ô tổng hợp (**Tổng chi phí**, **Số khoản chi**) · khung **"Ghi khoản chi mới"** (3 ô nhập + nút Thêm; Enter để gửi; thêm xong trả con trỏ về ô tên để nhập tiếp) · danh sách (bảng từ 768 px có dòng **Tổng cộng**, thẻ dưới 768 px) · **Sửa** (hộp thoại) và **Xóa** (có xác nhận).
  3. Quy tắc dữ liệu: tên sản phẩm 1–120 ký tự (cắt khoảng trắng hai đầu); số lượng bỏ trống được, nếu nhập thì số nguyên 1–100.000; số tiền số nguyên VNĐ 1 → 1.000.000.000. Ô số tiền tự chèn dấu chấm ngăn cách hàng nghìn khi gõ; hiển thị "1.234.567 ₫". Lỗi hiện ngay dưới từng ô và tự mất khi người dùng gõ lại ô đó.
  4. **Số tiền = tổng tiền của khoản chi** (không phải đơn giá); số lượng chỉ để tham khảo, không nhân vào tổng.
  5. Mỗi khoản lưu người ghi và thời điểm ghi (hiển thị theo giờ Việt Nam); danh sách mới ghi nhất lên đầu. Thêm / sửa / xóa đều ghi nhật ký quản trị (`expense.create` / `expense.update` / `expense.delete`). File sao lưu JSON hằng ngày có thêm bảng `expenses`.
- Ngoài phạm vi (cố ý chưa làm): phân loại / ngày chi tự chọn, tìm kiếm – lọc – phân trang, xuất Excel, đính kèm hóa đơn, ngân sách, quyền riêng cho Super Admin.
- Ảnh hưởng – tài liệu: `CHANGE_REQUESTS.md`, `CHANGELOG.md`. Chưa cập nhật `SCREEN_SPECIFICATION.md`, `SITEMAP.md`, `R1_REQUIREMENTS.md` (theo yêu cầu "chỉ ghi lại thay đổi vào change log"); khi PO xác nhận sẽ bổ sung SCR mới và FR / BR tương ứng.
- Ảnh hưởng – chức năng / màn hình: màn mới `/admin/expenses`; mục menu mới trong `AdminLayout` (sidebar + drawer). Các màn khác không đổi.
- Ảnh hưởng – kỹ thuật:
  - **DB:** bảng mới `expenses` (`id` uuid, `product_name`, `quantity` null, `amount`, `created_by` → users ON DELETE SET NULL, `created_at`, `updated_at`; chỉ mục `expenses_created_idx`) – migration `drizzle/0006_chg035_expenses.sql`, tự chạy khi khởi động API. Chỉ thêm bảng, không đổi bảng cũ.
  - **API:** `GET /api/admin/expenses` → `{ expenses, total }` · `POST /api/admin/expenses` · `PUT /api/admin/expenses/:id` · `DELETE /api/admin/expenses/:id`. Cả 4 yêu cầu `requireAdmin` (người tham gia thường 403, chưa đăng nhập 401).
  - **Code:** `server/modules/admin-expenses.ts` (mới), `server/db/schema.ts`, `server/app.ts`, `server/lib/backup.ts`, `shared/expense.ts` (mới: giới hạn, `formatVnd`, `parseMoneyInput`), `shared/api-types.ts`, `web/src/pages/admin/expenses.tsx` (mới), `web/src/pages/admin/layout.tsx`, `web/src/main.tsx`, `web/src/components/icons.tsx` (icon `wallet`), `tests/expenses.test.ts` (mới, 11 test).
- Impact Analysis & rủi ro: thấp – tính năng độc lập, chỉ thêm. Xóa khoản chi là xóa hẳn (có xác nhận, có nhật ký nhưng không hoàn tác từ giao diện). Số tiền lưu kiểu `integer` (tối đa 2,1 tỷ) – đủ cho quy mô sự kiện, đã chặn ở 1 tỷ. Dữ liệu chi phí **không** nhúng vào bất kỳ DTO nào của người tham gia.
- Phương án thay thế: (a) chỉ cho Super Admin xem – chưa chọn vì Admin là người trực tiếp mua và ghi; đổi bằng cách thêm `sa: true` vào mục menu và dùng `requireSuperAdmin` ở 4 API; (b) form thêm bằng hộp thoại thay vì khung cố định – chưa chọn vì nhập nhiều khoản liên tiếp sẽ chậm hơn.
- Xác nhận của user: **Approved 20/12/2026** (yêu cầu trực tiếp trong chat). Chờ xác nhận nghiệm thu để chuyển `Implemented`.
- Kế hoạch kiểm thử / hoàn tác: AC thử – thiếu tên / thiếu số tiền / số tiền ≤ 0 / lẻ / quá lớn / số lượng ≤ 0 / lẻ → 400 kèm lỗi theo trường; quyền 401 / 403; thêm – sửa – xóa – tổng tiền; nhật ký; sao lưu có bảng `expenses`. Hoàn tác = revert commit; bảng `expenses` có thể giữ lại hoặc `DROP TABLE expenses` (không bảng nào khác tham chiếu).

## CHG-036 – Popup nhắc sự kiện đổi quà 25/12
- Trạng thái: **Approved** (20/12/2026 – user yêu cầu trực tiếp trong chat, giao Claude tự quyết định thiết kế và nội dung) – code xong 20/12/2026 trên `expense_management` (typecheck sạch, 158/158 Vitest, `npm run build` qua, đã xem tận mắt popup 2 trang trên trình duyệt) – chờ PO xác nhận để chuyển `Implemented` | Ngày đề xuất: 20/12/2026 | Người yêu cầu: user (PO) · phân tích: Claude
- Loại: UI (nội dung thông báo). Không đổi BR, DB, API.
- Lý do / yêu cầu (ý PO): tạo popup thông báo nhắc lại về sự kiện đổi quà vào 25/12 tới. Thiết kế và nội dung do Claude tự quyết định.
- Before: người dùng chỉ thấy thể lệ đổi quà ở POP-001 (đã xem lúc mới vào) hoặc trong menu tài khoản; chưa có nhắc nhở nào khi sự kiện đến gần.
- After: thông báo mới `2026-12-20-nhac-doi-qua-25-12` trong khung POP-002 (CHG-028):
  - **Thời gian hiện:** 20/12 → hết 24/12/2026 (theo ngày máy chủ). Hết hạn trước 25/12 vì ngày đó đã có hộp thoại riêng của ngày Giáng sinh.
  - **Hình thức:** chủ đề `festive` (đỏ ấm, khác hai popup trước dùng `night`), nhãn "Nhắc nhẹ", hình tờ lịch ngày 25 (trang 1) và hộp quà (trang 2), 2 trang.
  - **Trang 1 – "Hẹn nhau ngày 25/12 – đổi quà!":** câu đếm ngược theo ngày máy chủ ("Còn 5 ngày nữa là tới sự kiện đổi quà." → "Ngày mai là sự kiện đổi quà rồi!") + cách chơi (mỗi người bốc thăm tên một đồng nghiệp, nhận quà từ người đó) + 2 mốc: 24/12 mang quà đến công ty đặt dưới gốc cây thông Noel; 25/12 chính thức đổi quà.
  - **Trang 2 – "Quà nhỏ, tâm ý to":** mỗi người 1 món quà không quá 100.000 VNĐ, gói tự do (chữ lấy theo thể lệ của BTC ở POP-001) + nhắc xem lại thể lệ ở menu tài khoản → Thể lệ đổi quà. Nút cuối "Đã nhớ, hẹn 25/12!" chỉ đóng popup.
  - **Cách hoạt động giữ nguyên CHG-028:** tối đa 1 popup mỗi lượt vào web; đóng bằng bất kỳ cách nào là ghi "đã xem" (`localStorage`, theo tài khoản) nên không hiện lại; nhường POP-001, deep link, thẻ quà đang mở; tắt được bằng `ANNOUNCEMENT_POPUP_ENABLED=false`.
  - **Thứ tự:** từ 20/12 popup này hiện **trước** POP-003 (12/12, đổi tên – Premium) nếu người dùng chưa xem POP-003; xem xong mới tới POP-003 ở lượt vào sau.
- Ảnh hưởng – tài liệu: `CHANGE_REQUESTS.md`, `CHANGELOG.md`. Chưa cập nhật `SCREEN_SPECIFICATION.md` (danh sách thông báo POP-00x) theo yêu cầu "chỉ ghi lại thay đổi vào change log".
- Ảnh hưởng – chức năng / màn hình: popup trên màn Lịch.
- Ảnh hưởng – kỹ thuật: `web/src/announcements/2026-12-20-nhac-doi-qua-25-12.tsx` (mới), `web/src/announcements/index.ts`, `tests/announcement.test.ts` (+4 test).
- Impact Analysis & rủi ro: thấp. Nội dung mốc 24/12, 25/12 và hạn mức 100.000 VNĐ lấy từ POP-001; nếu BTC đổi thể lệ phải sửa cả hai nơi. "Đã xem" lưu ở trình duyệt nên đổi máy / xóa dữ liệu duyệt web thì thấy lại 1 lần (như C-34).
- Xác nhận của user: **Approved 20/12/2026** (yêu cầu trực tiếp trong chat). Chờ xác nhận nghiệm thu để chuyển `Implemented`.
- Kế hoạch kiểm thử / hoàn tác: hiện đúng 20 → 24/12 (và không hiện 19/12, 25/12); đếm ngược đúng; thứ tự với POP-003; nút chính không chuyển trang. Hoàn tác = gỡ dòng khỏi `ANNOUNCEMENTS` hoặc `ANNOUNCEMENT_POPUP_ENABLED=false`.
- **Bản chỉnh 21/12/2026** (user yêu cầu trực tiếp trong chat; thay phần "Hình thức", "Trang 1", "Trang 2" ở mục After):
  - Before: 2 trang; cạnh nhãn có ngày "20/12"; tiêu đề "Hẹn nhau ngày 25/12 – đổi quà!".
  - After: **1 trang**, hình tờ lịch 25, không hiện ngày cạnh nhãn "Nhắc nhẹ"; tiêu đề "Sự kiện đổi quà – 25/12" trên một dòng; "Chỉ còn n ngày nữa là tới sự kiện đổi quà. Mọi người đã mua quà chưa nhỉ?" (24/12: "Ngày mai là sự kiện đổi quà rồi!"); gạch đầu dòng: (1) Ngân sách tối đa 100.000 VNĐ / món quà, (2) 24/12 – mang quà đến công ty, đặt dưới gốc cây thông Noel, (3) 25/12 – chính thức: bốc thăm, đổi quà, (4) Xem lại thể lệ bất cứ lúc nào: menu tài khoản → Thể lệ đổi quà. Nút "Đã nhớ, hẹn 25/12!".
  - Ảnh hưởng: `define.tsx` thêm `hideDate`, `components/announcement.tsx`, `styles/app.css` (cỡ tiêu đề popup trên máy < 375px), file thông báo, `tests/announcement.test.ts`. Người đã đóng popup bản cũ sẽ không thấy lại (giữ nguyên `id`).

## CHG-037 – Đổi quà Giáng sinh: phát số bí mật và quay 2 vòng trên iPad
- Trạng thái: **Approved** (21/12/2026 – PO duyệt trong chat, kèm 3 đề xuất Q-37.1 → Q-37.3) | Ngày đề xuất: 21/12/2026 | Người yêu cầu: user (PO) · phân tích: Claude
- Loại: BR / UI / TECH / DB / API
- Handoff: `design/_handoff/gift-exchange.md` · Prototype: `design/prototype/gift-exchange/` (bản thiết kế còn ghi "CHG-034" trong chú thích CSS; số đúng là CHG-037).
- Lý do / yêu cầu (ý PO): trang đổi quà riêng, chỉ admin vào, thiết kế cho iPad A16 (ngang + dọc). Hệ thống phát số ngẫu nhiên, không trùng cho mọi tài khoản đang hoạt động. Mỗi người xem số của mình trong popup, nhận / xem lại được, tự dán số lên quà ngoài đời. Màn quay có 2 vòng: người nhận và số món quà. Không ai bốc trúng quà của mình, không lộ người tặng. Bảng đối chiếu phía admin hiện giá trị đã băm thay cho tên.
- Before: ngày 25/12 chỉ có hộp thoại nhắc đổi quà; hệ thống không có công cụ phát số hay bốc thăm (ghép quà tự động vẫn thuộc R2).
- After:
  1. **SCR-019 `/admin/exchange`** (Admin + Super Admin; mục menu "Đổi quà"): toàn màn hình, 3 bước Phát số → Bảng đối chiếu (số · mã người tặng, danh sách tên chưa xem số tách riêng) → Quay đổi quà (quay người nhận → quay số quà → popup kết quả; danh sách kết quả; màn hoàn tất). Super Admin có "Làm lại từ đầu" (giữ nguyên số đã phát).
  2. **POP-004 "Số quà của bạn"** trên Lịch: thẻ số úp, **nhấn giữ mới xem**; "Đã ghi số" đồng bộ mọi thiết bị; ưu tiên trên POP-002 / POP-003, nhường POP-001, thẻ quà, deep link, DLG-003, DLG-012.
  3. Nút **"Nhận số quà của tôi" / "Số quà của tôi"** ngay dưới nút mở quà, hiện từ lúc có số tới hết 25/12.
  4. Đổi chữ "ghép quà" → **"đổi quà"** ở ô 25/12 và đếm ngược (Q-37.1). Chưa báo "Bạn nhận quà số nn" trên Lịch (Q-37.2).
  5. Luật: số phát 1 lần, không phát lại; tài khoản mới được **phát thêm** (N+1…) khi chưa quay lượt nào; người tham gia vòng quay = mọi tài khoản có số (vắng / thiếu quà → không xử lý); kết quả do máy chủ chọn và lưu trước khi vòng quay chạy; không ai nhận số của chính mình.
- Ảnh hưởng – tài liệu: `CHANGE_REQUESTS.md`, `CHANGELOG.md`, `DECISION_LOG.md` (D-111 → D-113, C-38), `R1_REQUIREMENTS.md`, `SYSTEM_CHANGE_SPEC.md`, `design/SCREEN_SPECIFICATION.md`, `design/SITEMAP.md`, `design/COMPONENT_SPECIFICATION.md`, `tech/BUILD_GUIDE.md`, `tech/PROGRESS.md`, `.env.example`.
- Ảnh hưởng – chức năng / màn hình: SCR-019 (mới), POP-004 (mới), SCR-004 (nút, thứ tự popup, chữ ô 25/12 và đếm ngược), menu quản trị.
- Ảnh hưởng – kỹ thuật:
  - **Cấu hình:** `EXCHANGE_SECRET` (≥ 32 ký tự; thiếu → chưa phát số được). **Không đổi sau khi đã phát số.**
  - **DB:** `exchange_numbers` (`holder_hash` = HMAC-SHA256(secret, `users.id`) – không có cột user id) và `exchange_draws` – migration `drizzle/0007_chg037_gift_exchange.sql`. Chỉ thêm bảng.
  - **API:** `GET /api/me/exchange`, `POST /api/me/exchange/ack`, `GET /api/admin/exchange`, `POST /api/admin/exchange/{issue,draw-recipient,draw-gift,reset}`.
  - **Code:** `server/config.ts`, `server/db/schema.ts`, `server/modules/exchange.ts` (mới), `server/app.ts`, `server/lib/backup.ts`, `shared/exchange.ts` (mới), `web/src/pages/admin/exchange.tsx` + `components/prize-wheel.tsx` + `components/exchange-number.tsx` (mới), `CalendarPage.tsx`, `calendar.tsx`, `main.tsx`, `admin/layout.tsx`, `app.css`, `tests/exchange.test.ts` (mới).
- Impact Analysis & rủi ro (C-38): ai giữ cả DB lẫn `.env` (người vận hành máy chủ) vẫn dò được số; người ngồi cạnh chỉ thấy số khi chủ tài khoản đang nhấn giữ; thấy ai dán số lên quà ngoài đời thì biết người tặng (ngoài phạm vi phần mềm). Đổi / mất `EXCHANGE_SECRET` sau khi phát số → không ai còn tra được số của mình.
- Phương án: theo handoff. Đã bỏ: hiện số sẵn trong popup (PO chọn nhấn giữ); xử lý vắng mặt / thiếu quà (PO chọn không xử lý).
- Xác nhận của user: **Approved 21/12/2026** (chat). Chờ xác nhận nghiệm thu để chuyển `Implemented`.
- Kế hoạch kiểm thử / hoàn tác: `tests/exchange.test.ts` (thuật toán, quyền, thiếu secret, phát số, không lộ người tặng, quay hết, làm lại + backup). Nên chạy thử trên iPad thật trước 24/12 rồi Super Admin "Làm lại từ đầu". Hoàn tác = revert commit; 2 bảng mới có thể giữ lại hoặc `DROP TABLE`.

## CHG-038 – Popup «Tìm admin thừa kế hệ thống»
- Trạng thái: **Approved** (25/12/2026 – PO duyệt trong chat) – code xong 25/12/2026 trên `admin_finding` (typecheck sạch, 189/189 Vitest (14 file), `npm run build` qua, đã xem popup trên trình duyệt desktop / mobile với database thử) – chờ PO xác nhận để chuyển `Implemented` | Ngày đề xuất: 25/12/2026 | Người yêu cầu: user (PO) · phân tích: Claude
- Loại: BR / UI / TECH / API
- Lý do / yêu cầu (ý PO): tìm admin thừa kế hệ thống bằng một popup chỉ hiện 1 lần. Người nhanh nhất là người thừa kế và nhận kinh phí 500.000đ từ admin mùa 1. Nhánh `admin_finding` (tách từ `gift_exchange`).
- Before: không có chức năng này.
- After (đề xuất):
  1. **POP-005** trên Lịch: tiêu đề "Tìm admin thừa kế hệ thống"; nội dung "Người nhanh tay nhất sẽ là người thừa kế hệ thống và nhận kinh phí 500.000đ từ admin mùa 1."; nút "Tôi nhận thừa kế!" và "Thôi, nhường bạn khác".
  2. Mỗi tài khoản thấy **đúng 1 lần** trên mọi thiết bị (máy chủ ghi ngay khi popup hiện; đóng rồi không hiện lại).
  3. **Người bấm nhận đầu tiên thắng**, do máy chủ quyết định; người bấm sau thấy "Chậm mất rồi – <tên> đã nhận". Đã có người thắng thì popup không hiện cho người khác nữa.
  4. Chỉ tài khoản thành viên (`participant`) được thấy và nhận; Admin / Super Admin không tham gia.
  5. Người thắng **không tự động được cấp quyền Admin**: Super Admin xem tên người thắng và tự cấp bằng chức năng cấp quyền có sẵn. Khoản 500.000đ trao ngoài hệ thống, web chỉ hiển thị.
  6. Thứ tự: nhường POP-001, POP-004 và các lớp phủ đang mở; đứng trước POP-002; mỗi lượt vào web chỉ một popup.
- Ảnh hưởng – tài liệu: `CHANGE_REQUESTS.md`, `CHANGELOG.md`, `DECISION_LOG.md`, `R1_REQUIREMENTS.md`, `design/SCREEN_SPECIFICATION.md`, `tech/PROGRESS.md`.
- Ảnh hưởng – chức năng / màn hình: POP-005 (mới), SCR-004 (thứ tự popup), danh sách người dùng phía admin (nhãn "Người thừa kế").
- Ảnh hưởng – kỹ thuật: API mới `GET /api/me/heir`, `POST /api/me/heir/seen`, `POST /api/me/heir/claim`; dữ liệu lưu trong bảng `settings` có sẵn (khóa duy nhất `admin_heir` và `heir_seen:<userId>`) – **không migration**; nhật ký `heir.claim`; test `tests/heir.test.ts`.
- Impact Analysis & rủi ro: ai mở web trước thì có lợi thế (không có giờ mở chung); người đang có popup khác (số đổi quà) sẽ thấy muộn hơn một lượt vào.
- Phương án thay thế: (a) tự cấp quyền Admin cho người bấm đầu tiên – nhanh hơn nhưng một cú bấm là có quyền quản trị; (b) đặt giờ mở chung cho công bằng.
- Xác nhận của user: **Approved 25/12/2026** (chat: "Duyệt, code đi"), theo đúng mục After ở trên; không đặt giờ mở chung. Khi code bổ sung: popup không đóng được bằng bấm ra ngoài / Esc (vì chỉ hiện 1 lần).
- Kế hoạch kiểm thử / hoàn tác: `tests/heir.test.ts` (5 test: cần đăng nhập, hiện 1 lần kể cả 2 nơi cùng lúc, Admin không tham gia, 6 người bấm cùng lúc chỉ 1 người thắng, Super Admin thấy người thắng). Người nhận đầu tiên trên dữ liệu thật là chốt; muốn làm lại phải xóa khóa `admin_heir` và `heir_seen:*` trong `settings`. Hoàn tác = revert commit và xóa các khóa đó.

**CHG-014** đã gỡ (đổi nhạc nền không ghi log) – số này **không dùng lại**.

## CHG-041 – Đổi giờ ngày 25/12 từ 11:11 sang 15:15 (nhánh `admin_finding`)
- Trạng thái: **Approved** (25/12/2026 – user yêu cầu trực tiếp trong chat) | Người yêu cầu: user (PO)
- Loại: BR / UI / TECH. Không đổi API, DB, mã lỗi. Cùng nội dung với CHG-038 trên nhánh `countdown_popup`.
- Before: mốc ngày 25/12 (đếm ngược, đổi quà, mở bù cuối tuần) là 11:11 giờ VN.
- After: mốc đó là **15:15** ngày 25/12; mọi chữ hiển thị đổi theo.
- Ảnh hưởng: `shared/calendar.ts` (`matchingTime`), chữ ở Lịch / chuỗi chăm chỉ / dải thông báo, thông điệp API, test; tài liệu yêu cầu và thiết kế; D-116.
- Impact & rủi ro: mở bù còn 15:15 → 23:59. Người đã mở bù trước khi đổi giờ (nếu có) giữ nguyên quà.

Số CHG kế tiếp: **CHG-042** (CHG-039, CHG-040 đã dùng trên nhánh `countdown_popup`). Lưu ý: nhánh `doomsday` đã dùng **CHG-034** (Quảng trường – Kiếm băng trong đá); nhánh `expense_management` tách từ `wish_plaza` nên chưa có CHG-034 và lấy **CHG-035 / CHG-036** để không trùng số khi gộp.
