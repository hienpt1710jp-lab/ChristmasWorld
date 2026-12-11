# Christmas World – Kế hoạch Công nghệ dài hạn

| | |
|---|---|
| Phiên bản | 1.3 – 09/12/2026 (CHG-021 / CHG-022: nhiều lượt mở quà + Quảng trường, **trên branch `wish_plaza`**, user xác nhận 09/12/2026; v1.2: 07/12/2026 CHG-023; v1.1: cập nhật theo bản dựng R1; v1.0: 30/11/2026) · đã đồng bộ với CHG-001 → CHG-019 và CHG-021 / CHG-022 (`../CHANGELOG.md`). Các mục ghi "(CHG-021)" / "(CHG-022)" chỉ có trên `wish_plaza`, chưa vào `develop` |
| Phạm vi | R1 (Tài khoản + Lịch + Admin quà online) → R2 (Cây giáng sinh + Gửi thư) → R3 (Ghép quà 11:11 ngày 25/12) → Phase 2 (Quả cầu ký ức) → Phase 3 (Time Capsule) |
| Đầu vào | `R1_REQUIREMENTS.md` v1.2 · `DECISION_LOG.md` (D-001 → D-093) · bộ `design/` (A3 Đêm Advent, DQ-01 → DQ-08; Quảng trường: `design/PLAZA_DESIGN_SPEC.md` + prototype `design/prototype/christmas-plaza.html`) |
| Hướng dẫn build | [`BUILD_GUIDE.md`](BUILD_GUIDE.md) |

Ký hiệu trạng thái: **Chốt** = đã áp dụng trong code · **Đề xuất** = hướng đi cho release sau, cần PO xác nhận khi tới lúc.

---

## 1. Bối cảnh và ràng buộc kỹ thuật

| Ràng buộc | Nguồn | Hệ quả kỹ thuật |
|---|---|---|
| Chạy trên 1 máy chủ trong LAN, < 20 người | D-002, D-009 | Một tiến trình duy nhất là đủ; không cần cân bằng tải, cache phân tán hay hàng đợi |
| Chạy 24/7 từ go-live đến 25/12, mất ngày là mất quà | NFR-007, D-053 | Phải tự khởi động lại khi lỗi / khi máy khởi động; sao lưu hằng ngày (NFR-005) |
| Go-live R1 ≤ 06/12/2026 | D-026 | Ưu tiên stack ít "phụ tùng", cài được trong vài phút trên máy bất kỳ |
| Giờ Việt Nam UTC+7 quyết định ô nào mở | BR-011, NFR-003 | Mọi phép tính ngày làm **phía máy chủ** bằng một `clock` duy nhất |
| Không có Internet bắt buộc | DB-03, GL-04 | Font, icon, minh họa, nhạc đóng gói cùng app; không gọi CDN |
| Quà có giá trị (voucher, mã thẻ) | BR-018, BR-022, BR-026 | Mở quà phải nguyên tử (transaction + khóa), không phát trùng / vượt số lượng |
| Máy dev hiện tại: Windows 10, Node 26, PostgreSQL 17; **không có PHP, Composer, Docker** | Kiểm tra máy 30/11 | Chọn stack chỉ cần Node.js (+ PostgreSQL tùy chọn) |

## 2. Quyết định stack (ADR-001)

Đề xuất trước đây (ChatGPT): Laravel + Inertia + React + PostgreSQL + Reverb + Docker – chỉ là đề xuất, chưa bao giờ được chốt. Quyết định dưới đây ghi là **D-060** trong Decision Log, trạng thái *Confirmed (ngầm định)*: đã triển khai và đẩy lên GitHub từ 01/12, chưa có xác nhận bằng văn bản.

**Quyết định: TypeScript toàn phần trên Node.js.**

| Lớp | Công nghệ | Lý do |
|---|---|---|
| Runtime | Node.js ≥ 24 LTS | Đã có trên máy; một runtime cho cả frontend build lẫn server |
| Backend | **Fastify 5** + Zod 4 | Nhanh, nhẹ, plugin chuẩn cho cookie / multipart / static; dễ thêm WebSocket/SSE cho R2–R3 |
| ORM / migration | **Drizzle ORM** + drizzle-kit | SQL rõ ràng, transaction + `FOR UPDATE` cho mở quà, một schema chạy được trên cả 2 driver dưới |
| CSDL khuyến nghị cho sự kiện 24/7 | **PostgreSQL 17** (`DATABASE_URL`) | Bền vững, `pg_dump` sao lưu, xem DB bằng pgAdmin khi app đang chạy. Máy chạy thật của PO đã dùng PostgreSQL local, DB `christmas_world`, user `christmas` (CHG-001, D-075). Repo không chứa `DATABASE_URL` – mỗi máy tự đặt trong `.env` |
| CSDL mặc định trong repo | **PGlite** (PostgreSQL biên dịch WASM, chạy trong tiến trình Node, lưu ở `data/pglite`) | Cùng phương ngữ PostgreSQL → cùng migration; build ở máy khác không cần cài PostgreSQL; test chạy trên DB in-memory. `DATABASE_URL` để trống thì app tự chọn PGlite. DB trong repo (`data/pglite`) và DB PostgreSQL của PO là hai DB riêng, không đồng bộ (C-27); chuyển dữ liệu từ PGlite sang PostgreSQL cần lệnh chưa có (C-25) |
| Frontend | **React 19 + Vite + React Router 7 + TanStack Query 5** | SPA → nhạc nền phát liên tục khi chuyển màn (GL-04); overlay thẻ quà có deep link `/?day=08` |
| Style | **Tailwind CSS 4** + CSS variables của Design System | Token `DESIGN_SYSTEM.md` map thẳng sang `@theme` |
| Font | `@fontsource/*` (Dancing Script, Caveat Brush, Be Vietnam Pro) | Tự host `.woff2` (DB-03) |
| Ảnh | **sharp** | Cắt vuông giữa + thu nhỏ avatar, xóa EXIF (BR-006) |
| Mật khẩu | `node:crypto` scrypt | Không cần native module; hash có salt (BR-002) |
| Test | **Vitest** (+ `fastify.inject` + PGlite in-memory) | Test nghiệp vụ mở quà, phân quyền, đồng thời mà không cần DB ngoài |

**Vì sao không Laravel:** máy hiện tại không có PHP/Composer/Docker; dự án song song (`chua-nom`) của bạn cũng là Node/TypeScript nên tooling quen thuộc; Laravel cần thêm Reverb (tiến trình riêng) cho realtime R2, còn Fastify làm WebSocket/SSE trong cùng tiến trình. Đổi lại: mất các tiện ích "có sẵn" của Laravel (auth scaffolding, queue) – với < 20 người dùng, phần tự viết rất nhỏ.

**Vì sao không Next.js** (như `chua-nom`): app cần một tiến trình dài hạn có job hẹn giờ (sao lưu 03:00, ghép quà 11:11), WebSocket cho R2–R3 và trạng thái trong bộ nhớ (rate limit). Server Fastify thuần đơn giản hơn custom server của Next.

## 3. Kiến trúc

Modular monolith – **một tiến trình Node** phục vụ cả API lẫn giao diện đã build.

```
 Điện thoại / Laptop (trình duyệt, cùng Wi-Fi LAN)
              │  HTTP :3000 (http://<IP-máy-chủ>:3000)
              ▼
 ┌──────────────── Node.js (Fastify) ────────────────┐
 │  /            → SPA React (dist/web, fallback)    │
 │  /api/*       → module: auth · profile · calendar │
 │                 admin(gifts, answers, winners,    │
 │                 users, settings) · music          │
 │  /uploads/*   → ảnh avatar / ảnh quà (data/)      │
 │  /music/*     → file nhạc BTC cung cấp (data/)    │
 │  jobs         → sao lưu 03:00 · (R3) ghép 11:11   │
 │  clock        → giờ VN UTC+7 duy nhất cho toàn app│
 └───────────────┬───────────────────────────────────┘
                 ▼
     PostgreSQL 17  (hoặc PGlite tại data/pglite)
```

### 3.1 Cấu trúc thư mục

```
christmas-world/
├─ server/                 Backend (Fastify)
│  ├─ index.ts             Điểm chạy: migrate → seed Super Admin → listen → jobs
│  ├─ app.ts               buildApp() – dùng chung cho server và test
│  ├─ cli.ts               migrate · backup · reset-admin · seed-demo
│  ├─ config.ts            Đọc .env (Zod)
│  ├─ db/                  schema.ts · client.ts (pg | PGlite; tự tạo lại thư mục rỗng của data/pglite)
│  ├─ lib/                 clock · password · auth (phiên, guard vai trò) · images · multipart ·
│  │                       audit · backup · settings · seed · demo · http · paths
│  └─ modules/             auth · profile · validation · calendar · gift-engine · admin-gifts ·
│                          admin-other (câu trả lời · ai trúng gì · người dùng · cài đặt) · music ·
│                          plaza (CHG-021: bài Quảng trường + lượt thưởng)
├─ shared/                 Code dùng chung client + server
│  ├─ tags.ts              17 tag (Phụ lục A)
│  ├─ gift-types.ts        12 loại quà (D-020, D-079) + quy tắc trường bắt buộc
│  ├─ calendar.ts          Ngày VN, trạng thái ô, đếm ngược, pha Quảng trường (`plazaPhase`)
│  ├─ plaza.ts             Hằng số + kiểm tra nội dung bài (5–300 ký tự, chống nhập cho có – CHG-031) + `slotOfIndex` (CHG-021)
│  └─ api-types.ts         Kiểu dữ liệu trả về của API
├─ web/                    Frontend (Vite root)
│  ├─ index.html
│  ├─ public/tiles/        24 motif SVG ô lịch (đã bỏ metadata)
│  └─ src/                 main.tsx · app shell · pages/ (+ PlazaPage) · components/ · lib/ · styles/ ·
│                          plaza/ (CHG-021: scene · engine · fx · parts · plaza.css)
├─ drizzle/                File migration SQL (drizzle-kit generate)
├─ tests/                  Vitest
├─ scripts/                build-server.mjs …
├─ data/                   pglite/ · uploads/ · backups/ · music/ · logs/ (đang commit theo D-074)
├─ docs/                   BA + design + tech
└─ .env                    cấu hình máy chủ (đang commit theo D-074 – repo phải để private)
```

## 4. Mô hình dữ liệu

### 4.1 R1 (Chốt)

| Bảng | Cột chính | Ràng buộc / ghi chú |
|---|---|---|
| `users` | id (uuid) · username · username_lower · password_hash · display_name (= username từ CHG-006) · avatar_path · interest_tags (text[]) · interest_note · role (`participant` / `admin` / `super_admin`) · notice_seen_version · created_at · deactivated_at (null = đang hoạt động – CHG-016) | `username_lower` UNIQUE (BR-001). ROLE-01: vai trò là thuộc tính của tài khoản tham gia |
| `sessions` | id (sha256 token) · user_id · expires_at · last_seen_at · user_agent | Cookie httpOnly 120 ngày (FR-004); đổi / đặt lại mật khẩu → xóa phiên khác |
| `settings` | key · value (jsonb) · updated_at · updated_by | `calendar_start_day` = số nguyên 1 – 24 (FR-028, D-065); chưa có dòng này = chưa đặt ngày bắt đầu |
| `gifts` | id · type (12 loại) · title · content · solution (đáp án câu đố, null được – CHG-008) · url · image_path · delivery (`code` / `hand` / null) · quantity_limit (null = không giới hạn) · issued_count · weight (≥ 1) · status (`visible` / `hidden`) · created_by | Hết = `quantity_limit IS NOT NULL AND issued_count >= quantity_limit` (BR-014). Quà "hiện mã": số lượng = số mã chưa cấp (BR-026) |
| `gift_codes` | id · seq · gift_id · code · assigned_to · assigned_at | UNIQUE (gift_id, code); `seq` = thứ tự nhập (mã nhập trước cấp trước); cấp bằng `FOR UPDATE SKIP LOCKED` |
| `daily_opens` | id · user_id · day (`YYYY-MM-DD`) · **draw_no** · **is_bonus** · gift_id · snapshot (jsonb) · code · answer · answered_at · answer_edited · opened_at · delivered_at · delivered_by | **UNIQUE (user_id, day, draw_no)** (BR-010, BR-018; CHG-022 – R1 là `(user_id, day)`, dữ liệu cũ `draw_no = 1`). `draw_no` = lượt 1..N liên tục trong ngày; `is_bonus` = lượt vượt `DAILY_DRAW_LIMIT` (lượt thưởng chia sẻ, D-089). `snapshot` = nội dung quà lúc trúng (BR-019). `delivered_*` cho DQ-01 |
| `posts` (CHG-021, CHG-024) | id (uuid) · content · ornament_shape (`bauble` / `star` / `sock` / `bell` / `letter`) · ornament_color (0–3) · **signature** (text, nullable – tên người chúc tự nhập, null = ẩn danh; CHG-024, migration `0004`) · created_at · **author_user_id** (nullable, FK `users` ON DELETE SET NULL) · **bonus_day** (`YYYY-MM-DD` hoặc null) | Chỉ `content`, dạng, màu, `signature`, `created_at` được trả ra ngoài (`signature` là thông tin công khai do người viết tự chọn, không gắn với tài khoản). `author_user_id` + `bonus_day` **chỉ được ghi ở bài nhận lượt thưởng** (các bài khác NULL) để chống trùng: UNIQUE một phần `(author_user_id, bonus_day) WHERE bonus_day IS NOT NULL`; không ra API, log, audit, file sao lưu (D-090, C-31). Chỉ mục `(created_at, id)` cho phân trang con trỏ |
| `audit_logs` | id · actor_id · action · target_type · target_id · detail (jsonb) · created_at | DATA-01. Các `action`: `gift.create` · `gift.update` · `gift.hide` · `gift.show` · `gift.delete` · `user.reset_password` · `user.grant_admin` · `user.revoke_admin` · `user.deactivate` · `user.activate` · `settings.start_day` · `winner.delivered` · `winner.undelivered` · `demo.opens_cleared` (dọn dữ liệu 01/12) |

### 4.2 Mở rộng dự kiến (Đề xuất)

| Release | Bảng mới | Ghi chú |
|---|---|---|
| R2 – Cây giáng sinh | `physical_gifts` (người góp, mô tả, tag[], trạng thái nộp, mã dán quà) · `wishes` (user, nội dung, tag[]) | Điều ước chỉ chủ sở hữu + Super Admin xem (D-022); nội dung công khai ẩn danh tách khỏi `author_id` (C-20) · **Xem xét thay đổi spec (PO 09/12/2026):** giữ lại, chờ quyết định quan hệ với Quảng trường (CHG-021) – Quảng trường đã chọn ẩn danh không lưu người viết; Q-08 / C-30 |
| R2 – Gửi thư | `letters` (sender_id, recipient_id, nội dung, ẩn danh?, đã đọc) · `letter_threads` nếu là chat 2 chiều | `sender_id` không bao giờ trả về API cho người nhận / Admin (D-024). Cân nhắc mã hóa cột `sender_id` bằng khóa chỉ Super Admin có (C-21) |
| R3 – Ghép quà | `matching_runs` (thời điểm, seed, tham số, trạng thái) · `matches` (run_id, physical_gift_id, recipient_id, score) | Lưu seed + tham số để chạy lại / giải thích kết quả |
| Phase 2 | `memory_quizzes`, `memory_media` | Video lưu `data/media`, phát bằng HTTP Range |
| Phase 3 | `time_capsules` (ciphertext, iv, unlock_at) | AES-256-GCM; khóa mở theo `unlock_at` (C-6 còn mở) |

## 5. Các cơ chế kỹ thuật cốt lõi (R1 – Chốt)

### 5.1 Thời gian (BR-011, EC-03)

- Một module `server/lib/clock.ts` là nguồn giờ duy nhất. Việt Nam không có giờ mùa hè → ngày VN = `UTC + 7h`, không phụ thuộc múi giờ của máy chủ.
- **Ngày được tính tại thời điểm request đến**, trước mọi truy vấn DB (EC-03: bấm 23:59:59 mà lưu sau 00:00 vẫn tính ngày cũ). Client gửi kèm `day` đã bấm; server chấp nhận ngày hôm trước nếu request đến trong 10 giây đầu ngày mới.
- `FAKE_NOW` (chỉ khi `NODE_ENV≠production`): giả lập "bây giờ" để test lịch trước tháng 12; giờ vẫn chạy tiếp từ mốc đó. **Từ 01/12 `.env` dev không đặt `FAKE_NOW` nữa** (D-073) – app chạy theo giờ thật của máy chủ; chỉ thêm lại khi cần thử lịch, và nhớ dọn lượt mở tạo lúc giả lập.
- Frontend không tự tính trạng thái ô; nhận `serverNow` từ API, tính độ lệch đồng hồ để chạy đếm ngược 11:11 (DQ-04) và tự làm mới lúc 00:00.

### 5.2 Mở quà (UC-004, BR-010 → BR-019, BR-026)

Trong **một transaction**:

1. `SELECT … FROM users WHERE id = $me FOR UPDATE` – tuần tự hóa các lần mở của cùng một người (2 tab / 2 thiết bị – BR-018).
2. **Ngân sách lượt (CHG-022):** tổng lượt hôm nay = `DAILY_DRAW_LIMIT` (lượt cơ bản, 1–10, mặc định 1) + lượt thưởng đã nhận (bài đầu tiên trong ngày VN, `posts.bonus_day`, tối đa `SHARE_BONUS_DRAWS_PER_DAY`, 0–1). Cả hai đọc từ `.env` lúc khởi động. Client xin lượt `drawNo` → đã có `daily_opens (me, day, drawNo)` thì **trả lại kết quả cũ** (idempotent, AC-004, AC-012); không gửi `drawNo` = lượt kế tiếp (riêng khi mỗi ngày chỉ 1 lượt thì bấm lại chỉ xem lại quà như R1). Hết lượt → `400 DAILY_LIMIT_REACHED`; xin lượt không phải lượt kế tiếp → `400 DRAW_OUT_OF_ORDER`. Lượt cơ bản dùng trước, lượt thưởng sau; `is_bonus = drawNo > DAILY_DRAW_LIMIT`. Lượt không dùng không cộng dồn sang hôm sau. Dung sai 10 giây sau 00:00 (xem 5.1) chỉ cho **tối đa 1 lượt** (BR-042, D-091).
3. Lấy quà hợp lệ: `status = visible`, còn số lượng, khóa `FOR UPDATE`; loại thẻ "Làm theo ý mình" nếu người này đã có (BR-015).
4. Random có trọng số: `P = weight / Σweight` (BR-017) bằng `crypto.randomInt`.
5. Quà "hiện mã": lấy 1 mã chưa cấp `FOR UPDATE SKIP LOCKED`, gán cho người trúng (BR-026). Không còn mã → quà coi như hết, chọn lại.
6. Tăng `issued_count`; ghi `daily_opens` (kèm `draw_no`, `is_bonus`) với `snapshot` nội dung (BR-019). Mỗi lượt là một lần random độc lập; thẻ "Làm theo ý mình" vẫn tối đa 1 / người trên mọi lượt (BR-015).
7. Không còn quà hợp lệ → snapshot "Chúc may mắn lần sau!" (gift_id null) và cờ "Kho hết" cho Admin (BR-016); với nhiều lượt, chỉ lượt đó nhận quà dự phòng, các lượt đã mở giữ nguyên.

Ràng buộc `UNIQUE (user_id, day, draw_no)` là lưới an toàn cuối cùng.

**API Lịch / mở quà (CHG-022):** `GET /api/calendar` trả thêm `drawLimitToday`, `drawsUsedToday`, `drawsLeftToday`, `bonusDrawsToday`, `bonusAvailable` và `draws` (số quà đã mở) cho từng ô; mở quà trả `drawNo`, `isBonus`, `drawsTotal` + trạng thái lượt; kết quả một ngày trả `opens[]` (giữ `open` = lượt 1 để tương thích R1); câu trả lời của câu đố gắn theo `drawNo`; `/api/admin/winners` mỗi lượt một dòng. Khi `DAILY_DRAW_LIMIT=1` và `SHARE_BONUS_DRAWS_PER_DAY=0` mọi hành vi giống R1.

### 5.3 Tài khoản, phiên, phân quyền

- Mật khẩu: scrypt (N=16384, r=8, p=1, salt 16 byte), so sánh `timingSafeEqual`. Tối thiểu 6 ký tự (BR-002).
- Phiên: token 32 byte ngẫu nhiên trong cookie `cw_session` (httpOnly, SameSite=Lax); DB chỉ lưu SHA-256 của token.
- Chống CSRF: SameSite=Lax + kiểm tra header `Origin` khớp `Host` cho mọi request thay đổi dữ liệu.
- Chống dò mật khẩu: giới hạn 10 lần sai / 10 phút theo IP + tên đăng nhập (trong bộ nhớ).
- **Đăng nhập = đăng ký (CHG-006, CHG-015):** `POST /api/auth/login` nhận `{username, password}` và trả `{user, created}`. Tên đã có → kiểm tra mật khẩu (sai → `401 INVALID_CREDENTIALS`). Tên chưa có và `SIGNUP_OPEN=true` → tạo `participant` với `display_name = username`; `SIGNUP_OPEN=false` → `403 SIGNUP_CLOSED`. Hai người tạo cùng tên cùng lúc → UNIQUE `username_lower` trả `409 USERNAME_TAKEN`. `GET /api/auth/me` trả thêm `signupOpen`. Không còn API đăng ký / onboarding.
- **Tắt tài khoản (CHG-016):** `POST /api/admin/users/:id/active` `{active}` (Super Admin). Tắt = đặt `users.deactivated_at` và xóa mọi phiên của người đó **trong cùng transaction**; đăng nhập trả `403 ACCOUNT_DEACTIVATED`; cookie cũ vô hiệu vì kiểm tra `deactivated_at` ở bước tải phiên. Không xóa dữ liệu; ghi audit `user.deactivate` / `user.activate`.
- Guard theo vai trò: `requireUser` · `requireAdmin` · `requireSuperAdmin`. Không còn rào "Super Admin phải hoàn thiện hồ sơ" (BR-008 đã bỏ).
- Che dữ liệu theo vai trò **ở server** (không dựa vào UI): mã voucher `****1234` với Admin (BR-022); câu trả lời không kèm tên với Admin (BR-024); `/api/admin/winners`, `/users`, `/settings` chỉ Super Admin (BR-020).

### 5.4 Ảnh

- Nhận JPG/PNG ≤ 5 MB (kiểm tra cả MIME lẫn chữ ký file bằng sharp), xoay theo EXIF, cắt vuông giữa, 512 × 512, xuất WebP, bỏ metadata (BR-006). Ảnh quà meme: thu nhỏ cạnh dài ≤ 1600.
- Lưu `data/uploads/{avatars,gifts}/<uuid>.webp`, phục vụ tại `/uploads/...` với cache dài hạn (tên file không đổi nội dung).
- **Nhạc của quà "Bài hát" (CHG-009):** `POST /api/admin/uploads/gift-audio` nhận MP3 / OGG / M4A / WAV ≤ 20 MB, kiểm tra theo **nội dung file** (không theo đuôi), lưu `data/uploads/songs/` (URL `/uploads/songs/…`). Giới hạn multipart chung nâng lên 25 MB (`server/app.ts`); riêng ảnh vẫn ≤ 5 MB. Web phát bằng `<audio>` khi URL có đuôi nhạc hoặc nằm trong `/uploads/songs/`, đồng thời tạm dừng nhạc nền (BR-032).
- **Câu đố (CHG-008):** cột `gifts.solution`; đáp án được lưu trong `snapshot` của lượt mở (BR-019) và API chỉ trả `solution` khi người chơi đã trả lời hoặc hết hạn trả lời (nếu không trả `null`).

### 5.5 Nhạc nền (GL-04)

- BTC thả file `.mp3`/`.ogg` có giấy phép vào `data/music/` – **không cần build lại**. API `/api/music` trả danh sách; chưa có file → ẩn nút nhạc.
- Một `<audio>` trong app shell; mặc định bật, phát ở thao tác đầu tiên; lưu lựa chọn `localStorage`; âm lượng 40 %, fade in/out.

### 5.6 Sao lưu & nhật ký (NFR-005, DATA-01)

- Job trong app lúc 03:00 (giờ VN) và khi gọi `npm run backup`: xuất toàn bộ bảng ra `data/backups/backup-YYYYMMDD-HHmm.json.gz`, giữ 30 bản. Chạy được với cả PostgreSQL lẫn PGlite.
- Với PostgreSQL nên thêm `pg_dump` theo lịch Windows Task Scheduler (hướng dẫn trong `BUILD_GUIDE.md`). Thư mục `data/uploads` sao lưu bằng sao chép file.
- `audit_logs` ghi mọi thao tác quản trị; chưa có màn xem ở R1 (D-063).
- **Chưa có lệnh nhập lại** bản sao lưu JSON (chỉ xuất) – khôi phục thật dùng `pg_restore` (PostgreSQL) hoặc chép lại thư mục `data/` (PGlite). Xem C-25.

### 5.7 Dữ liệu nằm trong git (D-074, D-075)

- Repo GitHub **private** `hienpt1710jp-lab/ChristmasWorld` chứa cả `.env` và `data/` (DB PGlite + ảnh) để mang nguyên trạng sang máy khác; `node_modules/` và `dist/` không commit (`npm ci` + `npm run build` sinh lại). `.gitattributes` đánh dấu `data/**` là nhị phân.
- Git không lưu thư mục rỗng nên bản clone thiếu 14 thư mục PostgreSQL cần có (`pg_notify`, `pg_tblspc`, `pg_wal/summaries`…) và PGlite báo "failed to initialize properly". `openDatabase()` (`server/db/client.ts`) tạo lại các thư mục này trước khi mở DB nếu đã có `PG_VERSION`; có test `tests/db.test.ts`.
- Chỉ commit `data/` khi **đã dừng server**; chỉ một tiến trình được mở `data/pglite` tại một thời điểm.
- `.env` trong repo là cấu hình dev (`NODE_ENV=development`, cổng 3100, không có `DATABASE_URL` / `SIGNUP_OPEN`). Trên máy chủ sự kiện phải sửa theo `BUILD_GUIDE.md` mục 4.
- **Lệch giữa repo và máy của PO (C-27):** theo `CLAUDE.md` / CHG-001 / CHG-017 máy của PO chạy API **3101**, web **5180** (tuyệt đối không đổi), PostgreSQL local và `SIGNUP_OPEN=false`; các giá trị này chưa nằm trong `.env`, `vite.config.ts`, `.claude/launch.json` của repo (vẫn 3100 / 5173). `data/backup-20261203/` (CHG-013) và `data/music/` cũng không nằm trong repo. Đổi cấu hình repo cần Change Request riêng.

### 5.8 Quảng trường Giáng sinh (CHG-021 – branch `wish_plaza`)

**Server** (`server/modules/plaza.ts`, `shared/plaza.ts`):
- `GET /api/plaza/state` → `{serverNow, today, phase (before | open | readonly), canPost, bonusEnabled, bonusClaimedToday, bonusAvailable}`; `GET /api/plaza/posts?cursor=` → `{posts[], nextCursor, total}` mới nhất trước (phân trang con trỏ theo `(created_at, id)`); `POST /api/plaza/posts` `{content, signature?}` → `{post, bonusGranted, bonusClaimedToday}` (`signature` tùy chọn, CHG-024). Chỉ cần đăng nhập, không có vai trò đặc biệt, **không có API sửa / xóa / ẩn bài** (D-084, D-085).
- Nội dung: bỏ khoảng trắng đầu / cuối, 5–300 ký tự Unicode, không phải nội dung "nhập cho có" (CHG-031: `isLowEffortContent` – từ rác, ký tự lặp ≥ 4, dãy phím / chữ liền ≥ 4, ≥ 4 phụ âm liền; chặn khi ≥ một nửa số từ) (`checkPostContent`, lỗi `VALIDATION` kèm thông báo thân thiện; dùng chung web + server). Dạng (5) và màu (0–3) vật trang trí do server chọn bằng `crypto.randomInt` (BR-038).
- Tên người chúc (CHG-024, D-093): `checkSignature` (`shared/plaza.ts`, dùng chung web + server) – bỏ khoảng trắng đầu / cuối, tab → khoảng trắng, gộp khoảng trắng liền nhau, tối đa `SIGNATURE_MAX = 30` ký tự Unicode (emoji tính 1), không xuống dòng / ký tự điều khiển / U+2028 / U+2029; trống hoặc `null` → `signature = null` (ẩn danh). Sai → `400 VALIDATION` với `fields.signature` (kèm thông báo thân thiện). Zod chỉ chặn thô: chuỗi ≤ 200 ký tự hoặc null / bỏ trống. Client cũ không gửi `signature` vẫn được (= ẩn danh).
- Cửa sổ giờ VN: trước 01/12 `403 PLAZA_CLOSED`; 01 → 24/12 gửi được; từ 25/12 `403 PLAZA_READONLY` (đọc vẫn được). Mọi so sánh ngày qua `lib/clock` (`FAKE_NOW` để test).
- Lượt thưởng: trong cùng transaction với việc chèn bài, khóa dòng `users`; nếu chưa có bài nào của người này với `bonus_day` = hôm nay (giờ VN) và `SHARE_BONUS_DRAWS_PER_DAY > 0` thì bài này mang `author_user_id` + `bonus_day` và tính +1 lượt (5.2); bài khác không gắn tài khoản. Unique một phần `(author_user_id, bonus_day)` là lưới an toàn: 2 tab gửi cùng lúc chỉ +1. Lượt thưởng được cấp theo ngày VN, không phụ thuộc đã mở quà hay trạng thái Lịch.
- Ẩn danh / tài khoản không lộ: DTO chọn từng trường (`id, content, shape, color, signature, createdAt`); không có **tài khoản** người viết ở API, trang quản trị, nhật ký, file sao lưu (`server/lib/backup.ts` chọn từng cột của `posts`) – xem D-090 / C-31.

**Web** (`web/src/pages/PlazaPage.tsx` + `web/src/plaza/`), route `/plaza` tải lazy (chunk riêng ≈ 89 KB JS + 29 KB CSS, không làm nặng bundle Lịch):
- *Kiến trúc lai:* cảnh isometric là **`PlazaEngine`** (`engine.ts`) thao tác trực tiếp trên SVG dựng sẵn (`scene.ts` – chuỗi SVG thuần, import được trong Node để test): camera bám theo, click-to-walk (A* trên lưới), WASD, D-pad mobile, canvas tuyết, DOM-diff vật trang trí. Mọi thẻ / hộp thoại (Prompt, thư, thẻ thành công, nhãn quà, Bộ sưu tập, màn tải / lỗi) là **component React** (`parts.tsx`). Engine ↔ React qua `EngineHandlers`; className gốc của `.plaza` là hằng, engine chỉ đổi qua `classList`.
- *Dữ liệu:* TanStack Query (`usePlazaState`, `usePlazaPosts` – `useInfiniteQuery`, 200 bài / trang). Sau khi gửi bài: cập nhật cache (thêm bài đầu, `total + 1`, `bonusClaimedToday`) và vô hiệu hóa `calendar` để banner / lượt thưởng ở Lịch cập nhật.
- *Ô treo vật trang trí:* 154 ô (112 cây chính + 42 cây thông nhỏ – D-092). Bài thứ k (0 = cũ nhất) ở ô `k mod 154` (`slotOfIndex`) nên không nhảy chỗ khi có bài mới; cây chỉ hiện 154 bài mới nhất, mọi bài đọc được ở Bộ sưu tập (BR-038).
- *Điều hướng:* header tab "Lịch Advent · Quảng trường" (≥ 720px); thanh tab dưới (< 720px) "Lịch Advent · Quảng trường · Điều ước" (`/plaza?collection=1` mở Bộ sưu tập); banner ở Lịch khi `bonusAvailable`.
- *Giữ cờ prototype TẮT:* Ghế ký ức, Góc quà, quầy ca cao chỉ là hình trang trí (không điểm tương tác, `LOCS` chỉ còn Cây thông chung và Hòm thư); cột chỉ đường ẩn; không có nút nổi "Viết lời chúc"; không còn bộ chuyển "Trạng thái thiết kế" và dữ liệu mẫu.
- *Trợ năng / chuyển động:* `prefers-reduced-motion`: tuyết đứng yên, tắt nhấp nháy ánh sáng, bỏ hiệu ứng bay lên cây, camera nhảy thẳng thay vì trượt; mọi thao tác trên cảnh có đường thay thế bằng nút (panel Địa điểm, hàng "Đi nhanh tới", Bộ sưu tập); phím E / Esc; nhãn ARIA cho cảnh.
- *Nháp & trạng thái cục bộ:* nháp thư lưu `localStorage` (`cw-plaza-draft`), thẻ chào chỉ hiện lần đầu (`cw-plaza-welcomed`).
- CSS của prototype nằm ở `plaza.css`; quy tắc chung (reset phần tử) đặt trong `@layer base` để không đè tiện ích Tailwind.

## 6. Lộ trình kỹ thuật theo release

### R1 – trễ nhất 06/12/2026 (code xong 01/12; chờ triển khai máy chủ sự kiện – C-26)

| Nhóm | Hạng mục | Ưu tiên |
|---|---|---|
| Nền tảng | Khung dự án, DB + migration, clock, session, upload ảnh, font tự host, Design System → Tailwind | M |
| Tài khoản | Đăng nhập = đăng ký (tự tạo tài khoản, đóng / mở bằng `SIGNUP_OPEN`), ghi nhớ, đăng xuất, đặt lại mật khẩu (SA), tắt / bật tài khoản (SA) | M |
| Lịch | Lưới 25 ô 6 trạng thái, mở quà nguyên tử, 12 loại thẻ quà, hiện mã, ô trả lời, ô 25/12 + đếm ngược, xem lại quà (DQ-06 → M) | M |
| Quản trị | Kho quà (thêm/sửa/ẩn/xóa khi chưa ai trúng, trọng số + % ước tính, danh sách mã), ai trúng gì (SA), cài đặt ngày bắt đầu | M |
| Should | Cài đặt tài khoản (ảnh, sở thích tùy chọn) + đổi mật khẩu, cấp/thu Admin, câu trả lời, thống kê đã phát/còn lại, nhật ký, "Đã trao" (DQ-01) | S |
| Khác | POP-001 thể lệ (trước đăng nhập), nhạc nền tự phát, loại quà "Quà tặng" + câu đố có đáp án + phát mp3, sao lưu hằng ngày, trang lỗi | S |
| Vận hành | Cài lên máy chủ LAN, IP tĩnh, mở firewall, chạy như dịch vụ, diễn tập sao lưu/khôi phục | M |

### R2 – Cây giáng sinh + Gửi thư (Đề xuất – chờ BA Vòng 5)

- **Điều hướng:** header → bottom tab bar 3 mục trên mobile (SITEMAP 5.1).
- **Cây giáng sinh:** góp quà vật lý (mô tả, tag, ảnh tùy chọn) + điều ước; trang cây hiển thị hộp quà/điều ước **ẩn danh**; API tách nội dung công khai và `author_id` (C-20, C-23 – nhắc người dùng không viết quá cụ thể). — **Xem xét thay đổi spec (PO 09/12/2026):** giữ lại, chờ quyết định quan hệ với Quảng trường (CHG-021) – Quảng trường đã chọn ẩn danh không lưu người viết; Q-08 / C-30
- **Gửi thư / chat ẩn danh:** realtime bằng **Server-Sent Events** (đủ cho < 20 người, không cần thư viện) hoặc `@fastify/websocket` nếu cần chat 2 chiều; lưu `sender_id` nhưng không bao giờ trả cho người nhận / Admin (D-024). Câu hỏi C-21 (chặn / báo cáo tin khó chịu) cần chốt trước khi code.
- **Khóa dữ liệu trước ghép:** trạng thái `locked_at` cho quà vật lý / điều ước theo hạn chót (C-19).

### R3 – Ghép quà 11:11 ngày 25/12 (Đề xuất)

- **Bài toán:** bipartite có trọng số "quà vật lý ↔ người nhận", mỗi quà 1 người, mỗi người 1 quà, **không nhận quà của chính mình** (D-038), tối đa tổng độ tương thích (D-036, D-042).
- **Điểm tương thích (D-043):** `score = α · Jaccard(tag quà, tag sở thích ∪ tag điều ước) + β · keyword(mô tả quà, điều ước + mô tả sở thích)`; keyword = chuẩn hóa tiếng Việt (bỏ dấu, lowercase, bỏ stop-word) rồi đếm từ chung có trọng số. α, β chốt ở BA R3 (mặc định α = 0.7, β = 0.3). Thêm nhiễu nhỏ có seed để "càng hợp càng dễ" mà vẫn bất ngờ.
- **Thuật toán:** Hungarian O(n³) – với n < 20 chạy < 1 ms; cạnh tự-tặng = −∞. Lưu `seed`, tham số, ma trận điểm để giải thích / chạy lại.
- **Lịch chạy:** job đúng 11:11:00 (giờ VN) trong tiến trình; chạy thử (dry-run) cho Super Admin trước; nếu máy chủ tắt lúc 11:11 → chạy ngay khi khởi động lại (idempotent theo `matching_runs`).
- **Công bố:** ô 25/12 + đếm ngược chuyển sang "Đến giờ ghép quà!" rồi hiện kết quả; đẩy realtime qua SSE. C-11 (bí mật người tặng vs trao trực tiếp) → đề xuất mã dán trên quà.

### Phase 2 – Quả cầu ký ức · Phase 3 – Time Capsule (Đề xuất)

- Quiz + video: lưu file trong `data/media`, phát bằng `@fastify/static` (hỗ trợ Range). Video 15/12 cần dung lượng ổ đĩa – kiểm tra trước.
- Time Capsule: mã hóa AES-256-GCM phía server, khóa trong `.env`; mở theo `unlock_at`. C-6 (mở 25/12/2027 nhưng chỉ dùng Noel 2026) cần chốt: có giữ máy chủ/DB đến 2027 không, hay xuất file thư gửi từng người.

## 7. Chất lượng & kiểm thử

| Lớp | Công cụ | Phạm vi |
|---|---|---|
| Unit | Vitest | Ngày VN, trạng thái ô, random trọng số, che mã, kiểm tra loại quà |
| API / tích hợp | Vitest + `app.inject` + PGlite in-memory | Toàn bộ AC-001 → AC-023, đồng thời (mở song song 2 request), phân quyền Admin / SA |
| Kiểm tra giao diện | Trình duyệt (390 / 768 / 1440) | Đối chiếu `design/ui-reference`, reduced-motion, bàn phím |
| E2E (R2+) | Playwright | Luồng đăng ký → mở quà → admin |
| Typecheck | `tsc --noEmit` | Toàn repo (server + web + shared) |

Quy ước: mỗi BR / AC quan trọng có ít nhất 1 test tên chứa mã (VD `AC-012`).

Hiện có **38 test** ở 4 file (`auth`, `calendar`, `admin`, `db`) trên nhánh `develop`; trên `wish_plaza` (CHG-021 / CHG-022 / CHG-024) có **85 test** ở 7 file – thêm `multi-draw` (13: nhiều lượt / ngày, AC-029, AC-031), `plaza` (25: AC-024 → AC-028, AC-030, tài khoản không lộ, tên người chúc AC-026 / AC-032 / AC-033, cửa sổ 01 → 24/12, đồng thời) và `plaza-scene` (9: 154 ô, vị trí ổn định, vật trang trí). Chạy bằng `npm test`; typecheck bằng `npm run typecheck` (kiểm tra 09/12/2026 trên `wish_plaza` sau CHG-024: typecheck sạch, 85/85 qua, ~1 phút; `npm run build` qua). Giao diện Quảng trường chưa có test tự động ngoài `plaza-scene` – đã duyệt tay trên trình duyệt (desktop + mobile 375).

## 8. Vận hành trong sự kiện

| Việc | Cách làm |
|---|---|
| Máy chủ | 1 máy Windows/Linux luôn bật, **IP tĩnh** trong LAN, tắt chế độ ngủ |
| Truy cập | `http://<IP>:3000` (hoặc đặt tên miền nội bộ / file hosts); mở port trong firewall |
| Tự khởi động | Windows: Task Scheduler "At startup" chạy `scripts/start-server.ps1` (tự khởi động lại khi crash) – xem `BUILD_GUIDE.md` |
| Sao lưu | JSON tự động 03:00 + `pg_dump` hằng ngày; chép `data/` sang ổ khác mỗi tuần |
| Theo dõi | Log ra `data/logs/server.log` (pino của Fastify); `/api/health` để kiểm tra nhanh |
| Sự cố | Mất điện / crash: tự khởi động lại; mất DB: khôi phục bản `pg_dump` gần nhất; quên mật khẩu Super Admin: `npm run reset-admin` |

## 9. Rủi ro kỹ thuật

| # | Rủi ro | Mức | Giảm thiểu |
|---|---|---|---|
| T-01 | Máy chủ tắt/ngủ → cả công ty mất quà ngày đó (D-053) | Cao | Tắt sleep, tự khởi động, UPS nếu có, kiểm tra `/api/health` mỗi sáng |
| T-02 | Đồng hồ máy chủ sai giờ → mở sai ngày | Cao | Bật đồng bộ giờ Windows; trang Cài đặt hiển thị giờ máy chủ |
| T-03 | Phát trùng / vượt mã voucher | Cao | Transaction + khóa hàng + UNIQUE; test đồng thời |
| T-04 | Trình duyệt chặn tự phát nhạc | Thấp | Phát ở thao tác đầu tiên (GL-04) |
| T-05 | Repo mặc định chạy trên PGlite (D-075), chưa được kiểm chứng 24/7; máy của PO dùng PostgreSQL local | Trung bình | Dùng PostgreSQL 17 cho máy chủ sự kiện (cần lệnh chuyển dữ liệu – C-25), hoặc giữ PGlite nhưng chép `data/` hằng ngày và chỉ chạy 1 tiến trình |
| T-06 | IP máy chủ đổi (DHCP) → link cũ hỏng | Trung bình | Đặt IP tĩnh / DHCP reservation trên router |
| T-07 | ~~Tài liệu BA chưa cập nhật DQ-01 → DQ-08 (V-02)~~ | Đã đóng 07/12 | `R1_REQUIREMENTS.md` v1.2 + `DECISION_LOG.md` D-060 → D-079 |
| T-08 | Repo GitHub chứa `.env` và `data/` (mật khẩu, tài khoản, hash mật khẩu, ảnh đại diện) | Cao | Giữ repo private, không thêm người lạ; đổi mật khẩu Super Admin trước khi chạy thật; cân nhắc bỏ `.env` / `data/` khỏi git khi vào sự kiện |
| T-09 | `data/pglite` bị hỏng khi commit lúc server đang chạy hoặc 2 tiến trình cùng mở | Trung bình | Dừng server trước khi commit; thư mục rỗng được tạo lại tự động (`tests/db.test.ts`) |
| T-10 | Repo lệch với máy thật của PO: cổng 3100 / 5173, PGlite, `SIGNUP_OPEN` mặc định `true` so với 3101 / 5180, PostgreSQL, `false` (C-27) | Trung bình | PO chọn giữ nguyên 09/12/2026 (D-080): chấp nhận lệch, chỉ ghi trong tài liệu; không đổi cổng (`CLAUDE.md`); không commit `DATABASE_URL` thật |
| T-11 | Trọng số quà là giá trị tĩnh do admin đặt, không tự cập nhật theo tồn kho → lệch dần so với số còn lại (CHG-011, `SYSTEM_CHANGE_SPEC.md` mục 3.8) | Trung bình | Admin chỉnh lại khi cần; cân nhắc tự động hóa (chưa làm) |
| T-12 | `SIGNUP_OPEN=true`: gõ nhầm tên khi đăng nhập sẽ tạo tài khoản mới; người khác có thể giữ trước tên của bạn | Thấp | Đóng tạo tài khoản khi đã đủ người (D-077); Super Admin tắt tài khoản thừa hoặc đặt lại mật khẩu (D-078) |
| T-13 | Cảnh Quảng trường nặng với điện thoại tầm trung (SVG isometric ~0,5 MB, 154 vật trang trí, tuyết canvas, bộ lọc / blur) – chưa đo khung hình trên máy thật (môi trường kiểm tra chỉ đạt ~2 fps ở cả trang Lịch) | Trung bình | `prefers-reduced-motion` giảm chuyển động; mọi thao tác có đường thay thế bằng nút (Địa điểm, Bộ sưu tập); route lazy nên không ảnh hưởng Lịch. Đo trên 1–2 điện thoại thật trước khi mở cho mọi người; nếu giật: giảm số bóng / blur, tắt tuyết trên màn hẹp |
| T-14 | Bảo vệ **tài khoản** người viết bài Quảng trường chỉ ở API / quản trị / sao lưu; bài nhận lượt thưởng vẫn gắn `author_user_id` trong DB (D-090, C-31). Tên hiển thị tự nhập (CHG-024) là text tự do không xác thực → có thể mạo danh / phản cảm, không gỡ được (C-28) | Thấp | Chờ PO chấp nhận; muốn tuyệt đối thì tách bảng lượt thưởng (CR mới). Repo phải luôn private (T-08), nhất là khi `data/pglite` đã migrate bị commit |
| T-15 | `DAILY_DRAW_LIMIT` > 1 và lượt thưởng làm kho quà cạn nhanh (C-29) | Trung bình | BTC bổ sung quà (CHG-011); hết kho thì lượt đó nhận quà dự phòng; đặt `DAILY_DRAW_LIMIT=1` / `SHARE_BONUS_DRAWS_PER_DAY=0` + restart để giảm ngay |

## 10. Việc cần PO / BTC quyết hoặc cung cấp

1. **File nhạc** có giấy phép (CC0 / royalty-free) cho GL-04 → thả vào `data/music/`.
2. **Máy chủ sự kiện**: máy nào, IP nào, ai giữ chìa khóa phòng.
3. **Ngày go-live** thực tế → Super Admin đặt trong Cài đặt (01 → 24/12).
4. Xác nhận ADR-001 (đổi stack sang Node/TypeScript): đã ghi là D-060 *Confirmed (ngầm định)* – xác nhận hoặc sửa lại.
5. ~~BA cập nhật DQ-01 → DQ-08~~ – xong 07/12 (`R1_REQUIREMENTS.md` v1.2, D-061 → D-079).
6. **Máy chủ sự kiện đã chạy chưa?** Mốc go-live 06/12 đã qua; trên máy dev không có thay đổi dữ liệu sau 01/12 (C-26).
7. Lượt mở quà 08/12 của "Hien" chỉ còn trong DB PGlite của repo (DB PostgreSQL của PO đã xóa tài khoản này – CHG-012): xóa hay giữ nếu còn dùng DB repo (C-24).
8. Có chuyển sang PostgreSQL server không (cần viết lệnh chuyển dữ liệu – C-25).
9. Xác nhận D-070 / D-071 / D-072 (khác nhẹ so với đề xuất thiết kế) và xác nhận hồi tố CHG-001 → CHG-023 (D-076 → D-079).
10. ~~Xác nhận CHG-021 / CHG-022 / CHG-024 (→ `Implemented`), D-089 → D-093~~ – user xác nhận 09/12/2026. Còn chờ: chấp nhận rủi ro C-31 (mức ẩn danh trong DB) và C-28 (tên người chúc tự nhập có thể mạo danh), Q-08 (quan hệ với R2 cũ); duyệt gộp `wish_plaza` vào `develop` khi sẵn sàng.
