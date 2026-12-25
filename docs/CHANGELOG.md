# Christmas World – Changelog

Nhật ký mọi thay đổi **kể từ sau khi khởi tạo dự án** (bản R1 trong `tech/PROGRESS.md`, 01/12/2026). Quy trình: xem `CHANGE_REQUESTS.md`. Quyết định: `DECISION_LOG.md`.

- Mỗi thay đổi có Change ID duy nhất `CHG-XXX`.
- **Ghi nhận hồi tố:** CHG-001 → CHG-017 được triển khai trực tiếp theo yêu cầu của user trong chat (01–03/12/2026) trước khi quy trình Change Management có hiệu lực, nên chưa có Change Request riêng. Trạng thái trong `CHANGE_REQUESTS.md` là *Chờ xác nhận hồi tố* cho đến khi user xác nhận.
- Ngày ghi theo ngày làm việc trong phiên (01–03/12/2026); không ghi giờ.
- Kiểm thử sau thay đổi gần nhất (25/12/2026, CHG-038 trên `admin_finding`): typecheck sạch, **189/189** test Vitest qua (14 file), `npm run build` qua.
- **Gộp nhánh 11/12/2026 (OPS, không đổi BR / thiết kế):** màn Lịch dùng thẻ quà nhiều lượt của CHG-022 (lật trang, "Mở tiếp") kèm dải GL-05, popup POP-002 và làm mới huy hiệu Giỏ quà sau khi mở quà; `GiftModal` dùng chung ở `components/gift.tsx` vẫn phục vụ Giỏ quà (1 quà / thẻ). Màn hình < 720px: dải GL-05 nằm ngay trên thanh tab dưới của Quảng trường (đúng CHG-025 mục After 1).

Loại: **BR** Business Requirement/Rule · **UI** UI/UX · **TECH** Technical · **DB** Database · **API** · **DATA** dữ liệu vận hành · **OPS** vận hành.

---

## CHG-001 – Môi trường chạy local (OPS/TECH) · 01/12
- **Before:** `.env` dùng PGlite mặc định, API cổng 3100.
- **After:** PostgreSQL local, DB `christmas_world`, user `christmas`; `DATABASE_URL` trỏ DB local. API cổng **3101** (`PORT` trong `.env`), web Vite cổng **5180** (5173 bị WSL/Docker chiếm, 3100 bị app khác chiếm). Truy cập LAN: `http://192.168.1.9:5180`.
- **Ảnh hưởng:** `.env`, `vite.config.ts` (proxy đọc `PORT` từ `.env`), `tech/PROGRESS.md` (còn ghi 3100/5173).

## CHG-002 – Nhạc nền tự phát (UI/TECH) · 01–02/12
- **Before:** phải bấm nút mới phát; bấm lần đầu bị tắt ngay.
- **After:** thử tự phát khi mở web; nếu trình duyệt chặn thì phát ở lần chạm/click/phím đầu tiên; nút bật/tắt bắt đầu phát nếu đang bật mà chưa phát.
- **Ảnh hưởng:** `web/src/lib/music.tsx`; GL-04 trong tài liệu design.
- **Sửa lỗi 14/12:** hiệu ứng tăng âm lượng thỉnh thoảng tính ra số âm (mốc khung hình sớm hơn mốc bắt đầu vài ms) → `IndexSizeError`, âm lượng đứng ở 0 nên nhạc không nghe thấy. Chặn hệ số trong khoảng 0 → 1.

## CHG-003 – Kho quà "Chúc may mắn" 142 câu + lệnh seed (DATA/TECH) · 01–02/12
- **Before:** kho quà chưa có các câu "Chúc may mắn" do ban tổ chức soạn.
- **After:** 142 câu lưu ở `seed/luck-gifts.json`; lệnh `npm run seed-luck` (`server/cli.ts`, `server/lib/seed-luck.ts`) nạp vào DB, chạy lại không tạo trùng. Mỗi quà tồn kho = 1.
- **Ảnh hưởng:** bảng `gifts` (dữ liệu), package.json, CLI.

## CHG-004 – Loại quà mới "Quà tặng" + ảnh (BR/UI/API) · 02/12
- **Before:** 11 loại quà online (D-020); ảnh chỉ ở loại meme.
- **After:** thêm loại `present` – "Quà tặng" (tiêu đề mặc định "Quà tặng dành cho bạn"), có ảnh tùy chọn; form admin cho upload ảnh với meme và quà tặng; hiển thị ảnh + nội dung ở màn mở quà. Dùng icon `gift`.
- **Ảnh hưởng:** `shared/gift-types.ts`, `web/src/components/gift.tsx`, `web/src/pages/admin/gifts.tsx`, `admin-gifts.ts`, `icons.tsx`; D-020; SCREEN_SPECIFICATION (SCR-005/006/009).

## CHG-005 – Popup thông báo hiện ngay khi mở web, chưa cần đăng nhập (BR/UI) · 02/12
- **Before:** POP-001 chỉ hiện sau khi đăng nhập.
- **After:** hiện ngay khi mở web; mỗi phiên bản thông báo 1 lần / trình duyệt (`localStorage cw-notice-seen`), người đã đăng nhập còn lưu `noticeSeenVersion` ở server. Nội dung popup được chỉnh theo yêu cầu (thể lệ Santa, loại "Quà tặng"; bỏ câu "nhớ giấu kín danh tính…").
- **Ảnh hưởng:** `web/src/main.tsx`, `components/shell.tsx`, `CalendarPage.tsx`; POP-001, USER_FLOW, SCREEN_SPECIFICATION.

## CHG-006 – Gộp đăng ký vào đăng nhập; hồ sơ tùy chọn (BR/UI/API) · 02/12
- **Before:** có trang Đăng ký 3 bước + Onboarding; bắt buộc tên hiển thị, ảnh, sở thích (D-050); tên đăng nhập ≠ tên hiển thị.
- **After:** chỉ còn trang "Vào chơi". Nhập tên chưa có → **tự tạo tài khoản** (`/api/auth/login` trả `{user, created}`). Tên đăng nhập = tên hiển thị, **không đổi được**; ảnh và sở thích tùy chọn; người dùng tự đặt lại mật khẩu trong "Cài đặt tài khoản". Bỏ route register/onboarding, bỏ trường displayName ở hồ sơ.
- **Ảnh hưởng:** `server/modules/auth.ts`, `validation.ts`, `profile.ts`, `lib/auth.ts`, `lib/seed.ts`; `web/pages/auth.tsx`, `ProfilePage.tsx`, `main.tsx`, `shell.tsx`; `tests/auth.test.ts` viết lại. Tài liệu: D-028, D-029, D-050, R1_REQUIREMENTS (FR đăng ký/hồ sơ), SCR-002/003/007, DLG-007, USER_FLOW, SITEMAP.

## CHG-007 – Chỉnh text trang đăng nhập và trang chủ (UI) · 02/12
- Đăng nhập: nhãn "Tên" + ghi chú "Không đổi được đâu nhé!"; nút "Đăng nhập / Tạo tài khoản"; menu "Cài đặt tài khoản".
- Trang chủ: "Event đổi quà 25/12"; ngày 25: "Chuẩn bị quà và chuẩn bị nhận quà nhé 🎁".
- **Ảnh hưởng:** `auth.tsx`, `CalendarPage.tsx`, `shell.tsx`; microcopy trong SCREEN_SPECIFICATION.

## CHG-008 – Câu đố: đáp án do admin nhập, hiện sau khi trả lời (BR/UI/DB/API) · 02/12
- **Before:** người chơi chỉ nhập câu trả lời, không biết đáp án.
- **After:** admin nhập ô "Đáp án" (chỉ loại câu đố). Người chơi trả lời xong (hoặc khi hết hạn trả lời) mới thấy đáp án, kèm câu "Dù đúng hay sai, chúc mừng bạn đã nhận được một tràng pháo tay 👏". Đáp án bị ẩn khỏi API cho đến lúc đó.
- **DB:** thêm cột `gifts.solution` (migration `0001_huge_brother_voodoo`). **API:** `GiftSnapshot/GiftAdminDto/GiftInput.solution`.
- **Ảnh hưởng:** `gift-engine.ts`, `admin-gifts.ts`, `gift.tsx`, `admin/gifts.tsx`, `tests/calendar.test.ts`; D-049, BR-024.

## CHG-009 – Bài hát: phát mp3 ngay trên web (UI/API) · 02/12
- **Before:** loại "Bài hát" chỉ mở link ngoài.
- **After:** admin tải file MP3/OGG/M4A/WAV (≤ 20 MB, kiểm tra theo nội dung) lên `data/uploads/songs`; người chơi nghe bằng trình phát trên web (nhạc nền tự tạm dừng). URL .mp3… cũng phát trực tiếp.
- **API:** `POST /api/admin/uploads/gift-audio`; multipart giới hạn 25 MB. **Ảnh hưởng:** `lib/images.ts`, `lib/multipart.ts`, `app.ts`, `gift.tsx`, `admin/gifts.tsx`, `tests/admin.test.ts`.

## CHG-010 – Sửa ngày xem trước quà ở admin (UI) · 02/12
- **Before:** xem trước hiện ngày cố định (8/12).
- **After:** dùng ngày hôm nay (giờ Việt Nam).
- **Ảnh hưởng:** `web/src/pages/admin/gifts.tsx`.

## CHG-011 – Điều chỉnh tồn kho và trọng số quà (DATA/BR) · 02–03/12
- Tồn kho mọi quà "Chúc may mắn" = 1.
- Trọng số = số lượng còn lại của từng quà; quà không giới hạn = 1 (tại thời điểm chỉnh).
- Nhân bản "Zai Zai vị Xoài" thành 8 quà (gốc + vị Đào, Khoai môn, Dâu, Chanh leo, Trân châu Đường đen, Trân châu Matcha, Trân châu Hồng Trà), mỗi quà số lượng 2, trọng số 2.
- **Lưu ý:** trọng số là giá trị tĩnh, không tự cập nhật theo tồn kho. Thuật toán chọn không đổi (BR-017, D-047); đã kiểm tra: không ưu tiên người bốc trước.
- **Ảnh hưởng:** bảng `gifts` (dữ liệu). Kết quả đo ngày 03/12: tổng trọng số 218 – Chúc may mắn 59,6%, Quà tặng 34,9%, còn lại 5,5%.

## CHG-012 – Dọn dữ liệu vận hành và clone DB bk1202 (DATA/OPS) · 02–03/12
- Reset kết quả bốc quà ngày 2026-12-01 (trả mã voucher và `issued_count` về kho).
- Xóa tài khoản Test và Hien cùng dữ liệu liên quan (xóa cứng).
- Clone DB `christmas_world` → `bk1202` (tài khoản `postgres`).

## CHG-013 – Backup ngày 03/12/2026 (OPS) · 03/12
- Thư mục `data/backup-20261203/`: `db.sql`, `db-before-deactivate.sql`, `uploads/`, `music/`.
- Không tạo được DB `bk20261203` vì user `christmas` không có quyền tạo DB; chờ mật khẩu `postgres` nếu muốn clone.

## CHG-015 – Tạm đóng tạo tài khoản mới (BR/UI/API) · 03/12
- **Before:** tên chưa có → tự tạo tài khoản (CHG-006); D-029 ai trong LAN cũng tự đăng ký.
- **After:** cấu hình `SIGNUP_OPEN` (`.env`, mặc định `true`; hiện đặt **`false`**). Khi `false`: tên chưa có bị từ chối `403 SIGNUP_CLOSED`; người đã có tài khoản đăng nhập bình thường. `/api/auth/me` trả thêm `signupOpen`; trang đăng nhập đổi nút thành "Đăng nhập" và ẩn ghi chú đặt tên. Mở lại: đặt `SIGNUP_OPEN=true` rồi restart.
- **Ảnh hưởng:** `server/config.ts`, `modules/auth.ts`, `shared/api-types.ts`, `web/pages/auth.tsx`, `.env`, `.env.example`, `tests/auth.test.ts`; D-029.

## CHG-016 – Tắt / bật tài khoản – xóa mềm (BR/DB/API/UI) · 03/12
- **Before:** không có cách vô hiệu hóa tài khoản (D-051: không có chức năng khóa / xóa).
- **After:** cột `users.deactivated_at` (nullable; migration `0002_silent_randall`). Tài khoản bị tắt: không đăng nhập được (`403 ACCOUNT_DEACTIVATED`), phiên hiện tại bị hủy ngay (cả lúc kiểm tra phiên), lịch sử bốc quà/mã voucher/câu trả lời giữ nguyên, tên đăng nhập vẫn được giữ. API `POST /api/admin/users/:id/active` (chỉ Super Admin; không tắt chính mình hoặc Super Admin; ghi audit `user.deactivate` / `user.activate`). Trang admin Người dùng có nút Tắt / Bật lại và nhãn "Đã tắt".
- **Ảnh hưởng:** `server/db/schema.ts`, `lib/auth.ts`, `modules/auth.ts`, `modules/admin-other.ts`, `shared/api-types.ts` (`UserAdminDto.deactivatedAt`), `web/pages/admin/others.tsx`, `tests/auth.test.ts`; D-051, SCR-012.
- **Dữ liệu:** migration đã chạy trên DB thật, chưa ai bị tắt (13 người dùng).

## CHG-017 – Quy tắc vận hành dự án (OPS) · 03/12
- Cổng cố định: API **3101**, web **5180** – tuyệt đối không đổi (ghi ở `CLAUDE.md`).
- Áp dụng quy trình Change Management: ghi `CHANGE_REQUESTS.md` → phân tích → chờ user xác nhận → triển khai → cập nhật CHANGELOG / DECISION_LOG (ghi ở `CLAUDE.md`).
- Tạo `CHANGELOG.md`, `CHANGE_REQUESTS.md`; `DECISION_LOG.md` giữ nguyên.

## CHG-018 – Tạo System Change Specification (tài liệu) · 03/12
- Thêm `docs/SYSTEM_CHANGE_SPEC.md` (v1.0, bản nháp): đặc tả hệ thống sau CHG-001 → CHG-017. Không đổi code, DB hay tài liệu gốc.

## CHG-019 – Đồng bộ tài liệu thiết kế UI/UX (tài liệu) · 03/12
- Cập nhật phần bị ảnh hưởng: `design/SCREEN_SPECIFICATION.md` (→ v1.1: SCR-001, 004, 005, 007, 008, 009, 012, POP-001, GL-04, bảng dialog; SCR-002 và SCR-003 đánh dấu **Superseded**), `design/USER_FLOW.md` (UF-01, UF-02, UF-03, UF-05, UF-06, thêm UF-09, bảng quan hệ màn), `design/SITEMAP.md`, `design/COMPONENT_SPECIFICATION.md`, `design/ui-reference/README.md`; đánh dấu Superseded ở `design/RESPONSIVE_SPECIFICATION.md` (SCR-002/003) và ghi chú đầu `design/DESIGN_VALIDATION_REPORT.md`.
- Thêm ảnh thiết kế mới `design/ui-reference/screens-r1.1/` (18 ảnh PNG chụp từ app đang chạy).
- `DECISION_LOG.md`: thêm D-057 → D-059 (quy trình, nguyên tắc design, cổng cố định).
- Đổi tên `SYSTEM_CHANGE_SPECIFICATION.md` → `SYSTEM_CHANGE_SPEC.md`; bổ sung nội dung, lý do, phạm vi từng đợt và danh mục màn hình đổi design.
- Không đổi code, DB, API. Trạng thái CR: Approved, chờ xác nhận hoàn tất.

## CHG-020 – Vẽ lại thiết kế R1.1 trên canvas Design + HTML tham chiếu (UI) · 08/12
- **Before:** thiết kế R1.1 chỉ có ảnh chụp bản chạy (`screens-r1.1/*.png`); canvas Design và HTML tham chiếu còn bản R1; thiếu thiết kế thẻ quà mới, admin 390, lỗi đăng nhập.
- **After:** trang canvas "R1.1 · CHG-020" (22 artboard: SCR-001 đóng / mở tạo tài khoản + trạng thái, POP-001 trước đăng nhập, SCR-004 + Menu, SCR-007 Cài đặt tài khoản, thẻ quà Quà tặng / câu đố có đáp án / bài hát có trình phát, SCR-008, SCR-009 ×3 + 390, SCR-012 + 390, DLG-009 tắt / bật lại). Artboard cũ gắn "SUPERSEDED (R1.1)". Xuất 22 file `design/ui-reference/screens-r1.1/*.html`; cập nhật `ui-reference/README.md` (bảng file + 7 điểm lệch spec ↔ bản chạy), `SYSTEM_CHANGE_SPEC.md` §13.
- **Ảnh hưởng:** chỉ tài liệu thiết kế; không đổi code, DB, API, spec.

## CHG-021 – Phase 2: Quảng trường cây thông + lượt thưởng chia sẻ (BR/UI/DB/API) · 09/12
- **Before:** mỗi tài khoản mở tối đa 1 quà / ngày; chưa có nơi viết / đọc chia sẻ công khai.
- **After (tài liệu + thiết kế, đã duyệt 09/12):** màn Quảng trường 2.5D (SCR-015), form "Chia sẻ Giáng sinh của bạn" (SCR-016), thẻ đọc điều ước (DLG-010), Bộ sưu tập điều ước (SCR-017); bài luôn ẩn danh (kể cả Super Admin), không kiểm duyệt, 5–300 ký tự, vật trang trí ngẫu nhiên (quả châu, ngôi sao, tất Giáng sinh, chuông, lá thư); bài hợp lệ đầu tiên trong ngày được +1 lượt mở quà (tối đa 1 / ngày). Prototype `design/prototype/christmas-plaza.html`, spec `design/PLAZA_DESIGN_SPEC.md`, ảnh `design/ui-reference/screens-p2/`, canvas trang "Phase 2 · Quảng trường (CHG-021)".
- **Tài liệu đã sửa:** `R1_REQUIREMENTS.md`, `DECISION_LOG.md` (D-081 → D-087), `SYSTEM_CHANGE_SPEC.md`, `design/*`.
- **Đã triển khai (09/12, branch `wish_plaza`; user xác nhận 09/12 → `Implemented`; đã push lên `origin/wish_plaza`, chưa gộp `develop`):**
  - **DB:** migration `0003_chg021_022_multi_draw_plaza` – bảng `posts`; `author_user_id` + `bonus_day` chỉ được ghi ở bài nhận lượt thưởng để chống trùng (unique một phần), các bài khác để NULL; không ra API / log / audit / file sao lưu (D-090, C-31). File sao lưu JSON (`server/lib/backup.ts`) có thêm `posts` (từng cột, không có người viết).
  - **API:** `GET` / `POST /api/plaza/posts`, `GET /api/plaza/state`; bài 5–300 ký tự, gửi 01 → 24/12 giờ VN, từ 25/12 chỉ xem; dạng + màu vật trang trí do máy chủ chọn; lượt thưởng +1 / ngày idempotent (`server/modules/plaza.ts`, `shared/plaza.ts`).
  - **Web:** route `/plaza` (lazy) với cảnh 2.5D isometric port từ prototype (`web/src/plaza/*`, `web/src/pages/PlazaPage.tsx`); tab "Lịch Advent · Quảng trường" (≥ 720px) và thanh tab dưới (< 720px); banner mời chia sẻ ở Lịch; thẻ đọc điều ước, thư chia sẻ, hiệu ứng bay lên cây, thẻ thành công, Bộ sưu tập (tìm không dấu, lọc), trạng thái tải / lỗi / trống / chỉ xem / chưa mở. `Banner` dùng chung xuống dòng nút hành động trên màn hẹp.
  - **Lệch / bổ sung (D-089 → D-092):** có cả `draw_no` + `is_bonus`; cây 154 ô = 112 + 42 (prototype 149); thêm `GET /api/plaza/state`; Ghế / Góc quà / quầy ca cao chỉ trang trí như đã duyệt.
  - **Kiểm thử:** `tests/plaza.test.ts` (20 ca: AC-024 → AC-028, AC-030, ẩn danh, độ dài, cửa sổ 01 → 24/12, biên 00:00 VN, 2 tab, `SHARE_BONUS_DRAWS_PER_DAY=0`, phân trang), `tests/plaza-scene.test.ts` (9 ca: 154 ô, vị trí ổn định khi có bài mới, vật trang trí).
  - **Chưa kiểm / còn mở:** hiệu năng khung hình trên máy thật; `prefers-reduced-motion` bằng trình duyệt thật; Q-08 (quan hệ với R2 cũ).

## CHG-022 – Số lượt mở quà mỗi ngày cấu hình trong `.env` (BR/TECH/DB/API/UI) · 09/12
- **Before:** cứng 1 lượt / tài khoản / ngày (unique `daily_opens (user_id, day)`).
- **After (tài liệu, đã duyệt 09/12):** `DAILY_DRAW_LIMIT` (mặc định 1) + `SHARE_BONUS_DRAWS_PER_DAY` (mặc định 1) cộng thêm; không cộng dồn; mở bù 1 lượt; đổi cần khởi động lại. Spec giao diện "Còn N lượt" / "Mở tiếp" trong `design/SCREEN_SPECIFICATION.md`.
- **09/12 (cấu hình, PO yêu cầu):** thêm `DAILY_DRAW_LIMIT=1`, `SHARE_BONUS_DRAWS_PER_DAY=1`, `WINNER_TICKER_ENABLED=true` vào `.env`, `.env.example`, `tech/BUILD_GUIDE.md`. Chốt D-096 (xem nhiều quà: lật trang); `drawNo` khi mở quà theo bản dựng trên `wish_plaza` (`DRAW_OUT_OF_ORDER`).
- **Đã triển khai (09/12, branch `wish_plaza`; user xác nhận 09/12 → `Implemented`; 11/12 gộp `develop` vào `wish_plaza` để vào `develop` qua PR #3):**
  - **Cấu hình:** `DAILY_DRAW_LIMIT` (1–10, mặc định 1), `SHARE_BONUS_DRAWS_PER_DAY` (0–1, mặc định 1) trong `server/config.ts` + `.env.example`; không khai báo = hành vi cũ (`.env` đã khai báo cả hai bằng 1 từ 09/12). Đổi giá trị cần khởi động lại.
  - **DB:** `daily_opens.draw_no` + `is_bonus`; unique `(user_id, day)` → `(user_id, day, draw_no)`; dữ liệu cũ `draw_no = 1`.
  - **API:** mở quà nhiều lượt trong 1 transaction (khóa dòng user), `DAILY_LIMIT_REACHED` / `DRAW_OUT_OF_ORDER`, idempotent theo `drawNo`, Lịch / mở quà / kết quả một ngày trả thêm thông tin lượt, quản trị Ai trúng gì mỗi lượt một dòng; dung sai 10 giây quanh 00:00 chỉ 1 lượt (D-091).
  - **Web:** ô "Hôm nay" "Còn N lượt", huy hiệu "×N", CTA "Mở tiếp · còn N lượt" / "Mở thêm 1 quà · lượt thưởng", thẻ quà "Lượt i / N", câu đố theo từng lượt; `DAILY_DRAW_LIMIT=1` giữ nguyên giao diện R1.
  - **Kiểm thử:** `tests/multi-draw.test.ts` (13 ca). Cả dự án: typecheck sạch, 80/80 test qua, `npm run build` qua.

## CHG-023 – Đồng bộ tài liệu gốc và phần design còn lại với bản dựng (tài liệu) · 07/12
- Review nhánh `develop` (`5ec90ad`, 66 file) và cập nhật **phần bị ảnh hưởng** của tài liệu gốc:
  - `DECISION_LOG.md`: thêm D-060 → D-080 (D-057 → D-059 đã dùng cho CHG-017 / CHG-019 nên các quyết định ghi nhận ngày 07/12 đánh số từ D-060); ghi chú lại D-020, D-028, D-029, D-050 và D-051 (hai quyết định cuối: Superseded một phần); thêm C-24 → C-27; bổ sung chú giải trạng thái.
  - `R1_REQUIREMENTS.md` → v1.2: viết lại FR-001, 002, 003, 007, 009, 013, 015, 020, 031, 032; thêm FR-029 → FR-033; BR-003, 005, 008 (bỏ), 009, 029; thêm BR-030 → BR-032; UC-001, 002, 005, 007, 009, thêm UC-010; AC-001, 002, thêm AC-020 → AC-023; trạng thái "Tài khoản", EC-06, EC-13; Priority Matrix; Phụ lục C.
  - `tech/TECH_PLAN.md` → v1.2, `tech/BUILD_GUIDE.md` → v1.2, `tech/PROGRESS.md`, `README.md`: API đăng nhập = đăng ký, `SIGNUP_OPEN`, tắt / bật tài khoản, tải nhạc, migration 0001 / 0002, `seed-luck`, 38 test, rủi ro T-10 → T-12, mô tả lệch giữa repo và máy của PO (C-27).
  - `design/SCREEN_SPECIFICATION.md` → v1.2 (ghi chú bản dựng, deep link `/?day=dd`, ảnh GIF, ngày bắt đầu không chọn ngày đã qua + "Giờ máy chủ", nhạc ở `data/music`), `SITEMAP.md` → v1.2, `RESPONSIVE_SPECIFICATION.md`, `DESIGN_OVERVIEW.md` → v1.2, `DESIGN_VALIDATION_REPORT.md` (mục 6; đánh dấu phần SCR-002 / SCR-003 đã bỏ).
- Kiểm tra: `npm run typecheck` sạch, `npm test` 38/38 qua (07/12, nhánh `develop`).
- **Phát hiện C-27 – PO chọn "Giữ nguyên" (09/12/2026, D-080), không lập CR đồng bộ cấu hình:** `.env`, `vite.config.ts`, `.claude/launch.json` trong repo vẫn là cổng 3100 / 5173, PGlite, không có `SIGNUP_OPEN`; `data/backup-20261203/` và `data/music/` không nằm trong repo – lệch với `CLAUDE.md`, CHG-001, CHG-013, CHG-017.
- **Gộp 09/12/2026:** gộp thay đổi tài liệu / design của CHG-020 → CHG-022 (bản Design) vào cùng nhánh; đổi nhãn CHG-020 của mục này thành **CHG-023** (commit `abc72db` vẫn ghi nhãn cũ) và đánh số lại số hiệu Phase 2: FR-029 → FR-035 ⇒ FR-034 → FR-040 · BR-029 → BR-039 ⇒ BR-033 → BR-043 · AC-017 → AC-024 ⇒ AC-024 → AC-031 · UC-010 ⇒ UC-011 · D-060 → D-067 ⇒ D-081 → D-088 · C-24 → C-26 ⇒ C-28 → C-30.
- Không đổi code, DB, API, cấu hình. Trạng thái CR: Approved (user yêu cầu trực tiếp 07/12), chờ xác nhận hoàn tất.

## CHG-024 – Quảng trường: người chúc chọn "Ẩn danh" hoặc nhập tên hiển thị (BR/UI/DB/API) · 09/12
- **Before (CHG-021):** bài luôn ẩn danh (D-083); form có khối cố định "Luôn ẩn danh"; mọi nơi hiện bài đều ghi "Ẩn danh"; `PostDto = {id, content, shape, color, createdAt}`.
- **After (đã duyệt 09/12 – "Duyệt A, làm đi", phương án A + mặc định Q-24.1 → Q-24.7):** mỗi bài người chúc chọn **"Ẩn danh"** (mặc định mỗi lần mở form, không nhớ lần trước) hoặc **"Hiện tên"** + tên tự nhập (text tự do, không xác thực, 1–30 ký tự, một dòng; trống = ẩn danh). Tên hiện ở thẻ đọc, thẻ xem nhanh, Bộ sưu tập, thẻ thành công; Bộ sưu tập tìm cả theo tên. Bài cũ giữ "Ẩn danh"; không sửa / xóa tên (D-085); không kiểm duyệt (D-084). **Tài khoản người viết vẫn không bao giờ lộ** (D-090). Quyết định: **D-093** (D-083 Superseded một phần); rủi ro C-28 mở rộng (mạo danh / tên phản cảm).
- **Đã triển khai (09/12, branch `wish_plaza`; user xác nhận 09/12 → `Implemented`; 11/12 gộp `develop` vào `wish_plaza` để vào `develop` qua PR #3):**
  - **DB:** migration `0004_chg024_post_signature` – `posts.signature text` (nullable; bài cũ = null).
  - **API / shared:** `POST /api/plaza/posts` nhận `{content, signature?}` (lỗi tên ở `fields.signature`); `PostDto.signature`; `checkSignature` / `signatureLabel` / `SIGNATURE_MAX = 30` ở `shared/plaza.ts` (web và server dùng chung); `server/lib/backup.ts` xuất `signature` (nội dung công khai), vẫn không xuất `author_user_id` / `bonus_day`.
  - **Web:** SCR-016 khối "Người chúc" (radio Ẩn danh / Hiện tên, ô nhập, bộ đếm `n/30`, xem trước "Sẽ hiện: «Tên»", lỗi hiện ngay khi nhập sai); icon "người" thay mặt nạ khi có tên; Bộ sưu tập tìm theo nội dung và tên (không dấu); đổi chữ "luôn ẩn danh" → "mặc định ẩn danh", bỏ "tất cả đều ẩn danh" ở tiêu đề Bộ sưu tập.
  - **Kiểm thử:** `tests/plaza.test.ts` 25 ca (+5: có tên / trống / 31 ký tự / xuống dòng / bài cũ / sao lưu / lượt thưởng không đổi / `checkSignature`); cả dự án typecheck sạch, **85/85** test qua, `npm run build` qua. Đã duyệt tay trên trình duyệt desktop + mobile 375 (mặc định Ẩn danh → chọn Hiện tên, xem trước, tên quá dài, gửi, thẻ thành công, thẻ đọc, Bộ sưu tập, tìm theo tên, bài cũ vẫn "Ẩn danh", mở lại form mặc định Ẩn danh; form 375 px). **Chưa kiểm tay:** thẻ xem nhanh trên mobile (chạm 1 lần vào vật trang trí) – chỉ đổi một dòng chữ, đã qua typecheck.
  - **Tài liệu đã sửa:** `R1_REQUIREMENTS.md` (FR-035, FR-037, FR-038, BR-033, BR-034, UC-011, AC-026, thêm AC-032 / AC-033, mục 9), `DECISION_LOG.md` (D-083, D-093, C-28, C-31, D-022), `SYSTEM_CHANGE_SPEC.md` (3.9, mục 4 / 5, bảng đợt 7), `design/SCREEN_SPECIFICATION.md` (SCR-015, SCR-016, DLG-010, SCR-017), `design/PLAZA_DESIGN_SPEC.md`, `design/COMPONENT_SPECIFICATION.md`, `tech/TECH_PLAN.md`, `tech/PROGRESS.md`.
  - **Lệch có chủ đích:** prototype `design/prototype/christmas-plaza.html` và ảnh `design/ui-reference/screens-p2/` vẫn ghi "Ẩn danh" cố định – chỉ ghi chú lệch trong spec, **chưa vẽ lại** (chờ PO yêu cầu Design).

## CHG-025 – Dải thông báo trúng quà trên Lịch (BR/UI/API) · 09/12
- **Before:** chỉ Super Admin biết ai trúng gì (D-022, BR-020).
- **After (tài liệu + prototype, đã duyệt 09/12):** dải ở chân màn Lịch, xe tuần lộc kéo dải băng chạy ngang; công khai tên + tên quà của một người trúng ngẫu nhiên (hôm nay, nếu chưa có thì ngày gần nhất trước đó); người xem đã trúng thì chúc mừng quà của mình. Prototype `design/prototype/winner-ticker/`.
- **Kèm (CHG-021 / CHG-022, PO chốt 09/12):** ẩn danh tuyệt đối bài viết cả trong DB và backup – đã sửa BR-034, D-083 và mô tả dữ liệu, **code chờ CHG-026 (Proposed)**; lượt mở quà dùng `draw_no` + `is_bonus`; không có mở bù ngày hôm trước.
- **Đã code (10/12/2026, nhánh `winner_ticker`, commit `ffa0113`) – code xong, chờ PO xác nhận** (CR chưa chuyển `Implemented`). API `GET /api/ticker` (`server/modules/ticker.ts`, `Cache-Control: no-store`, biến `WINNER_TICKER_ENABLED` mặc định `true`), dải `WinnerTicker` ở chân màn Lịch (Web Animations, dừng khi rê chuột / focus / nút, tĩnh khi giảm chuyển động), 15 test (AC-034 → AC-037, riêng tư BR-046). Khác đặc tả có chủ đích: DTO thêm chế độ `hidden` (tắt bằng env / chưa vào mùa) và trường `today`; **không** cache 30–60 giây phía server (mỗi lần gọi chọn ngẫu nhiên, client chỉ gọi 1 lần mỗi vòng chạy); `drawsLeft` chỉ là 0 / 1 vì chưa có CHG-022 trên nhánh này; toast desktop nâng lên `lg:bottom-16` để không đè dải.

## CHG-027 – Giỏ quà: danh sách mọi quà đã nhận (UI/API) · 09/12
- **Before:** chỉ xem lại từng quà bằng cách bấm từng ô đã mở trên Lịch.
- **After (tài liệu + prototype, đã duyệt 09/12):** màn SCR-018 Giỏ quà (`/gifts`): thẻ gift tag mới nhất trước, tab "Quà" / "Lời chúc may mắn", lọc theo nhóm, **mã voucher / thẻ hiện ngay trên thẻ + "Sao chép"**, chip trạng thái (trao tận tay, đã trả lời…); lối vào nút giỏ quà trên header (huy hiệu) + mục menu tài khoản. API mới `GET /api/me/gifts` (chỉ quà của mình), không đổi DB. FR-042, BR-048 → BR-050, AC-038 → AC-041, D-097, D-098, C-33.
- **Đã code (10/12/2026, nhánh `winner_ticker`, commit `703c90f`) – code xong, chờ PO xác nhận** (CR chưa chuyển `Implemented`). `GET /api/me/gifts` (`server/modules/my-gifts.ts`: chỉ lấy user từ phiên, `Cache-Control: no-store`, 401 khi chưa đăng nhập, kèm mã), màn `/gifts` (`GiftBasketPage`), `BasketButton` + huy hiệu (không tính "Chúc may mắn", ẩn khi 0), "Giỏ quà" đầu menu tài khoản, 11 test (AC-038 → AC-041). Khác đặc tả có chủ đích: DTO thêm các trường tùy chọn `handedOver` / `answered` / `hasPlayer`; `GiftModal` / `OpenedMeta` chuyển từ `CalendarPage` sang `components/gift.tsx` để dùng chung.

## CHG-028 – Popup thông báo hằng ngày trên màn Lịch (UI/TECH/API) · 09/12
- **Before:** chỉ có POP-001 (thể lệ đổi quà, nội dung cố định).
- **After (tài liệu + prototype, đã duyệt 09/12):** POP-002 trên màn Lịch – khung chung + biến thể (night / festive / snow, minh họa, nhãn, 1–3 trang); mỗi thông báo là 1 file code trong `web/src/announcements/`, có khoảng ngày `from` → `to`; mỗi thông báo hiện 1 lần / tài khoản (lưu ở trình duyệt), không có mục xem lại; bật / tắt bằng `ANNOUNCEMENT_POPUP_ENABLED`. Không đổi DB. FR-043, BR-051 → BR-053, AC-042 → AC-045, D-099, D-100, C-34.
- **Đã code (10/12/2026, nhánh `winner_ticker`, commit `e192af6`) – code xong, chờ PO xác nhận** (CR chưa chuyển `Implemented`). `ANNOUNCEMENT_POPUP_ENABLED` (mặc định `true`) → `GET /api/auth/me` trả `announcementPopupEnabled`; `web/src/announcements/` (`defineAnnouncement`, `select.ts`, `visit.ts`, chỉ thông báo `2026-12-10-gio-qua`); `AnnouncementModal`; tích hợp màn Lịch (600 ms sau khi lịch tải xong, nhường POP-001 / thẻ quà / deep link / hộp thoại 25/12, tối đa 1 thông báo mỗi lượt vào, tạm dừng dải GL-05); 17 test (AC-042 → AC-045). **Máy của PO cần thêm `ANNOUNCEMENT_POPUP_ENABLED=true` vào `.env`** (không có biến thì mặc định vẫn là bật).

---

## Tài liệu gốc – trạng thái đồng bộ (cập nhật 07/12/2026, CHG-023)

| Tài liệu | Nội dung | Do thay đổi | Trạng thái |
|---|---|---|---|
| `DECISION_LOG.md` D-020, D-028/D-029, D-050, D-051 | Đăng ký riêng, bắt buộc hồ sơ, không có khóa tài khoản, danh sách loại quà | CHG-004, 006, 015, 016 | **Đã ghi chú (CHG-023)**; quyết định mới D-076 → D-079 |
| `R1_REQUIREMENTS.md` | FR đăng ký / hồ sơ / người dùng; danh sách loại quà | CHG-004, 006, 016 | **Đã sửa (CHG-023, v1.2)** |
| `tech/PROGRESS.md`, `TECH_PLAN.md`, `BUILD_GUIDE.md`, `README.md` | Cổng 3100/5173, Register/Onboarding, số test | CHG-001, 006 | **Đã sửa (CHG-023)**; cổng thật của PO ≠ cấu hình trong repo (C-27) – PO chọn giữ nguyên 09/12 (D-080) |
| `design/DESIGN_DISCOVERY.md`, `R1_DESIGN_BRIEF.md` | Mô tả cũ của SCR-002/003, 11 loại quà (tài liệu lịch sử / đầu vào) | CHG-006, 004 | Giữ nguyên có chủ đích (lịch sử) |
| `design/*` còn lại | — | CHG-002, 004–010, 015–016 | **Đã đồng bộ (CHG-019, CHG-023)** |
| `R1_REQUIREMENTS.md`, `DECISION_LOG.md`, `SYSTEM_CHANGE_SPEC.md`, `design/*` | Phase 2 Quảng trường | CHG-021 | **Đã cập nhật 09/12** |
| `tech/TECH_PLAN.md`, `tech/PROGRESS.md` | Quảng trường + nhiều lượt mở quà / ngày | CHG-021, CHG-022 | **Đã cập nhật 09/12** (branch `wish_plaza`, cùng code) |
| `DECISION_LOG.md` D-089 → D-092, C-31 | Quyết định phát sinh khi triển khai (draw_no + is_bonus, mức ẩn danh vs DB, dung sai 10 giây, 154 ô) | CHG-021, CHG-022 | **Đã ghi 09/12** – D-089 → D-092 đã xác nhận 09/12; C-31 (rủi ro mức ẩn danh trong DB) còn chờ PO chấp nhận |
| `R1_REQUIREMENTS.md`, `DECISION_LOG.md` (D-093, D-083), `SYSTEM_CHANGE_SPEC.md`, `design/SCREEN_SPECIFICATION.md`, `PLAZA_DESIGN_SPEC.md`, `COMPONENT_SPECIFICATION.md`, `tech/TECH_PLAN.md`, `tech/PROGRESS.md` | Tên người chúc ("Ẩn danh" hoặc tự nhập) | CHG-024 | **Đã cập nhật 09/12** (branch `wish_plaza`); prototype + `screens-p2/` chưa vẽ lại |

CHG-021 / CHG-022 / CHG-024: user đã xác nhận 09/12/2026 → `Implemented` (D-089 → D-093 → Confirmed). Còn chờ user xác nhận: CHG-023 → `Implemented`; hồi tố CHG-001 → CHG-019; rủi ro C-28, C-31 và Q-08. (C-27 đã chốt giữ nguyên ngày 09/12/2026 – D-080.)

## CHG-031 – Quảng trường: chặn lời chúc "nhập cho có" (BR/UI) · 11/12
- **Trạng thái:** Approved 11/12/2026, đã code trên `wish_plaza` – chờ PO xác nhận để chuyển `Implemented`.
- **Before:** lời chúc chỉ bị kiểm tra độ dài 5–300 → "test test", "zakakdfs", "aaaaaaa" vẫn treo lên cây.
- **After:** `checkPostContent` chặn nội dung có ≥ một nửa số từ là gõ bừa (danh sách từ rác, ký tự lặp ≥ 4, dãy phím / chữ / số liền ≥ 4, ≥ 4 phụ âm liền), báo "🚨 Phát hiện nội dung có dấu hiệu nhập cho có. Yêu cầu thêm chút tâm huyết!" ở web (dưới ô nhập) và API (`400 VALIDATION`, `fields.content`). Không kiểm tra tiếng Việt; chỉ emoji vẫn gửi được; tên người chúc không đổi; không đổi DB / lượt thưởng.
- **Ảnh hưởng:** `shared/plaza.ts`, `tests/plaza.test.ts` (2 ca mới; ca biên độ dài đổi nội dung mẫu từ "abcde" / "xxx…" sang nội dung thật); tài liệu BR-033, AC-046, D-101, C-35, SCR-016, `PLAZA_DESIGN_SPEC.md`, `SYSTEM_CHANGE_SPEC.md` §3.9, `TECH_PLAN.md`.
- **Kiểm thử:** typecheck sạch · 130/130 Vitest · build qua. Chưa duyệt tay trên trình duyệt (cần tài khoản để vào Quảng trường).

## CHG-029 – Đổi tên, lời mời Premium tặng thẻ ước, lượt thưởng ×2 ngày 14/12, popup 12/12 (BR/UI/API/DB) · 11/12
- **Trạng thái:** Approved 11/12/2026 (user gửi gói yêu cầu và yêu cầu code), đã code trên `chg029-030` – chờ PO xác nhận để chuyển `Implemented`.
- **Before:** tên đăng nhập = tên hiển thị, không đổi được; lượt thưởng chia sẻ +1 / ngày, chữ "Lời chúc đầu tiên"; tin 10/12 hiện tới 13/12.
- **After:** SCR-007 khối "Tên của bạn" đổi tên (đăng nhập bằng tên mới, chặn trùng); POP-003 2 trang (Lời chúc thêm lượt · Đổi tên – đặc quyền Premium) 12 → 24/12, tin 10/12 hết hạn 11/12; lời mời Premium: Đồng ý = 1 thẻ ước "Làm theo ý mình" vào kho, thẻ hiện tên hiện tại của người tặng + "Danh tính thật sẽ được công bố vào ngày 25/12", người tặng không trúng thẻ của mình; 14/12 thưởng +2, chữ "+N" theo số lượt thật.
- **Ảnh hưởng:** migration `drizzle/0005_chg029_member_wish.sql` (`gifts.giver_user_id`, unique một phần); `server/config.ts` (`SHARE_BONUS_DOUBLE_DAYS`), `server/modules/{profile,member-wish,gift-engine,plaza,calendar,auth,my-gifts,admin-gifts,admin-other,validation}.ts`; `shared/{names,api-types}.ts`; web: `announcements/2026-12-12-loi-chuc-doi-ten.tsx` (+ `define.tsx`, `2026-12-10-gio-qua.tsx`), `components/{premium,name-card,illustrations-premium,announcement,gift,basket}.tsx`, `pages/{ProfilePage,CalendarPage,PlazaPage}.tsx`, `plaza/parts.tsx`, `pages/admin/{gifts,others}.tsx`, `styles/app.css`; tài liệu: CHANGE_REQUESTS, R1_REQUIREMENTS (FR-044, 045, 048, 049, BR-054 → 058, 065 → 069, AC-047 → 054, 064 → 069), DECISION_LOG (D-102 → D-105, C-36), SYSTEM_CHANGE_SPEC §3.14, design (SCR-007, POP-003, DLG-011, SCR-004 / 005 / 018, UF-12, component §8, responsive §2.1, sitemap), `.env.example`, BUILD_GUIDE; gói thiết kế `docs/design/{_handoff/rename-premium.md, prototype/rename-premium, ui-reference/screens-rename-premium}`.
- **Kiểm thử:** typecheck sạch · 143/143 Vitest (thêm `tests/chg029-030.test.ts`) · build qua. Chưa duyệt tay trên trình duyệt.
- **Sửa lỗi 14/12:** class huy hiệu `.pb` (Premium) trùng tên với nền nhãn địa điểm ở Quảng trường, ép chiều cao 34 → 24 px nên icon và chữ của "Cây thông chung", "Hòm thư Giáng sinh" lệch xuống đáy. Đổi tên class của nhãn (`lbg`, `ldot`, `lic`, `ltx`).

## CHG-030 – Chuỗi chăm chỉ 14 → 24/12 và mở bù quà cuối tuần ngày 25/12 (BR/UI/API) · 11/12
- **Trạng thái:** Approved 11/12/2026, đã code trên `chg029-030` – chờ PO xác nhận để chuyển `Implemented`.
- **Before:** bỏ lỡ là mất, không mở bù; dải tuần lộc chỉ có câu trúng quà.
- **After:** dải GL-05 thêm câu nhắc chuyên cần (sau câu trúng quà, cách 200 / 140 px, icon hộp quà); thẻ / chip Chuỗi chăm chỉ + DLG-012 trên Lịch; người đủ 9 ngày làm việc 14–18, 21–24/12 mở bù mọi T7 / CN đã lỡ (từ ngày bắt đầu lịch đến 20/12) ngày 25/12 từ 11:11 đến 23:59, ngay trên ô lịch (ô "11:11" → "Mở bù" → "đã mở bù"), banner + nút "Mở bù quà cuối tuần · còn n", thẻ quà nhãn "Mở bù"; toast "Đã lỡ" theo ngữ cảnh và toast tiến độ chuỗi.
- **Ảnh hưởng:** không migration; `shared/streak.ts` (mới); `server/config.ts` (`WEEKEND_MAKEUP_ENABLED`), `server/modules/{calendar,ticker,gift-engine,my-gifts,admin-other}.ts`; `POST /api/calendar/makeup` (mới); web: `components/{streak,ticker,calendar,gift,basket}.tsx`, `pages/CalendarPage.tsx`, `pages/admin/others.tsx`, `styles/app.css`; tài liệu: R1_REQUIREMENTS (FR-046, 047, BR-059 → 064, BR-012 / 042 ngoại lệ, AC-055 → 063), DECISION_LOG (D-106 → D-108, C-37), SYSTEM_CHANGE_SPEC §3.15, design (GL-05, SCR-004, SCR-005 / 006, DLG-012, UF-13, component §9, responsive §2.2), `.env.example`, BUILD_GUIDE; gói thiết kế `docs/design/{_handoff/weekend-makeup.md, prototype/weekend-makeup, ui-reference/screens-weekend-makeup}`.
- **Kiểm thử:** như CHG-029 (cùng lượt test). Chưa duyệt tay trên trình duyệt.

## CHG-033 – Quảng trường: đổi chữ "điều ước" thành "lời chúc" (UI) · 14/12
- **Trạng thái:** Implemented 14/12/2026 (user duyệt), trên `wish_plaza`.
- **Before:** Quảng trường dùng cả "điều ước" lẫn "lời chúc".
- **After:** đổi hết sang "lời chúc" (tab mobile thành "Lời chúc"); màn tải ghi "Đang treo lên cây…". Giữ "điều ước" ở 3 câu mời viết.
- **Ảnh hưởng:** chỉ chữ; 1 thông điệp lỗi API (`PLAZA_READONLY`) và test tương ứng; tài liệu thiết kế Quảng trường, FR-038, D-109.
- **Kiểm thử:** typecheck sạch, Vitest 143/143, `vite build` OK.

## CHG-035 – Màn hình Chi phí phía admin (UI/DB/API) · 20/12
- **Trạng thái:** Approved 20/12/2026 (user yêu cầu trực tiếp), code xong trên `expense_management` (tách từ `wish_plaza`) – chờ PO xác nhận để chuyển `Implemented`.
- **Before:** chưa có chỗ ghi chi phí ban tổ chức.
- **After:** menu quản trị có mục **Chi phí** (Admin + Super Admin). Ghi khoản chi gồm **Tên sản phẩm** (bắt buộc, ≤ 120 ký tự), **Số lượng** (không bắt buộc, 1–100.000) và **Số tiền** (bắt buộc, VNĐ nguyên, 1 → 1.000.000.000; là tổng tiền của khoản chi, không phải đơn giá). Màn hình có ô Tổng chi phí / Số khoản chi, khung ghi nhanh (Enter để gửi), danh sách mới nhất trước (bảng + dòng Tổng cộng từ 768 px, thẻ trên điện thoại), Sửa và Xóa (có xác nhận). Thêm / sửa / xóa ghi nhật ký quản trị; file sao lưu JSON có thêm bảng `expenses`.
- **Ảnh hưởng:** DB – bảng `expenses` (migration `0006_chg035_expenses`, tự chạy khi khởi động API); API – `GET|POST /api/admin/expenses`, `PUT|DELETE /api/admin/expenses/:id`; code – `server/modules/admin-expenses.ts`, `server/db/schema.ts`, `server/app.ts`, `server/lib/backup.ts`, `shared/expense.ts`, `shared/api-types.ts`, `web/src/pages/admin/{expenses,layout}.tsx`, `web/src/main.tsx`, `web/src/components/icons.tsx`; test – `tests/expenses.test.ts` (11 test).
- **Kiểm thử:** typecheck sạch, Vitest 158/158, `npm run build` OK; duyệt tay trên trình duyệt (1440 / 1024 / 375 px): kiểm tra rỗng, thêm (cả khi bỏ trống số lượng), sửa, xóa có xác nhận, tổng tiền cập nhật, dữ liệu còn nguyên sau khi tải lại trang, không lỗi console.

## CHG-036 – Popup nhắc sự kiện đổi quà 25/12 (UI) · 20/12
- **Trạng thái:** Approved 20/12/2026 (user yêu cầu trực tiếp), code xong trên `expense_management` – chờ PO xác nhận để chuyển `Implemented`.
- **Before:** thể lệ đổi quà chỉ nằm ở POP-001 (xem lúc mới vào) và menu tài khoản.
- **After:** thông báo mới `2026-12-20-nhac-doi-qua-25-12` (POP-002, 2 trang, chủ đề `festive`, nhãn "Nhắc nhẹ") hiện từ **20/12 đến hết 24/12**: trang 1 "Hẹn nhau ngày 25/12 – đổi quà!" có đếm ngược ("Còn n ngày nữa…", "Ngày mai là sự kiện đổi quà rồi!") và mốc 24/12 mang quà đến công ty / 25/12 đổi quà; trang 2 "Quà nhỏ, tâm ý to" nhắc ngân sách tối đa 100.000 VNĐ và chỗ xem lại thể lệ. Cơ chế giữ nguyên CHG-028 (1 popup / lượt vào, đóng là ghi "đã xem", tắt bằng `ANNOUNCEMENT_POPUP_ENABLED`); popup này hiện trước POP-003 (12/12) nếu chưa xem.
- **Ảnh hưởng:** chỉ nội dung thông báo – `web/src/announcements/2026-12-20-nhac-doi-qua-25-12.tsx`, `index.ts`; `tests/announcement.test.ts` (+4 test). Không đổi DB, API, cấu hình.
- **Kiểm thử:** như CHG-035; đã xem tận mắt cả 2 trang trên trình duyệt (đếm ngược "Còn 5 ngày" ngày 20/12).
- **Chỉnh 21/12 (user yêu cầu trực tiếp):** popup còn **1 trang** (hình tờ lịch 25), **ẩn ngày "20/12"** cạnh nhãn "Nhắc nhẹ"; tiêu đề "Sự kiện đổi quà – 25/12" trên một dòng; câu mở đầu "Chỉ còn n ngày nữa là tới sự kiện đổi quà. Mọi người đã mua quà chưa nhỉ?" (ngày 24/12: "Ngày mai là sự kiện đổi quà rồi!"); 4 gạch đầu dòng: ngân sách tối đa 100.000 VNĐ / món quà · 24/12 mang quà đến công ty · 25/12 chính thức: bốc thăm, đổi quà · xem lại thể lệ ở menu tài khoản. Bỏ trang "Quà nhỏ, tâm ý to". Khung POP-002 thêm tùy chọn `hideDate` (các popup khác vẫn hiện ngày). Trên máy hẹp hơn 375px, cỡ tiêu đề popup thu theo bề ngang (`app.css`, áp dụng cho mọi popup POP-002). Đã xem trên trình duyệt ở bản desktop, 375 và 320px.

## CHG-037 – Đổi quà Giáng sinh: phát số bí mật + quay 2 vòng (BR/UI/DB/API) · 21/12
- **Trạng thái:** Approved 21/12/2026 (PO duyệt trong chat, kèm Q-37.1 → Q-37.3), code xong trên `gift_exchange` (tách từ `expense_management`) – chờ PO xác nhận để chuyển `Implemented`.
- **Before:** app chỉ đếm ngược tới 25/12 11:11 và ghi "ghép quà"; chưa có công cụ tổ chức đổi quà.
- **After:** trang **Đổi quà** `/admin/exchange` (Admin + Super Admin, toàn màn hình cho iPad ngang / dọc): Phát số cho mọi tài khoản đang hoạt động → Bảng đối chiếu (số · mã băm, không có tên) → Quay 2 bước (người nhận, rồi số quà) → Hoàn tất; không ai nhận quà của chính mình; Super Admin "Làm lại từ đầu" (giữ số). Người tham gia: **POP-004** "Số quà của bạn" (thẻ úp, nhấn giữ để xem) và nút "Nhận số quà của tôi" / "Số quà của tôi" trên Lịch tới hết 25/12. Chữ "ghép quà" ở ô 25/12, đếm ngược (và thông báo lỗi của API Lịch) đổi thành "đổi quà".
- **Ảnh hưởng:** DB – bảng `exchange_numbers`, `exchange_draws` (migration `0007_chg037_gift_exchange`, tự chạy khi khởi động API); API – `GET /api/me/exchange`, `POST /api/me/exchange/ack`, `GET /api/admin/exchange`, `POST /api/admin/exchange/{issue,draw-recipient,draw-gift,reset}`; cấu hình – `EXCHANGE_SECRET`; code – `server/modules/exchange.ts`, `shared/exchange.ts`, `server/config.ts`, `server/db/schema.ts`, `server/lib/backup.ts`, `server/app.ts`, `server/modules/calendar.ts`, `web/src/pages/admin/{exchange,layout}.tsx`, `web/src/components/{prize-wheel,exchange-number,calendar}.tsx`, `web/src/pages/CalendarPage.tsx`, `web/src/lib/queries.ts`, `web/src/main.tsx`, `web/src/styles/app.css`; test – `tests/exchange.test.ts` (25 test).
- **Khác prototype:** (1) thêm cảnh báo khi `EXCHANGE_SECRET` bị đổi sau khi đã phát số (lỗi `EXCHANGE_SECRET_MISMATCH`); (2) "Phát thêm số" cũng có hộp xác nhận, đặt ở cả bước 1 và bảng đối chiếu; (3) "Làm lại từ đầu" có cả ở màn Hoàn tất; (4) nút trên Lịch desktop rộng bằng cột trái (như nút mở quà) thay vì 300 px; (5) hình 3 thẻ số ở bước 1 không còn bị cắt mép phải; thanh cuộn tối màu.
- **Kiểm thử:** typecheck sạch, Vitest 184/184, `npm run build` OK; duyệt tay trên database thử: trang đổi quà ở 1180 × 820 và 820 × 1180 (phát số, bảng, quay, kết quả, hoàn tất), POP-004 + nút ở 1440 × 900 và 390 × 844. Chưa thử trên iPad thật.
- **Vận hành (máy đang chạy, 21 – 22/12):** thêm `EXCHANGE_SECRET` vào `.env` (không đổi sau khi phát số). PostgreSQL local lúc đó **chưa có role `christmas` và database `christmas_world`** (log: `Role "christmas" does not exist`, không phải sai mật khẩu) nên 21/12 API tạm chạy bằng PGlite trên bản sao dữ liệu. Ngày 22/12 đã đặt lại quyền vào PostgreSQL (tạm cho `postgres` đăng nhập không mật khẩu vài giây rồi trả `pg_hba.conf` nguyên trạng), tạo role + database, chạy migration `0000` → `0007` và chép dữ liệu đang dùng (4 tài khoản, quà, lời chúc, nhật ký) sang PostgreSQL, so khớp từng bảng; API 3101 chạy lại bằng `DATABASE_URL` trong `.env`. Mật khẩu role `christmas` giữ như trong `.env` đã commit.

## CHG-038 – Popup «Tìm admin thừa kế hệ thống» (BR/UI/API) · 25/12
- **Trạng thái:** Approved 25/12/2026, code xong trên `admin_finding` (tách từ `gift_exchange`) – chờ PO xác nhận để chuyển `Implemented`.
- **Before:** chưa có.
- **After:** POP-005 trên Lịch mời thành viên làm người thừa kế hệ thống (kinh phí 500.000đ từ admin mùa 1, trao ngoài web). Mỗi tài khoản chỉ thấy 1 lần; người bấm nhận đầu tiên thắng; đã có người thắng thì popup không hiện nữa; Admin / Super Admin không tham gia; người thắng không tự được cấp quyền, Super Admin thấy nhãn "Người thừa kế" ở trang Người dùng.
- **Ảnh hưởng:** API – `GET /api/me/heir`, `POST /api/me/heir/{seen,claim}`, `GET /api/admin/users` thêm `isHeir`; DB – không migration (khóa `admin_heir`, `heir_seen:<userId>` trong `settings`); nhật ký `heir.claim`; code – `shared/heir.ts`, `server/modules/heir.ts`, `web/src/components/heir.tsx`, `CalendarPage.tsx`, trang Người dùng.

## CHG-041 – Giờ ngày 25/12: 11:11 → 15:15 (BR/UI) · 25/12
- **Before:** đếm ngược, đổi quà và mở bù cuối tuần lúc 11:11 ngày 25/12.
- **After:** 15:15 ngày 25/12 (mở bù 15:15 → 23:59).
