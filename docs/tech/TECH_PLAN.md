# Christmas World – Kế hoạch Công nghệ dài hạn

| | |
|---|---|
| Phiên bản | 1.0 – 30/11/2026 |
| Phạm vi | R1 (Tài khoản + Lịch + Admin quà online) → R2 (Cây giáng sinh + Gửi thư) → R3 (Ghép quà 11:11 ngày 25/12) → Phase 2 (Quả cầu ký ức) → Phase 3 (Time Capsule) |
| Đầu vào | `R1_REQUIREMENTS.md` v1.0 · `DECISION_LOG.md` (D-001 → D-056) · bộ `design/` (A3 Đêm Advent, DQ-01 → DQ-08) |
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

Đề xuất trước đây (ChatGPT): Laravel + Inertia + React + PostgreSQL + Reverb + Docker. Trạng thái trong memory/Decision Log: **Proposed, chưa chốt**.

**Quyết định: TypeScript toàn phần trên Node.js.**

| Lớp | Công nghệ | Lý do |
|---|---|---|
| Runtime | Node.js ≥ 24 LTS | Đã có trên máy; một runtime cho cả frontend build lẫn server |
| Backend | **Fastify 5** + Zod 4 | Nhanh, nhẹ, plugin chuẩn cho cookie / multipart / static; dễ thêm WebSocket/SSE cho R2–R3 |
| ORM / migration | **Drizzle ORM** + drizzle-kit | SQL rõ ràng, transaction + `FOR UPDATE` cho mở quà, một schema chạy được trên cả 2 driver dưới |
| CSDL production | **PostgreSQL 17** (`DATABASE_URL`) | Bền vững cho 24/7, `pg_dump` sao lưu, khớp đề xuất ban đầu |
| CSDL dev / test / chạy nhanh | **PGlite** (PostgreSQL biên dịch WASM, chạy trong tiến trình Node) | Cùng phương ngữ PostgreSQL → cùng migration; build ở máy khác không cần cài PostgreSQL; test chạy trên DB in-memory |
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
│  ├─ cli.ts               migrate · backup · reset-admin
│  ├─ config.ts            Đọc .env (Zod)
│  ├─ db/                  schema.ts · client.ts (pg | PGlite) · migrate.ts
│  ├─ lib/                 clock · password · session · images · audit · backup · http-errors
│  └─ modules/             auth · profile · calendar · admin-gifts · admin-answers ·
│                          admin-winners · admin-users · admin-settings · music
├─ shared/                 Code dùng chung client + server
│  ├─ tags.ts              17 tag (Phụ lục A)
│  ├─ gift-types.ts        11 loại quà (D-020) + quy tắc trường bắt buộc
│  ├─ calendar.ts          Ngày VN, trạng thái ô, đếm ngược
│  └─ api-types.ts         Kiểu dữ liệu trả về của API
├─ web/                    Frontend (Vite root)
│  ├─ index.html
│  ├─ public/tiles/        24 motif SVG ô lịch (đã bỏ metadata)
│  └─ src/                 main.tsx · app shell · pages/ · components/ · lib/ · styles/
├─ drizzle/                File migration SQL (drizzle-kit generate)
├─ tests/                  Vitest
├─ scripts/                build-server.mjs …
├─ data/                   (không commit) pglite/ · uploads/ · backups/ · music/
├─ docs/                   BA + design + tech
└─ .env                    (không commit) cấu hình máy chủ
```

## 4. Mô hình dữ liệu

### 4.1 R1 (Chốt)

| Bảng | Cột chính | Ràng buộc / ghi chú |
|---|---|---|
| `users` | id (uuid) · username · username_lower · password_hash · display_name · avatar_path · interest_tags (text[]) · interest_note · role (`participant` / `admin` / `super_admin`) · notice_seen_version · created_at | `username_lower` UNIQUE (BR-001). ROLE-01: vai trò là thuộc tính của tài khoản tham gia |
| `sessions` | id (sha256 token) · user_id · expires_at · last_seen_at · user_agent | Cookie httpOnly 120 ngày (FR-004); đổi / đặt lại mật khẩu → xóa phiên khác |
| `settings` | key · value (jsonb) | `calendar_start_date` (FR-028, DQ-05) |
| `gifts` | id · type (11 loại) · title · content · url · image_path · delivery (`code` / `hand` / null) · quantity_limit (null = không giới hạn) · issued_count · weight (≥ 1) · status (`visible` / `hidden`) · created_by | Hết = `quantity_limit IS NOT NULL AND issued_count >= quantity_limit` (BR-014). Quà "hiện mã": số lượng = số mã chưa cấp (BR-026) |
| `gift_codes` | id · gift_id · code · assigned_to · assigned_at | UNIQUE (gift_id, code); cấp bằng `FOR UPDATE SKIP LOCKED` |
| `daily_opens` | id · user_id · day (`YYYY-MM-DD`) · gift_id · snapshot (jsonb) · code · answer · answered_at · answer_edited · opened_at · delivered_at · delivered_by | **UNIQUE (user_id, day)** (BR-010, BR-018). `snapshot` = nội dung quà lúc trúng (BR-019). `delivered_*` cho DQ-01 |
| `audit_logs` | id · actor_id · action · target_type · target_id · detail (jsonb) · created_at | DATA-01: thêm/sửa/ẩn/xóa quà, đặt lại mật khẩu, cấp quyền, đổi ngày bắt đầu |

### 4.2 Mở rộng dự kiến (Đề xuất)

| Release | Bảng mới | Ghi chú |
|---|---|---|
| R2 – Cây giáng sinh | `physical_gifts` (người góp, mô tả, tag[], trạng thái nộp, mã dán quà) · `wishes` (user, nội dung, tag[]) | Điều ước chỉ chủ sở hữu + Super Admin xem (D-022); nội dung công khai ẩn danh tách khỏi `author_id` (C-20) |
| R2 – Gửi thư | `letters` (sender_id, recipient_id, nội dung, ẩn danh?, đã đọc) · `letter_threads` nếu là chat 2 chiều | `sender_id` không bao giờ trả về API cho người nhận / Admin (D-024). Cân nhắc mã hóa cột `sender_id` bằng khóa chỉ Super Admin có (C-21) |
| R3 – Ghép quà | `matching_runs` (thời điểm, seed, tham số, trạng thái) · `matches` (run_id, physical_gift_id, recipient_id, score) | Lưu seed + tham số để chạy lại / giải thích kết quả |
| Phase 2 | `memory_quizzes`, `memory_media` | Video lưu `data/media`, phát bằng HTTP Range |
| Phase 3 | `time_capsules` (ciphertext, iv, unlock_at) | AES-256-GCM; khóa mở theo `unlock_at` (C-6 còn mở) |

## 5. Các cơ chế kỹ thuật cốt lõi (R1 – Chốt)

### 5.1 Thời gian (BR-011, EC-03)

- Một module `server/lib/clock.ts` là nguồn giờ duy nhất. Việt Nam không có giờ mùa hè → ngày VN = `UTC + 7h`, không phụ thuộc múi giờ của máy chủ.
- **Ngày được tính tại thời điểm request đến**, trước mọi truy vấn DB (EC-03: bấm 23:59:59 mà lưu sau 00:00 vẫn tính ngày cũ). Client gửi kèm `day` đã bấm; server chấp nhận ngày hôm trước nếu request đến trong 10 giây đầu ngày mới.
- `FAKE_NOW` (chỉ khi `NODE_ENV≠production`): giả lập "bây giờ" để test lịch trước tháng 12; giờ vẫn chạy tiếp từ mốc đó.
- Frontend không tự tính trạng thái ô; nhận `serverNow` từ API, tính độ lệch đồng hồ để chạy đếm ngược 11:11 (DQ-04) và tự làm mới lúc 00:00.

### 5.2 Mở quà (UC-004, BR-010 → BR-019, BR-026)

Trong **một transaction**:

1. `SELECT … FROM users WHERE id = $me FOR UPDATE` – tuần tự hóa các lần mở của cùng một người (2 tab / 2 thiết bị – BR-018).
2. Đã có `daily_opens (me, day)` → trả lại kết quả cũ (idempotent, AC-004, AC-012).
3. Lấy quà hợp lệ: `status = visible`, còn số lượng, khóa `FOR UPDATE`; loại thẻ "Làm theo ý mình" nếu người này đã có (BR-015).
4. Random có trọng số: `P = weight / Σweight` (BR-017) bằng `crypto.randomInt`.
5. Quà "hiện mã": lấy 1 mã chưa cấp `FOR UPDATE SKIP LOCKED`, gán cho người trúng (BR-026). Không còn mã → quà coi như hết, chọn lại.
6. Tăng `issued_count`; ghi `daily_opens` với `snapshot` nội dung (BR-019).
7. Không còn quà hợp lệ → snapshot "Chúc may mắn lần sau!" (gift_id null) và cờ "Kho hết" cho Admin (BR-016).

Ràng buộc `UNIQUE (user_id, day)` là lưới an toàn cuối cùng.

### 5.3 Tài khoản, phiên, phân quyền

- Mật khẩu: scrypt (N=16384, r=8, p=1, salt 16 byte), so sánh `timingSafeEqual`. Tối thiểu 6 ký tự (BR-002).
- Phiên: token 32 byte ngẫu nhiên trong cookie `cw_session` (httpOnly, SameSite=Lax); DB chỉ lưu SHA-256 của token.
- Chống CSRF: SameSite=Lax + kiểm tra header `Origin` khớp `Host` cho mọi request thay đổi dữ liệu.
- Chống dò mật khẩu: giới hạn 10 lần sai / 10 phút theo IP + tên đăng nhập (trong bộ nhớ).
- Guard theo vai trò: `requireUser` · `requireAdmin` · `requireSuperAdmin`; Super Admin chưa có hồ sơ bị chặn ở mọi API nghiệp vụ cho tới khi hoàn thiện (BR-008).
- Che dữ liệu theo vai trò **ở server** (không dựa vào UI): mã voucher `****1234` với Admin (BR-022); câu trả lời không kèm tên với Admin (BR-024); `/api/admin/winners`, `/users`, `/settings` chỉ Super Admin (BR-020).

### 5.4 Ảnh

- Nhận JPG/PNG ≤ 5 MB (kiểm tra cả MIME lẫn chữ ký file bằng sharp), xoay theo EXIF, cắt vuông giữa, 512 × 512, xuất WebP, bỏ metadata (BR-006). Ảnh quà meme: thu nhỏ cạnh dài ≤ 1600.
- Lưu `data/uploads/{avatars,gifts}/<uuid>.webp`, phục vụ tại `/uploads/...` với cache dài hạn (tên file không đổi nội dung).

### 5.5 Nhạc nền (GL-04)

- BTC thả file `.mp3`/`.ogg` có giấy phép vào `data/music/` – **không cần build lại**. API `/api/music` trả danh sách; chưa có file → ẩn nút nhạc.
- Một `<audio>` trong app shell; mặc định bật, phát ở thao tác đầu tiên; lưu lựa chọn `localStorage`; âm lượng 40 %, fade in/out.

### 5.6 Sao lưu & nhật ký (NFR-005, DATA-01)

- Job trong app lúc 03:00 (giờ VN) và khi gọi `npm run backup`: xuất toàn bộ bảng ra `data/backups/backup-YYYYMMDD-HHmm.json.gz`, giữ 30 bản. Chạy được với cả PostgreSQL lẫn PGlite.
- Với PostgreSQL nên thêm `pg_dump` theo lịch Windows Task Scheduler (hướng dẫn trong `BUILD_GUIDE.md`). Thư mục `data/uploads` sao lưu bằng sao chép file.
- `audit_logs` ghi mọi thao tác quản trị; chưa có màn xem ở R1 (DQ-03).

## 6. Lộ trình kỹ thuật theo release

### R1 – trễ nhất 06/12/2026 (đang làm)

| Nhóm | Hạng mục | Ưu tiên |
|---|---|---|
| Nền tảng | Khung dự án, DB + migration, clock, session, upload ảnh, font tự host, Design System → Tailwind | M |
| Tài khoản | Đăng ký 3 bước, đăng nhập, ghi nhớ, đăng xuất, hoàn thiện hồ sơ SA, đặt lại mật khẩu (SA) | M |
| Lịch | Lưới 25 ô 6 trạng thái, mở quà nguyên tử, 11 loại thẻ quà, hiện mã, ô trả lời, ô 25/12 + đếm ngược, xem lại quà (DQ-06 → M) | M |
| Quản trị | Kho quà (thêm/sửa/ẩn/xóa khi chưa ai trúng, trọng số + % ước tính, danh sách mã), ai trúng gì (SA), cài đặt ngày bắt đầu | M |
| Should | Hồ sơ + đổi mật khẩu, cấp/thu Admin, câu trả lời, thống kê đã phát/còn lại, nhật ký, "Đã trao" (DQ-01) | S |
| Khác | POP-001 thể lệ, nhạc nền, sao lưu hằng ngày, trang lỗi | S |
| Vận hành | Cài lên máy chủ LAN, IP tĩnh, mở firewall, chạy như dịch vụ, diễn tập sao lưu/khôi phục | M |

### R2 – Cây giáng sinh + Gửi thư (Đề xuất – chờ BA Vòng 5)

- **Điều hướng:** header → bottom tab bar 3 mục trên mobile (SITEMAP 5.1).
- **Cây giáng sinh:** góp quà vật lý (mô tả, tag, ảnh tùy chọn) + điều ước; trang cây hiển thị hộp quà/điều ước **ẩn danh**; API tách nội dung công khai và `author_id` (C-20, C-23 – nhắc người dùng không viết quá cụ thể).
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
| API / tích hợp | Vitest + `app.inject` + PGlite in-memory | Toàn bộ AC-001 → AC-016, đồng thời (mở song song 2 request), phân quyền Admin / SA |
| Kiểm tra giao diện | Trình duyệt (390 / 768 / 1440) | Đối chiếu `design/ui-reference`, reduced-motion, bàn phím |
| E2E (R2+) | Playwright | Luồng đăng ký → mở quà → admin |
| Typecheck | `tsc --noEmit` | Toàn repo (server + web + shared) |

Quy ước: mỗi BR / AC quan trọng có ít nhất 1 test tên chứa mã (VD `AC-012`).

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
| T-05 | PGlite dùng cho production chưa được kiểm chứng 24/7 | Trung bình | Production dùng PostgreSQL 17; PGlite chỉ cho dev/test/demo |
| T-06 | IP máy chủ đổi (DHCP) → link cũ hỏng | Trung bình | Đặt IP tĩnh / DHCP reservation trên router |
| T-07 | Tài liệu BA chưa cập nhật DQ-01 → DQ-08 (V-02) | Trung bình | Code theo design spec; ghi rõ trong Decision Log khi BA cập nhật |

## 10. Việc cần PO / BTC quyết hoặc cung cấp

1. **File nhạc** có giấy phép (CC0 / royalty-free) cho GL-04 → thả vào `data/music/`.
2. **Máy chủ sự kiện**: máy nào, IP nào, ai giữ chìa khóa phòng.
3. **Ngày go-live** thực tế → Super Admin đặt trong Cài đặt (01 → 24/12).
4. Xác nhận ADR-001 (đổi stack sang Node/TypeScript) – ghi vào Decision Log thành D-057.
5. BA cập nhật DQ-01 → DQ-08 vào `R1_REQUIREMENTS.md` (V-02).
