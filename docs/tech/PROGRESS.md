# Christmas World – Tiến độ phát triển (cho phiên làm việc kế tiếp)

> File này để một phiên Claude Code mới (không có lịch sử chat) đọc và làm tiếp. **Cập nhật sau mỗi mốc.**
> **Đọc trước:** `../../CLAUDE.md` (quy trình Change Management + **cổng cố định**), `../CHANGE_REQUESTS.md`, `../CHANGELOG.md`.
> Đọc kèm: `TECH_PLAN.md` (kiến trúc, quyết định stack), `BUILD_GUIDE.md`, `../R1_REQUIREMENTS.md`, `../SYSTEM_CHANGE_SPEC.md` (hệ thống sau CHG-001 → CHG-019), `../design/SCREEN_SPECIFICATION.md`, `../design/COMPONENT_SPECIFICATION.md`, `../design/DESIGN_SYSTEM.md`, ảnh tham chiếu hiện hành `../design/ui-reference/screens-r1.1/*.png` (ảnh cũ `screens/*.html` chỉ dùng cho màn không đổi).

Cập nhật lần cuối: 09/12/2026 (CHG-024 – tên người chúc – trên branch `wish_plaza`) · 09/12/2026 (CHG-021 / CHG-022 triển khai trên `wish_plaza`) · trước đó 07/12/2026 (CHG-023)

## Trạng thái: R1 đã code xong toàn bộ màn Must + Should (01/12) và đã chỉnh theo CHG-001 → CHG-019 (01 – 03/12) – chờ diễn tập / triển khai trên máy chủ sự kiện

- Nhánh làm việc: **`wish_plaza`** (tách từ `develop` tại `abc72db`) – **đã có code CHG-021 (Quảng trường + lượt thưởng chia sẻ), CHG-022 (nhiều lượt mở quà / ngày) và CHG-024 (người chúc chọn "Ẩn danh" hoặc nhập tên)**; **user đã xác nhận 09/12/2026 → ba CR này `Implemented`**; đã push `origin/wish_plaza` (`85f2664`), **chưa gộp `develop`**. `develop` = `abc72db` + tài liệu gộp CHG-020 → CHG-023, `main` dừng ở `f943728`.
- Kiểm tra 09/12/2026 trên `wish_plaza` (sau CHG-024): `npm run typecheck` sạch, `npm test` **85/85** qua (7 file: `auth`, `calendar`, `admin`, `db`, `multi-draw`, `plaza`, `plaza-scene`), `npm run build` qua (Quảng trường là chunk lazy riêng). Trên `develop` (07/12): 38/38.
- **Chạy `wish_plaza`:** `.env` của repo **không đổi**; cấu hình mới đọc lúc khởi động – `DAILY_DRAW_LIMIT` (1–10, mặc định 1) và `SHARE_BONUS_DRAWS_PER_DAY` (0–1, mặc định 1; 0 = tắt thưởng) – xem `.env.example`. Server tự chạy migration `0003` và `0004` khi khởi động (DB PGlite đang commit trong `data/` chưa được migrate; backup trước khi chạy trên dữ liệu thật). Xem trang Quảng trường: `/plaza` (mobile: thanh tab dưới). Thử cửa sổ ngày bằng `FAKE_NOW` (01 → 24/12 gửi được, từ 25/12 chỉ xem, trước 01/12 chưa mở).
- Mốc go-live 06/12 đã qua; chưa có thông tin máy chủ sự kiện (Decision Log C-26). Tạo tài khoản mới đang **đóng** trên máy của PO (`SIGNUP_OPEN=false`, D-077).
- **Cảnh báo lệch (C-27):** tài liệu / `CLAUDE.md` nói API **3101**, web **5180**, PostgreSQL local; nhưng `.env`, `vite.config.ts`, `.claude/launch.json` trong repo vẫn là 3100 / 5173 / PGlite. **PO chọn giữ nguyên (09/12/2026, D-080)**: không sửa cấu hình trong repo, repo chỉ là bản mã nguồn; **không đổi cổng** (`CLAUDE.md`).

## Quy ước
- **Mọi thay đổi BR / UI / Tech / DB / API đi qua `CHANGE_REQUESTS.md` (CHG-XXX), chờ user xác nhận rồi mới sửa tài liệu gốc / code** (D-057, `CLAUDE.md`). Số CHG kế tiếp: CHG-027 (CHG-025 / CHG-026 ở nhánh `develop`). Không tự đánh dấu `Approved` / `Implemented`.
- Cổng cố định: API **3101** (`PORT` trong `.env`), web **5180** (`npx vite --port 5180 --host`); cổng bị chiếm thì tắt tiến trình chiếm, không đổi cổng (D-059). Khi restart kiểm tra `http://localhost:3101/api/auth/me` và `http://localhost:5180/`.
- Stack: Node ≥ 24 + TypeScript · Fastify 5 · Drizzle ORM · PostgreSQL (DATABASE_URL) hoặc PGlite (mặc định trong repo, `data/pglite`) · React 19 + Vite 8 + React Router 7 + TanStack Query 5 + Tailwind 4.
- Một package ở thư mục gốc: `server/` · `shared/` · `web/` (Vite root) · `drizzle/` (5 migration; `0003`, `0004` chỉ có trên `wish_plaza`) · `seed/` · `tests/` · `scripts/`.
- Git: remote `origin` = https://github.com/hienpt1710jp-lab/ChristmasWorld.git (**phải private**), nhánh `main` và `develop`. Theo yêu cầu user, repo commit cả `.env` (cấu hình dev) và `data/` (PGlite demo + ảnh) – chỉ commit `data/` khi đã dừng server. `node_modules/`, `dist/` vẫn ignore. Chỉ commit / push khi user yêu cầu. `.gitattributes` ép LF, `data/**` là nhị phân.
- Chữ hiển thị tiếng Việt theo microcopy `SCREEN_SPECIFICATION.md`.
- Sửa schema → `npm run db:generate` (không sửa migration đã phát hành): `0001` thêm `gifts.solution`, `0002` thêm `users.deactivated_at`, `0003` (CHG-021 / CHG-022) thêm bảng `posts` + `daily_opens.draw_no` / `is_bonus` và đổi unique thành `(user_id, day, draw_no)`, `0004` (CHG-024) thêm `posts.signature` (nullable).
- `.env` được ưu tiên hơn biến môi trường cùng tên (`dotenv override`) – vì công cụ preview đặt `PORT=5173`.
- `.env` trong repo (dev): `PORT=3100`, **không** đặt `FAKE_NOW` (01/12 user yêu cầu chạy theo giờ thật của máy chủ; tính năng FAKE_NOW vẫn còn trong code cho dev/test, bị bỏ qua khi production), không có `DATABASE_URL` và `SIGNUP_OPEN` (mặc định `true`), mật khẩu test `SUPER_ADMIN_PASSWORD` / `DEMO_PASSWORD`. DB PGlite trong repo đã chạy `npm run seed-demo` (Super Admin `santa`, demo `minhanh`, `thuha`, 11 quà); đã xóa 9 lượt mở demo tạo lúc giả lập giờ, còn 1 lượt của `Hien` ngày 08/12 (C-24). `seed-demo` chỉ tạo lượt mở cho các ngày **trước hôm nay** theo đồng hồ hệ thống.
- **Môi trường thật của PO (theo `CHANGELOG.md`, không nằm trong repo):** PostgreSQL local `christmas_world` / user `christmas` (CHG-001); LAN `http://192.168.1.9:5180`; 142 câu "Chúc may mắn" (CHG-003, `npm run seed-luck`); tài khoản `Test`, `Hien` đã xóa cứng và kết quả bốc 01/12 đã reset (CHG-012); backup `data/backup-20261203/` (CHG-013); `data/music/` có file nhạc (CHG-002).
- Preview: cấu hình `christmas-world` ở `.claude/launch.json` trong repo hiện trỏ cổng 5173 (lệch với cổng cố định – C-27); chạy `npm run dev`.

## Đã xong
- [x] Tài liệu: `TECH_PLAN.md`, `BUILD_GUIDE.md`, `README.md`, `scripts/start-server.ps1` (tự khởi động lại).
- [x] Backend: auth/session/guard, **đăng nhập = đăng ký** (`POST /api/auth/login` → `{user, created}`), hồ sơ tùy chọn + ảnh sharp, đổi mật khẩu, **tắt / bật tài khoản** (`POST /api/admin/users/:id/active`), lịch + lõi mở quà (`server/modules/gift-engine.ts`), admin quà / câu trả lời / ai trúng / người dùng / cài đặt, **tải file nhạc** (`POST /api/admin/uploads/gift-audio`), nhạc nền, sao lưu 03:00, nhật ký, CLI (`migrate`, `backup`, `reset-admin`, `seed-luck`, `seed-demo`).
- [x] Test Vitest **38 ca** (AC-001 → AC-016, AC-020 → AC-023, BR-018 đồng thời, EC-03, phân quyền, DQ-01/02/05, tạm đóng tạo tài khoản, tắt / bật tài khoản, câu đố có đáp án, upload mp3, mở lại DB PGlite lấy từ git clone).
- [x] Sửa lỗi: `data/pglite` lấy từ `git clone` thiếu 14 thư mục rỗng nên không mở được → `openDatabase()` tự tạo lại (`server/db/client.ts`, test `tests/db.test.ts`).
- [x] 01 – 03/12 (PO, nhánh `develop`): CHG-001 → CHG-019 – môi trường local, nhạc tự phát, kho "Chúc may mắn", loại "Quà tặng", popup trước đăng nhập, đăng nhập = đăng ký, câu đố có đáp án, bài hát phát mp3, tồn kho / trọng số, tắt tài khoản, quy tắc Change Management, đồng bộ design (xem `CHANGELOG.md`, `SYSTEM_CHANGE_SPEC.md`). Đang **chờ user xác nhận hồi tố**.
- [x] 07/12 – CHG-023 (tài liệu): `R1_REQUIREMENTS.md` v1.2 (FR-001/002/003/007/009 viết lại, FR-029 → FR-033, BR-003/005/008/009, BR-030 → BR-032, UC-001/002/009/010, AC-020 → AC-023), `DECISION_LOG.md` D-060 → D-079 + C-24 → C-27, design (`SCREEN_SPECIFICATION` ghi chú bản dựng, `RESPONSIVE_SPECIFICATION`, `SITEMAP`, `DESIGN_OVERVIEW`, `DESIGN_VALIDATION_REPORT` mục 6), `TECH_PLAN` v1.2, `BUILD_GUIDE` v1.2, `README`. Tracker Excel v6 **không** cập nhật (dừng ở D-056).
- [x] Frontend: Đăng nhập / Tạo tài khoản (SCR-001 + DLG-001; **SCR-002 Đăng ký và SCR-003 Hoàn thiện hồ sơ đã bỏ**), Lịch (SCR-004 + overlay SCR-005/006 + OVL-001 + DLG-003 + đếm ngược + tự làm mới 00:00), Cài đặt tài khoản (SCR-007), Lỗi (SCR-014), POP-001 (trước đăng nhập), nhạc nền GL-04, Admin shell + Kho quà (SCR-008 + DLG-008) + Form quà có xem trước (SCR-009; loại Quà tặng, đáp án, tải file nhạc) + Câu trả lời (SCR-010) + Ai trúng gì có "Đã trao"/Hoàn tác (SCR-011) + Người dùng (SCR-012 + DLG-004/005/009 tắt / bật) + Cài đặt (SCR-013 + DLG-006).
- [x] Đã kiểm tra trên trình duyệt (01 – 03/12): login 390/1440, POP-001, lịch 390/1440, mở quà, kho quà, thêm quà voucher có mã, ai trúng gì, người dùng, cài đặt; ảnh `screens-r1.1/` chụp từ bản chạy 03/12.
- [x] `npm run build` + `node dist/server/index.js` phục vụ SPA + API + font + ảnh ô lịch.
- [x] 09/12 – **CHG-022 (branch `wish_plaza`)**: `DAILY_DRAW_LIMIT` / `SHARE_BONUS_DRAWS_PER_DAY`, `daily_opens.draw_no` + `is_bonus`, mở quà nhiều lượt trong 1 transaction (`DAILY_LIMIT_REACHED`, idempotent theo `drawNo`), Lịch "Còn N lượt" / "×N" / "Mở tiếp", thẻ quà "Lượt i / N", Ai trúng gì mỗi lượt một dòng; `tests/multi-draw.test.ts` (13).
- [x] 09/12 – **CHG-021 (branch `wish_plaza`)**: bảng `posts`, API `/api/plaza/*` (ẩn danh, 5–300 ký tự, 01 → 24/12, +1 lượt / ngày idempotent), trang `/plaza` (cảnh isometric port từ prototype, engine + React, Bộ sưu tập, thư chia sẻ, chỉ xem từ 25/12), tab điều hướng desktop + mobile, banner ở Lịch; `tests/plaza.test.ts` (20), `tests/plaza-scene.test.ts` (9). Quyết định phát sinh: D-089 → D-092, rủi ro C-31. Đã duyệt tay trên trình duyệt desktop + mobile 375; **chưa đo hiệu năng trên điện thoại thật** (T-13).
- [x] 09/12 – **CHG-024 (branch `wish_plaza`)**: người chúc chọn "Ẩn danh" (mặc định, không nhớ lựa chọn lần trước) hoặc "Hiện tên" + tên tự nhập ≤ 30 ký tự cho từng bài – `posts.signature` (migration `0004`), `checkSignature` / `signatureLabel` (`shared/plaza.ts`), `POST /api/plaza/posts` nhận `signature`, `PostDto.signature`, sao lưu có `signature` nhưng vẫn không có `author_user_id`; form SCR-016 khối "Người chúc" + xem trước "Sẽ hiện: «Tên»", tên hiện ở thẻ đọc / xem nhanh / Bộ sưu tập / thẻ thành công, Bộ sưu tập tìm cả theo tên. `tests/plaza.test.ts` 25 ca (+5). Quyết định D-093 (sửa một phần D-083), C-28 mở rộng. Đã duyệt tay desktop + mobile 375; `ui-reference/screens-p2/` và prototype **chưa vẽ lại** (còn "Ẩn danh" cố định).

## Khác biệt có chủ đích so với tài liệu gốc 1.0
- Tên đăng nhập 2–30 ký tự = tên hiển thị (design 1.0 ghi 3–30; D-070, D-076).
- `gift_codes.seq`: mã nhập trước cấp trước.
- Nhạc nền: file ở `data/music/`, không nằm trong repo; chưa có file → nút nhạc tự ẩn.
- Chi tiết các chỗ khác: cuối `design/SCREEN_SPECIFICATION.md` và `SYSTEM_CHANGE_SPEC.md`.

## Việc tiếp theo (đề xuất)
1. [x] **Code CHG-021 + CHG-022** trên nhánh `wish_plaza` – xong 09/12 (xem "Đã xong"). 4 điểm rà soát đã được dev xử lý và ghi D-089 → D-092 / C-31 (cờ `is_bonus` + `draw_no`, mức ẩn danh vs backup, Q-22.2 chỉ dung sai 10 giây, bảng `posts`).
   - [x] **User đã xác nhận (09/12/2026):** CHG-021 / CHG-022 / CHG-024 → `Implemented`; D-089 → D-093 → Confirmed; `wish_plaza` đã push lên origin.
   - [ ] **Còn chờ user**: chấp nhận rủi ro C-31 (mức ẩn danh trong DB) và C-28 (tên tự nhập có thể mạo danh); Q-08 (quan hệ với R2 cũ); duyệt **gộp `wish_plaza` vào `develop`** (chưa làm).
   - [ ] **Đo hiệu năng cảnh Quảng trường trên 1–2 điện thoại thật** (T-13); kiểm `prefers-reduced-motion` bằng trình duyệt thật; thử `DAILY_DRAW_LIMIT=2` / `3` trên máy chạy thật (cần restart sau khi đổi `.env`).
   - [ ] Trước khi chạy trên dữ liệu thật: backup `data/` / `pg_dump` (migration `0003` đổi unique index của `daily_opens`; `0004` chỉ thêm cột nullable) và bổ sung quà nếu tăng số lượt (C-29).
2. [x] C-27 (repo lệch môi trường thật): PO chọn **giữ nguyên** 09/12/2026 (D-080) – không cần CR.
3. [ ] **Chờ user xác nhận**: CHG-023 (→ `Implemented`), hồi tố CHG-001 → CHG-019, D-070 → D-072, D-076 → D-079.
4. [ ] Chưa kiểm tra trực quan / chưa có test giao diện: nút Tắt / Bật tài khoản, Cài đặt tài khoản bản mới, popup trước đăng nhập, tự phát nhạc, Answers, form quà meme (upload ảnh), mobile admin (drawer + danh sách thẻ), 768px, OVL-001 (trình duyệt preview bật reduced-motion).
5. [ ] Playwright E2E cho luồng đăng nhập (tạo tài khoản) → mở quà → admin (TECH_PLAN mục 7).
6. [ ] Diễn tập cài trên máy chủ sự kiện theo `BUILD_GUIDE.md` với PostgreSQL 17 thật.
7. [ ] Lệnh khôi phục từ bản sao lưu JSON / `pg_dump` (hiện JSON chỉ có xuất) và lệnh chuyển dữ liệu PGlite → PostgreSQL (C-25).
8. [ ] Trọng số quà tĩnh, lệch dần so với tồn kho – cân nhắc tự động hóa (T-11, chưa làm).
9. [ ] R2 (Cây giáng sinh + Gửi thư) sau khi BA Vòng 5 xong – xem TECH_PLAN mục 6.
10. [ ] Máy chủ sự kiện đã chạy chưa (C-26) · lượt mở 08/12 của `Hien` trong DB PGlite của repo (C-24).
