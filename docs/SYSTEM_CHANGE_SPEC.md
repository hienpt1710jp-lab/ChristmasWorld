# Christmas World – System Change Specification (`SYSTEM_CHANGE_SPEC.md`)

| | |
|---|---|
| Phiên bản | 1.3 (09/12/2026 – gộp Phase 2 CHG-021 / CHG-022 và design CHG-020) · 1.2 (07/12/2026 – CHG-023: tài liệu gốc đã đồng bộ, thêm vấn đề C-27) · 1.1: 03/12/2026, CHG-019 |
| Ngày | 03/12/2026 (cập nhật 09/12/2026) |
| Phạm vi | Toàn bộ thay đổi kể từ sau khi khởi tạo dự án (R1, 01/12/2026): **CHG-001 → CHG-023** (không có CHG-014); CHG-020 = vẽ lại design R1.1, CHG-021 / CHG-022 / CHG-024 = Phase 2 (mục 3.9, 3.10; Implemented 09/12/2026 trên branch `wish_plaza`, gộp vào `develop` qua PR #3), CHG-023 = đồng bộ tài liệu gốc |
| Nguồn | `CHANGELOG.md` (nhật ký), `CHANGE_REQUESTS.md` (quy trình), `DECISION_LOG.md` (quyết định) |
| Trạng thái | **Bản nháp chờ user xác nhận.** Các thay đổi đã được triển khai theo yêu cầu trực tiếp (hồi tố), chưa chuyển `Implemented`. |

Tài liệu này mô tả **hệ thống sau thay đổi** (To-Be hiện hành) và chỉ ra phần nào lệch so với tài liệu gốc. Không thay thế tài liệu gốc; khi được duyệt, mỗi tài liệu gốc chỉ được sửa đúng phần bị ảnh hưởng (mục 10).

---

## 1. Tóm tắt

| Nhóm | Thay đổi chính | CHG |
|---|---|---|
| Tài khoản & truy cập | Đăng nhập = đăng ký lần đầu; hồ sơ tùy chọn; tạm đóng tạo tài khoản mới; tắt/bật tài khoản (xóa mềm) | 006, 007, 015, 016 |
| Quà online | Loại "Quà tặng" + ảnh; câu đố có đáp án; bài hát phát mp3 trên web; xem trước đúng ngày | 004, 008, 009, 010 |
| Nội dung / giao diện | Popup thông báo trước đăng nhập; chỉnh text; nhạc nền tự phát | 002, 005, 007 |
| Dữ liệu vận hành | Kho "Chúc may mắn", tồn kho & trọng số, nhân bản quà, dọn dữ liệu, backup | 003, 011, 012, 013 |
| Môi trường & quy tắc | Postgres local, cổng cố định, Change Management | 001, 017 |

## 2. Hiện trạng trước thay đổi (baseline)

- Trang Đăng nhập riêng + Đăng ký 3 bước + Onboarding; bắt buộc tên hiển thị, ảnh, sở thích (D-050).
- 11 loại quà online (D-020); câu đố không có đáp án; bài hát chỉ mở link ngoài.
- POP-001 chỉ hiện sau khi đăng nhập.
- Không có chức năng khóa tài khoản (D-051).
- API cổng 3100, web 5173 (theo `tech/PROGRESS.md`).

---

## 3. Đặc tả thay đổi nghiệp vụ

### 3.1 Tài khoản và đăng nhập (CHG-006, 007, 015)

**Quy tắc nghiệp vụ (sau thay đổi)**
| # | Quy tắc |
|---|---|
| A-1 | Chỉ có một màn "Vào chơi" (tên + mật khẩu). Không còn trang Đăng ký và Onboarding. |
| A-2 | Tên đã tồn tại (không phân biệt hoa/thường) → kiểm tra mật khẩu và đăng nhập. Sai → "Tên này đã có người dùng hoặc sai mật khẩu…". |
| A-3 | Tên chưa tồn tại **và** `SIGNUP_OPEN=true` → tự tạo tài khoản vai trò `participant` rồi đăng nhập (response `created: true`). |
| A-4 | Tên chưa tồn tại **và** `SIGNUP_OPEN=false` → từ chối `403 SIGNUP_CLOSED`, không tạo gì; lần thử sai được tính vào giới hạn đăng nhập sai. |
| A-5 | Tên đăng nhập **là** tên hiển thị, không đổi được. Tên 2–30 ký tự, bắt đầu bằng chữ/số, cho phép chữ, số, khoảng trắng, `.` `_` `-`; khoảng trắng thừa được gộp. Mật khẩu tối thiểu 6 ký tự. |
| A-6 | Ảnh đại diện và sở thích (tối đa 5) **không bắt buộc**; người dùng tự đặt lại mật khẩu trong "Cài đặt tài khoản". Quên mật khẩu: Super Admin đặt lại (không đổi). |
| A-7 | Sai quá nhiều lần → khóa thử lại 10 phút theo cặp IP + tên (không đổi). |

**Giao diện:** nhãn "Tên" + ghi chú "Không đổi được đâu nhé!"; nút "Đăng nhập / Tạo tài khoản". Khi `signupOpen=false`: nút chỉ ghi "Đăng nhập", ẩn ghi chú đặt tên. Menu người dùng: "Cài đặt tài khoản". Trang chủ: "Event đổi quà 25/12"; ngày 25: "Chuẩn bị quà và chuẩn bị nhận quà nhé 🎁".

**Tiêu chí chấp nhận**
- AC-A1: tên mới + mật khẩu hợp lệ, `SIGNUP_OPEN=true` → vào được lịch, `created=true`; đăng nhập lại cùng tên → `created=false`.
- AC-A2: `SIGNUP_OPEN=false` + tên lạ → `403 SIGNUP_CLOSED`; người cũ vẫn đăng nhập được.
- AC-A3: `GET /api/auth/me` luôn trả `signupOpen`.

### 3.2 Tắt / bật tài khoản – xóa mềm (CHG-016)

| # | Quy tắc |
|---|---|
| D-1 | Chỉ **Super Admin** được tắt/bật tài khoản. Không tắt được chính mình hoặc Super Admin. |
| D-2 | Tài khoản bị tắt: đăng nhập trả `403 ACCOUNT_DEACTIVATED`; mọi phiên của người đó bị xóa trong cùng transaction; cookie cũ không còn hiệu lực (kiểm tra ở bước tải phiên). |
| D-3 | Không xóa dữ liệu: lượt mở quà, mã voucher đã gán, câu trả lời giữ nguyên. Tên đăng nhập vẫn bị giữ (không ai đăng ký trùng). |
| D-4 | Bật lại = đặt `deactivated_at = NULL`; dùng được ngay, không mất gì. |
| D-5 | Mỗi lần tắt/bật ghi audit `user.deactivate` / `user.activate`. |

**Giao diện (SCR-012 Người dùng):** nút "Tắt tài khoản" / "Bật lại" (có hộp xác nhận), nhãn "Đã tắt", tên gạch ngang; ẩn nút cấp quyền Admin cho người đã tắt.

**Tiêu chí chấp nhận:** tắt → cookie cũ `401`, đăng nhập `403 ACCOUNT_DEACTIVATED`, người vẫn nằm trong danh sách admin với `deactivatedAt`; bật lại → đăng nhập được; Super Admin/chính mình → `400`; Admin thường → `403`.

### 3.3 Loại quà "Quà tặng" (CHG-004)

- Thêm loại `present` (nhãn "Quà tặng", tiêu đề mặc định "Quà tặng dành cho bạn", icon `gift`).
- Có **ảnh tùy chọn**; ảnh cũng dùng được cho loại meme. Màn mở quà hiển thị ảnh + nội dung.
- Là quà thường: tham gia random theo trọng số và số lượng như các loại khác.

### 3.4 Câu đố có đáp án (CHG-008)

| # | Quy tắc |
|---|---|
| R-1 | Admin nhập "Đáp án" (chỉ loại câu đố, tùy chọn). |
| R-2 | Người chơi **chỉ thấy đáp án sau khi đã trả lời** hoặc khi hết hạn trả lời; trước đó API trả `solution: null`. |
| R-3 | Sau khi thấy đáp án, hiện câu "Dù đúng hay sai, chúc mừng bạn đã nhận được một tràng pháo tay 👏". |
| R-4 | Đáp án được lưu trong snapshot lượt mở quà (đổi đáp án sau không ảnh hưởng người đã mở). |

### 3.5 Bài hát phát trên web (CHG-009)

- Admin tải file **MP3/OGG/M4A/WAV ≤ 20 MB** (kiểm tra theo nội dung file, không theo đuôi); lưu `data/uploads/songs`, URL dạng `/uploads/songs/…`.
- URL có đuôi `.mp3/.ogg/.m4a/.wav/.aac` hoặc nằm trong `/uploads/songs/` được phát bằng trình phát trên web; nhạc nền tự tạm dừng khi phát. URL khác vẫn là nút "Nghe bài hát" mở tab mới.

### 3.6 Popup thông báo (CHG-005)

- POP-001 hiện **ngay khi mở web**, chưa cần đăng nhập; mỗi phiên bản thông báo hiện 1 lần/trình duyệt (`localStorage: cw-notice-seen`). Người đã đăng nhập còn lưu `noticeSeenVersion` ở server. Nội dung (thể lệ Santa, loại "Quà tặng") chỉnh theo yêu cầu.

### 3.7 Nhạc nền (CHG-002)

- Cố gắng tự phát khi mở; nếu bị trình duyệt chặn thì phát ở tương tác đầu tiên (chạm/click/phím); nút bật/tắt bắt đầu phát nếu đang "bật" mà chưa phát.
- Danh sách phát = các file trong `data/music` (sắp xếp theo tên). Nội dung nhạc do BTC thay bất cứ lúc nào (thay file, không build lại) và **không ghi changelog**.

### 3.8 Bốc quà – xác suất (CHG-011, thuật toán không đổi)

- Mỗi lượt bốc là một lần random độc lập, **P(quà) = trọng số / Σ trọng số các quà còn hợp lệ** (hiển thị, còn tồn hoặc không giới hạn, trọng số ≥ 1; BR-013/014/017). Hết quà hợp lệ → "Chúc may mắn lần sau".
- Trọng số là **giá trị tĩnh** đặt bởi admin, không tự cập nhật theo tồn kho. Hiện đặt bằng số lượng còn lại tại thời điểm chỉnh (không giới hạn = 1).
- Đã kiểm tra: thuật toán **không ưu tiên người bốc trước**; hiệu ứng "người sau trượt" chỉ do quà thật hết dần.
- Số đo 03/12: tổng trọng số 218 – Chúc may mắn 59,6%; Quà tặng 34,9%; chuyện hài 2,8%; voucher 1,4%; câu đố 0,9%; bài hát 0,5%.

---

### 3.9 Quảng trường Giáng sinh & lượt thưởng chia sẻ (CHG-021 + CHG-024 – đã duyệt 09/12, Implemented 09/12 – user xác nhận; code trên branch `wish_plaza`)
- **Nghiệp vụ:** BR-033 → BR-040, FR-034 → FR-039 (`R1_REQUIREMENTS.md`); quyết định D-081 → D-087. BR-010 bổ sung: + tối đa 1 lượt thưởng / ngày.
- **Màn hình:** SCR-015 Quảng trường · SCR-016 Chia sẻ · DLG-010 Đọc điều ước · SCR-017 Bộ sưu tập · bổ sung SCR-004 (banner + lượt thưởng). Chi tiết: `design/PLAZA_DESIGN_SPEC.md`, prototype `design/prototype/christmas-plaza.html`.
- **Dữ liệu:** bảng `posts` (nội dung, hình / màu vật trang trí, thời điểm, **`signature` – tên người chúc tự nhập, null = ẩn danh (CHG-024)**; `author_user_id` + `bonus_day` chỉ ở bài nhận lượt thưởng, không bao giờ trả ra API / quản trị / sao lưu – D-090); kết quả mở quà thêm `draw_no` + `is_bonus`, ràng buộc tối đa 1 lượt thưởng / (tài khoản, ngày). Migration `0003`, `0004` (mục 4).
- **API:** `GET /api/plaza/posts` (không có tài khoản người viết; có `signature`), `POST /api/plaza/posts` nhận `{content, signature?}` → `{post, bonusGranted, bonusClaimedToday}`, `GET /api/plaza/state`; Lịch trả thêm trạng thái lượt thưởng.
- **CHG-024 (tên người chúc):** người chúc chọn "Ẩn danh" (mặc định) hoặc nhập tên hiển thị ≤ 30 ký tự cho từng bài; sửa một phần D-083 (D-093); tài khoản vẫn không bao giờ lộ. Màn hình: SCR-016 (khối "Người chúc"), DLG-010, thẻ xem nhanh, SCR-017 (tìm theo tên), thẻ thành công.
- **CHG-031 (chặn lời chúc nhập cho có, 11/12/2026 – Approved, đã code, chờ PO xác nhận):** `checkPostContent` từ chối nội dung có ≥ một nửa số từ là gõ bừa (từ rác, ký tự lặp, dãy phím, ≥ 4 phụ âm liền) với thông báo "🚨 Phát hiện nội dung có dấu hiệu nhập cho có. Yêu cầu thêm chút tâm huyết!"; `400 VALIDATION`, không đổi DB / hình dạng API. BR-033, AC-046, D-101, C-35.
- **Đích đã chốt, chưa code (CHG-026, Proposed):** PO chốt 09/12 "ẩn danh tuyệt đối" – `posts` bỏ `author_user_id` + `bonus_day`; bảng riêng `share_bonus_claims` (người + ngày, unique; dạng rõ hay băm có khóa: Q-26.1), không gắn bài, không lưu giờ. Khi CHG-026 được duyệt và triển khai thì thay mô tả "Dữ liệu" ở trên.
- **Rủi ro chấp nhận:** C-28 (không kiểm duyệt + tên tự nhập không xác thực → mạo danh / tên phản cảm không gỡ được), C-29 (kho quà tiêu hao nhanh hơn), C-31 (mức bảo vệ tài khoản trong DB – hết khi CHG-026 xong).

### 3.10 Số lượt mở quà mỗi ngày cấu hình được (CHG-022 – đã duyệt 09/12, Implemented 09/12 – user xác nhận; code trên branch `wish_plaza`)
- **Nghiệp vụ:** BR-010 (sửa), BR-041 → BR-043, FR-040, AC-029 → AC-031; quyết định D-088.
- **Cấu hình mới** (`server/config.ts`, `.env.example`): `DAILY_DRAW_LIMIT` (1–10, mặc định 1) · `SHARE_BONUS_DRAWS_PER_DAY` (0–1, mặc định 1, 0 = tắt lượt thưởng – dùng thay `SHARE_BONUS_ENABLED`).
- **Dữ liệu (đề xuất):** `daily_opens` thêm `draw_no` (1..N, liên tục trong ngày) và `is_bonus`; unique `(user_id, day, draw_no)`; dữ liệu cũ `draw_no = 1`, `is_bonus = false`. Mở quà trong transaction: đếm lượt đã mở, còn lượt thì chèn `draw_no` kế tiếp.
- **API (đề xuất):** lịch trả `drawLimitToday`, `drawsUsedToday`, `drawsLeftToday`, `bonusAvailable` và danh sách kết quả mỗi ngày; mở quà trả `drawNo`, `isBonus`, `drawsLeftToday`; hết lượt → lỗi `DAILY_LIMIT_REACHED`.

### 3.11 Dải thông báo trúng quà trên Lịch (CHG-025 – đã duyệt 09/12, chưa code)
- **Nghiệp vụ:** BR-020 (ngoại lệ), FR-041, BR-044 → BR-047, AC-034 → AC-037; quyết định D-094, D-095; rủi ro C-32.
- **Màn hình:** GL-05 trên SCR-004, cố định chân màn hình (desktop 42 px, mobile 40 px; có thanh tab dưới thì nằm ngay trên). Prototype `design/prototype/winner-ticker/`.
- **API (đề xuất):** `GET /api/ticker` → `{ mode: "tease" | "won" | "empty", winner?: { name, giftTitle, day }, myGift?: { title }, drawsLeft }`; server chọn ngẫu nhiên, loại người xem / tài khoản đã tắt / "Chúc may mắn" / quà dự phòng; client gọi lại mỗi lượt chạy (hoặc nhận danh sách tối đa 10 người để xoay vòng); cache ngắn 30–60 giây. Không đổi DB.
- **Cấu hình:** `WINNER_TICKER_ENABLED` (mặc định true).

### 3.12 Giỏ quà (CHG-027 – đã duyệt 09/12, chưa code)
- **Nghiệp vụ:** FR-042, BR-048 → BR-050, AC-038 → AC-041; quyết định D-097, D-098; rủi ro C-33.
- **Màn hình:** SCR-018 Giỏ quà (`/gifts`); nút giỏ quà + huy hiệu trên header; mục "Giỏ quà" trong menu tài khoản. Prototype `design/prototype/gift-basket/`.
- **API (đề xuất):** `GET /api/me/gifts` → `{ items: [{ day, drawNo?, isBonus?, type, title, summary, code?, handedOver?, answered?, isLuck, openedAt }], counts: { gifts, waiting, luck } }` – chỉ quà của người đang đăng nhập (lấy từ phiên, không nhận id người dùng), sắp xếp ngày giảm dần rồi lượt giảm dần; `Cache-Control: no-store`; chưa đăng nhập → 401. Mở thẻ dùng API xem lại sẵn có. Không đổi DB.
- **Release:** cùng CHG-025 trên branch `winner_ticker`.

### 3.13 Popup thông báo trên màn Lịch (CHG-028 – đã duyệt 09/12, chưa code)
- **Nghiệp vụ:** FR-043, BR-051 → BR-053, AC-042 → AC-045; quyết định D-099, D-100; rủi ro C-34.
- **Màn hình:** POP-002 trên SCR-004 (desktop hộp thoại 520 px, mobile bottom sheet). Prototype `design/prototype/announcement/`.
- **Web:** `web/src/announcements/` – mỗi thông báo 1 file (`defineAnnouncement({ id, from, to, theme, badge, pages, dismiss? })`) + `index.ts` liệt kê; component `AnnouncementModal` dựng khung chung; "đã xem" lưu `localStorage` khóa `cw-announce-seen:<userId>` (mảng id, giữ tối đa 50).
- **Server / API:** biến `ANNOUNCEMENT_POPUP_ENABLED` (mặc định true); `GET /api/auth/me` thêm `announcementPopupEnabled`. Ngày hiện tại lấy theo ngày máy chủ API lịch trả về (theo `FAKE_NOW` khi test). Không đổi DB.
- **Release:** cùng CHG-025 / CHG-027 trên `winner_ticker`; thông báo đầu tiên `2026-12-10-gio-qua` (Giỏ quà + dải thông báo trúng quà).

### 3.14 Đổi tên, lời mời Premium tặng thẻ ước, ×2 lượt thưởng 14/12, popup 12/12 (CHG-029 – Approved 11/12, code trên `chg029-030`, chờ PO xác nhận)
- **Nghiệp vụ:** FR-044, FR-045, FR-048, FR-049; BR-054 → BR-058, BR-065 → BR-069; AC-047 → AC-054, AC-064 → AC-069; D-102 → D-105; C-36.
- **Màn hình:** SCR-007 khối "Tên của bạn" (neo `#ten-hien-thi`) + DLG-011; POP-003 (2 trang) trên SCR-004; GiftCard / Giỏ quà biến thể thẻ ước của thành viên; Kho quà / Ai trúng quà gì có nhãn thẻ của thành viên (tên người tặng chỉ Super Admin thấy).
- **Server:** `PATCH /api/profile/name` cập nhật `username`, `username_lower`, `display_name` cùng lúc; `PUT /api/profile/premium` (giao dịch, khóa dòng user, tạo thẻ `wish` gắn `giver_user_id`); lựa chọn lưu ở `settings` (`premium_offer:<userId>`); `publicGift` thay nội dung thẻ bằng câu theo tên hiện tại và bỏ `giverUserId` trước khi trả cho người chơi; bốc quà loại thẻ của chính mình.
- **Cấu hình:** `SHARE_BONUS_DOUBLE_DAYS` (danh sách ngày tháng 12, mặc định `14`; rỗng = tắt).

### 3.15 Chuỗi chăm chỉ và mở bù quà cuối tuần ngày 25/12 (CHG-030 – Approved 11/12, code trên `chg029-030`, chờ PO xác nhận)
- **Nghiệp vụ:** FR-046, FR-047; BR-059 → BR-064 (ngoại lệ của BR-012, BR-042); AC-055 → AC-063; D-106 → D-108; C-37.
- **Màn hình:** GL-05 câu nhắc; SCR-004 thẻ / chip chuỗi, ô Mở bù, banner, nút mở bù; DLG-012; thẻ quà nhãn "Mở bù".
- **Server:** `shared/streak.ts` (hàm thuần `streakOf`, `makeupDays`, `makeupOf`, `tickerReminder`); `POST /api/calendar/makeup` gọi `openGift` với ngày cuối tuần, `drawNo = 1` (unique sẵn có chống mở 2 lần). Không migration.
- **Cấu hình:** `WEEKEND_MAKEUP_ENABLED` (mặc định `true`).

### 3.16 Đổi quà Giáng sinh (CHG-037 – Approved 21/12, code trên `gift_exchange`, chờ PO xác nhận)
- **Nghiệp vụ:** FR-050, FR-051; BR-070 → BR-076; AC-070 → AC-077; D-111 → D-113; C-38.
- **Màn hình:** SCR-019 `/admin/exchange`; POP-004 và nút trên SCR-004; mục "Đổi quà" trong menu Quản trị; "ghép quà" → "đổi quà".
- **Server:** `server/modules/exchange.ts`; hàm thuần `shared/exchange.ts` (`pickGiftNumber`, `exchangeCode`); mọi response `Cache-Control: no-store`; `users.id` → `holder_hash` bằng HMAC-SHA256.
- **Cấu hình:** `EXCHANGE_SECRET` (không có giá trị mặc định).

## 4. Thay đổi cơ sở dữ liệu

| Migration | Bảng | Thay đổi | CHG | Tương thích ngược |
|---|---|---|---|---|
| `0001_huge_brother_voodoo` | `gifts` | Thêm `solution text` (null) | 008 | Có – cột nullable |
| `0002_silent_randall` | `users` | Thêm `deactivated_at timestamptz` (null) | 016 | Có – null = đang hoạt động |
| `0003_chg021_022_multi_draw_plaza` | `posts` (mới), `daily_opens` | Tạo `posts`; `daily_opens` thêm `draw_no` (mặc định 1), `is_bonus` (mặc định false), đổi unique `(user_id, day)` → `(user_id, day, draw_no)` | 021, 022 | Có – dữ liệu cũ nhận `draw_no = 1`, `is_bonus = false` |
| `0004_chg024_post_signature` | `posts` | Thêm `signature text` (null = ẩn danh) | 024 | Có – cột nullable, bài cũ giữ ẩn danh |
| `0005_chg029_member_wish` | `gifts` | Thêm `giver_user_id uuid` (null, FK `users.id` `on delete set null`) + unique index một phần `gifts_giver_uq` (khi không null) | 029 | Có – cột nullable, quà cũ không đổi |
| `0007_chg037_gift_exchange` | `exchange_numbers`, `exchange_draws` (mới) | `exchange_numbers(holder_hash PK, number unique, issued_at, ack_at)` – không có id tài khoản; `exchange_draws(seq PK, recipient_user_id unique → users, gift_number unique null, created_at, drawn_at, drawn_by)` | 037 | Có – chỉ thêm bảng |

Không xóa/đổi kiểu cột nào. Migration 0001, 0002 đã chạy trên DB `christmas_world`. Backup trước migration 0002: `data/backup-20261203/db-before-deactivate.sql`. **Migration 0003, 0004 (Phase 2) mới được chạy trên DB thử (PGlite) khi triển khai trên `wish_plaza`; chưa ghi nhận đã chạy trên Postgres thật của PO** – khi gộp / triển khai cần backup trước.

## 5. Thay đổi API

| Endpoint | Thay đổi | CHG |
|---|---|---|
| `POST /api/auth/login` | Đăng nhập **hoặc** tạo tài khoản; trả `{user, created}`; lỗi mới `403 SIGNUP_CLOSED`, `403 ACCOUNT_DEACTIVATED` | 006, 015, 016 |
| `GET /api/auth/me` | Thêm `signupOpen` | 015 |
| Đăng ký / onboarding | **Bỏ** | 006 |
| `POST /api/admin/users/:id/active` | **Mới** `{active: boolean}`; Super Admin | 016 |
| `GET /api/admin/users` | Thêm `deactivatedAt` | 016 |
| `POST /api/admin/uploads/gift-audio` | **Mới** – tải file nhạc ≤ 20 MB | 009 |
| `GET /api/ticker` | **Mới (đề xuất, chưa code)** – dữ liệu dải thông báo trúng quà | 025 |
| `GET /api/me/gifts` | **Mới (đề xuất, chưa code)** – Giỏ quà: quà của chính mình, kèm mã | 027 |
| `GET /api/auth/me` | Thêm `announcementPopupEnabled` (đề xuất, chưa code) | 028 |
| API quà (admin / snapshot) | Thêm `solution`; loại `present`; URL cho phép `/uploads/songs/…` | 004, 008, 009 |
| Upload multipart | Giới hạn 25 MB (ảnh vẫn 5 MB) | 009 |
| `GET /api/plaza/posts`, `GET /api/plaza/state` | **Mới** – danh sách bài (phân trang con trỏ, mới nhất trước; `PostDto = {id, content, shape, color, signature, createdAt}`, không có tài khoản người viết) và trạng thái Quảng trường / lượt thưởng | 021, 024 |
| `PATCH /api/profile/name` | **Mới** `{name}` → `{user}`; lỗi `400 VALIDATION` (`fields.name`), `409 NAME_TAKEN` | 029 |
| `PUT /api/profile/premium` | **Mới** `{choice: "yes" \| "no", source}` → `{premiumChoice}`; `409 PREMIUM_LOCKED` khi đã Đồng ý mà chọn Không | 029 |
| `GET /api/auth/me` | Thêm `user.premiumChoice` | 029 |
| `GET /api/calendar` | Thêm `bonusAmountToday`, `streak`, `makeup`; tile thêm `makeup` | 029, 030 |
| `POST /api/calendar/makeup` | **Mới** `{day}` → `OpenResponse` + `makeupLeft`; lỗi `MAKEUP_DISABLED`, `MAKEUP_NOT_ELIGIBLE`, `MAKEUP_NOT_YET`, `MAKEUP_CLOSED`, `MAKEUP_NOT_WEEKEND`, `MAKEUP_NOT_AVAILABLE` (400) | 030 |
| `GET /api/ticker` | Thêm `reminder` | 030 |
| Thẻ quà / Giỏ quà / Ai trúng quà gì | `gift.giver` (tên hiện tại người tặng), `isMakeup`; admin: `memberWish`, `giverName` | 029, 030 |
| `GET /api/plaza/state`, `POST /api/plaza/posts` | Thêm `bonusAmount` / `bonusDraws` | 029 |
| `POST /api/plaza/posts` | **Mới** `{content, signature?}` → `{post, bonusGranted, bonusClaimedToday}`; lỗi `400 VALIDATION` (`fields.content` / `fields.signature`), `403 PLAZA_CLOSED`, `403 PLAZA_READONLY` | 021, 024 |
| `GET /api/me/exchange`, `POST /api/me/exchange/ack` | **Mới** – `{issued, visible, number, code, acknowledged}` của chính mình | 037 |
| `GET /api/admin/exchange` | **Mới** (Admin) – số · mã, tên chưa xem, kết quả quay, tên và số còn lại; không có id, không có cặp tài khoản ↔ số đã phát | 037 |
| `POST /api/admin/exchange/{issue,draw-recipient,draw-gift}`, `POST /api/admin/exchange/reset` (Super Admin) | **Mới** – trả lại trạng thái như `GET`; lỗi `EXCHANGE_NOT_CONFIGURED`, `EXCHANGE_SECRET_MISMATCH`, `CONFLICT` (409) | 037 |

## 6. Cấu hình

| Biến | Giá trị | Ghi chú |
|---|---|---|
| `PORT` | **3101** | **Không được đổi** |
| Cổng web (Vite) | **5180** | **Không được đổi** |
| `SIGNUP_OPEN` | `false` hiện tại (mặc định `true`) | Đổi + restart API để mở/đóng tạo tài khoản |
| `DATABASE_URL` | Postgres local `christmas_world` | CHG-001 |
| `WINNER_TICKER_ENABLED` | `true` (mặc định) | Dải thông báo trúng quà – CHG-025, chưa code |
| `ANNOUNCEMENT_POPUP_ENABLED` | `true` (mặc định) | Popup thông báo trên màn Lịch – CHG-028, chưa code |
| `SHARE_BONUS_DOUBLE_DAYS` | `14` (mặc định) | Ngày tháng 12 lượt thưởng chia sẻ ×2, cách nhau dấu phẩy; rỗng = tắt – CHG-029 |
| `WEEKEND_MAKEUP_ENABLED` | `true` (mặc định) | Câu nhắc chuyên cần, thẻ chuỗi và mở bù cuối tuần – CHG-030 |
| `EXCHANGE_SECRET` | chuỗi ≥ 32 ký tự (không mặc định) | Khóa băm số đổi quà; không đổi sau khi phát số – CHG-037 |

## 7. Dữ liệu vận hành (không thay đổi code)

| CHG | Nội dung |
|---|---|
| 003 | 142 câu "Chúc may mắn" (`seed/luck-gifts.json`, `npm run seed-luck`, chạy lại không trùng); tồn kho mỗi câu = 1 |
| 011 | Trọng số = số còn lại; nhân bản "Zai Zai vị Xoài" thành 8 quà (gốc + 7 vị), mỗi quà số lượng 2, trọng số 2 |
| 012 | Reset kết quả bốc 01/12 (trả mã voucher + `issued_count`); xóa cứng tài khoản Test, Hien; clone DB `bk1202` |
| 013 | Backup 03/12: `data/backup-20261203/` (`db.sql`, `db-before-deactivate.sql`, `uploads/`, `music/`) |

## 8. Ảnh hưởng và rủi ro

| Rủi ro | Mức | Giảm thiểu |
|---|---|---|
| Đăng nhập tự tạo tài khoản → gõ nhầm tên sẽ tạo tài khoản mới (khi `SIGNUP_OPEN=true`) | Trung bình | Đang đóng (`false`); ghi chú "Không đổi được đâu nhé!" |
| Người đăng ký tên của người khác trước (tên không đổi được) | Thấp | Admin tắt/đặt lại mật khẩu; D-051 đã chấp nhận rủi ro nhiều tài khoản |
| Trọng số tĩnh lệch dần so với tồn kho | Trung bình | Admin chỉnh lại khi cần; cân nhắc tự động hóa (chưa làm) |
| Nhạc/ảnh upload lớn làm đầy `data/` | Thấp | Giới hạn 20 MB/file; backup định kỳ |
| Xóa cứng user (CHG-012) mất lịch sử | Đã xảy ra | Từ nay dùng tắt tài khoản (CHG-016) |
| Tài liệu gốc mâu thuẫn hệ thống | Trung bình | Mục 10 |

Hoàn tác: CHG-015 → đặt `SIGNUP_OPEN=true`; CHG-016 → bật lại tài khoản (cột nullable có thể giữ nguyên); DB → khôi phục từ file backup mục 7.

## 9. Kiểm thử

- Typecheck sạch; **38/38** test Vitest (đăng nhập/đăng ký, đóng tạo tài khoản, tắt/bật tài khoản, câu đố – đáp án ẩn/hiện, upload nhạc, phân quyền).
- Chưa kiểm thử tự động: giao diện nút Tắt/Bật trong admin, popup trước đăng nhập, tự phát nhạc (cần trình duyệt thật); việc giữ nguyên lịch sử khi tắt tài khoản chưa có test riêng.

## 10. Tài liệu gốc cần đồng bộ (design đã đồng bộ ở CHG-019; còn lại chờ duyệt)

| Tài liệu | Phần | Cần đổi theo |
|---|---|---|
| `DECISION_LOG.md` | D-020, D-028/D-029, D-050, D-051 (+ quyết định mới: đăng nhập = đăng ký, tắt tài khoản, đóng đăng ký tạm) | 004, 006, 015, 016  (**đã đồng bộ – CHG-023**: ghi chú + D-076 → D-079) |
| `R1_REQUIREMENTS.md` | FR đăng ký / hồ sơ / quản lý người dùng; danh sách loại quà | 004, 006, 016  (**đã đồng bộ – CHG-023**, v1.2) |
| `design/SCREEN_SPECIFICATION.md` | SCR-002, SCR-003 (bỏ), SCR-001, SCR-007, SCR-009, SCR-012, POP-001, DLG-007 | 004–006, 008, 009, 016  (**đã đồng bộ – CHG-019**) |
| `design/USER_FLOW.md`, `SITEMAP.md` | Luồng đăng ký/onboarding | 006  (**đã đồng bộ – CHG-019**) |
| `tech/PROGRESS.md`, `TECH_PLAN.md` | Cổng 3100/5173, số test, API đăng ký | 001, 006  (**đã đồng bộ – CHG-023**, kèm `BUILD_GUIDE.md`, `README.md`) |

## 11. Các đợt thay đổi: nội dung, lý do, phạm vi

Lý do ghi theo lời yêu cầu của PO trong chat; khi PO không nêu lý do thì ghi "suy ra từ ngữ cảnh".

| Đợt | Thời gian | CHG | Nội dung | Lý do | Phạm vi (không đụng tới) |
|---|---|---|---|---|---|
| 1. Chạy được và có không khí | 01–02/12 | 001, 002, 003, 005 | Postgres local + cổng 3101/5180; nhạc tự phát; 142 câu "Chúc may mắn"; popup thể lệ trước đăng nhập | Cần chạy cho cả nhóm trong LAN; nhạc phải tự bật; kho quà có sẵn nội dung BTC soạn; mọi người cần đọc thể lệ ngay khi vào (suy ra từ ngữ cảnh) | Thuật toán bốc quà, lịch, phân quyền |
| 2. Tài khoản đơn giản hơn | 02/12 | 006, 007 | Đăng nhập = tạo tài khoản; tên đăng nhập = tên hiển thị; hồ sơ tùy chọn; đặt lại mật khẩu trong cài đặt; chỉnh chữ trang chủ / đăng nhập | PO muốn bỏ ma sát đăng ký (bắt buộc ảnh, sở thích, tên hiển thị riêng) | Phân quyền Admin/Super Admin, DLG-001 quên mật khẩu |
| 3. Mở rộng loại quà | 02/12 | 004, 008, 009, 010 | Loại "Quà tặng" + ảnh; câu đố có đáp án; bài hát phát mp3 trên web; xem trước đúng ngày | PO có quà vật thể cần loại riêng; câu đố cần đáp án để người chơi nhận được "phần thưởng" (đề xuất của PO); bài hát không phát được trên web; xem trước hiện ngày 8/12 sai | Các loại quà còn lại, công thức random |
| 4. Vận hành dữ liệu | 02–03/12 | 011, 012, 013 | Tồn kho / trọng số; nhân bản Zai Zai; reset kết quả 01/12; xóa user Test, Hien; backup | Chuẩn bị chạy thật 12 người; dọn dữ liệu thử; có bản sao lưu; đổi bài nền theo ý PO | Code (chỉ dữ liệu / file) |
| 5. Kiểm soát truy cập | 03/12 | 015, 016 | Đóng tạo tài khoản mới tạm thời; tắt / bật tài khoản (xóa mềm) | PO muốn chỉ cho người đang có tài khoản dùng tiếp; cần cách vô hiệu hóa tài khoản an toàn thay vì xóa cứng | Dữ liệu lịch sử, thuật toán bốc quà |
| 6. Quy tắc và tài liệu | 03/12 | 017, 018, 019 | Cổng cố định; Change Management; System Change Spec; đồng bộ tài liệu thiết kế | PO yêu cầu quản lý thay đổi chặt chẽ, design luôn khớp bản mới nhất | Code, DB, API |
| 7. Phase 2 – Quảng trường | 09/12 | 021, 022, 024 | Quảng trường 2.5D, bài chia sẻ hoá vật trang trí (mặc định ẩn danh, người chúc có thể tự chọn hiện tên – CHG-024), +1 lượt mở quà / ngày khi chia sẻ, số lượt mỗi ngày cấu hình được | PO muốn thêm hoạt động viết lời chúc / điều ước / tâm sự và thưởng lượt quay; sau đó muốn người chúc được chọn hiện tên | Đã code trên `wish_plaza`, user xác nhận 09/12; không đổi luật random, kho quà, tài khoản |

## 12. Danh mục màn hình đã đổi design và file design mới

Quy ước: **Spec** = mục trong `design/SCREEN_SPECIFICATION.md` (v1.1) · **Ảnh mới** = `design/ui-reference/screens-r1.1/` · "Superseded" = file cũ không còn là căn cứ triển khai.

| Màn / thành phần | Mức thay đổi | CHG | Thiết kế mới (file) | File cũ bị thay thế |
|---|---|---|---|---|
| **SCR-001** Đăng nhập → "Đăng nhập / Tạo tài khoản" | Đổi layout form, chữ, thêm biến thể đóng tạo tài khoản | 006, 007, 015 | Spec SCR-001 · `UI-SCR-001-390/1440.png` · `UI-SCR-001-signup-open-390/1440.png` | `screens/UI-SCR-001-390/1440.html` |
| **SCR-002** Đăng ký (B1–B3, desktop) | **Bỏ màn** | 006 | Spec SCR-002 (stub Superseded) | `screens/UI-SCR-002-*`, `WF-SCR-002` |
| **SCR-003** Hoàn thiện hồ sơ | **Bỏ màn** | 006 | Spec SCR-003 (stub Superseded) | `screens/UI-SCR-003-390`, `WF-SCR-003` |
| **POP-001** Thể lệ đổi quà | Đổi điều kiện hiện (trước đăng nhập) + chữ | 005 | Spec POP-001 · `UI-POP-001-390/390-full/1440.png` | `screens/UI-POP-001-*` |
| **SCR-004** Lịch | Đổi chữ dòng đếm ngược, ghi chú ngày 25, mục menu | 007, 006 | Spec SCR-004 · `UI-SCR-004-390/1440.png` | `screens/UI-SCR-004-390/1440.html` |
| **Menu tài khoản** | "Hồ sơ" → "Cài đặt tài khoản" | 006 | Spec "Dialog & overlay" · `UI-Menu-390.png` | `screens/UI-Menu-390.html` |
| **SCR-005** Thẻ quà (GiftCard) | Thêm biến thể Quà tặng; câu đố có đáp án + pháo tay; bài hát có trình phát | 004, 008, 009 | Spec SCR-005 · `COMPONENT_SPECIFICATION` (GiftCard) · xem trước trong `UI-SCR-009-*.png` | `screens/UI-SCR-005-types.html` (thiếu biến thể mới) |
| **SCR-007** Hồ sơ → "Cài đặt tài khoản" | Bỏ tên hiển thị, hồ sơ tùy chọn, đặt lại mật khẩu | 006 | Spec SCR-007 · `UI-SCR-007-390.png` | `screens/UI-SCR-007-390.html`, `WF-SCR-007` |
| **SCR-008** Kho quà | Thêm loại "Quà tặng" | 004 | Spec SCR-008 · `UI-SCR-008-1440.png` | `screens/UI-SCR-008-1440.html` |
| **SCR-009** Thêm / sửa quà | Loại mới, ảnh, Đáp án, tải file nhạc, ngày xem trước | 004, 008, 009, 010 | Spec SCR-009 · `UI-SCR-009-present/riddle/song-1440.png` | `screens/UI-SCR-009-1440.html` |
| **SCR-012** Người dùng + **DLG-009** | Thêm nút Tắt / Bật lại, badge "Đã tắt"; dialog mới | 016 | Spec SCR-012 · `UI-SCR-012-1440.png` · `UI-DLG-009-deactivate/reactivate-1440.png` | `screens/UI-SCR-012-1440.html` |
| **GL-04** Nhạc nền | Tự phát + thử lại | 002 | Spec GL-04 (không có ảnh mới: giao diện nút không đổi) | — (`UI-MUSIC-states` vẫn đúng về giao diện) |
| **SCR-015** Quảng trường (mới) | Màn mới 2.5D | 021 | Spec SCR-015 · `PLAZA_DESIGN_SPEC.md` · `screens-p2/P2-s01…s05` · prototype | — |
| **SCR-016** Chia sẻ (mới) | Form dạng lá thư | 021 | Spec SCR-016 · `screens-p2/P2-s06/s07/s08/s09/s14` | Bản v1 trên canvas (P2-Flow-Share) |
| **DLG-010** Đọc điều ước (mới) | Thẻ treo (gift tag) | 021 | Spec DLG-010 · `screens-p2/P2-s10/s11/s12` | — |
| **SCR-017** Bộ sưu tập điều ước (mới) | Panel / sheet | 021 | Spec SCR-017 · `screens-p2/P2-s13` | — |
| **SCR-004** Lịch | Thêm tab Quảng trường, banner chia sẻ, lượt thưởng | 021 | Spec SCR-004 (bổ sung Phase 2) | — |
| Màn **không đổi design** | SCR-006, SCR-010, SCR-011, SCR-013, SCR-014, DLG-001/002/003/004/005/006/008, OVL-001, DS-Foundations | — | giữ nguyên | — |

Tài liệu thiết kế đã đồng bộ: `SCREEN_SPECIFICATION.md`, `USER_FLOW.md` (UF-01, 02, 03, 05, 06, 09 + bảng quan hệ), `SITEMAP.md` (cây màn, route), `COMPONENT_SPECIFICATION.md` (AccountMenu, Countdown, GiftCard, GiftTypeBadge, GiftPreview, TagChipGroup, Stepper, UserStatusBadge, AudioUploadField, SolutionField), `ui-reference/README.md`. `RESPONSIVE_SPECIFICATION.md` (chỉ đánh dấu hai hàng SCR-002/003 là Superseded) và `DESIGN_VALIDATION_REPORT.md` (thêm ghi chú đầu trang). Giữ nguyên có chủ đích: `DESIGN_SYSTEM.md`, `DESIGN_DIRECTION.md`, `DESIGN_DISCOVERY.md` (lịch sử), `DESIGN_OVERVIEW.md`.

## 13. Vấn đề còn tồn tại về thiết kế

1. ~~Ảnh `screens-r1.1/` là ảnh chụp bản chạy, chưa vẽ lại trên canvas Design~~ → **đã vẽ lại ở CHG-020** (canvas trang "R1.1 · CHG-020", `screens-r1.1/*.html`); wireframe `WF-*` cũ của SCR-002, 003, 007 vẫn còn trong thư mục (đã gắn Superseded trong README).
2. ~~Chưa có thiết kế riêng~~ → **đã bổ sung ở CHG-020** cho: thẻ quà người chơi thật (Quà tặng, câu đố sau khi trả lời, bài hát có trình phát) – hiện dùng khung xem trước ở SCR-009; màn 390 của SCR-008/009/012 (admin mobile); trạng thái lỗi của form đăng nhập.
3. `DESIGN_DISCOVERY.md` còn nội dung SCR-002/003 cũ (tài liệu lịch sử, không dùng làm căn cứ).
4. ~~`DECISION_LOG.md` D-020, D-028/029, D-050, D-051 và `R1_REQUIREMENTS.md` vẫn mâu thuẫn với thiết kế mới~~ – đã đồng bộ ở CHG-023 (07/12/2026), chờ user xác nhận.
5. Tắt tài khoản chưa có test giao diện tự động.
6. Hiển thị câu pháo tay: thẻ dùng 3 emoji 👏; quy ước Design System là icon SVG – thiết kế R1.1 (CHG-020) dùng icon; code chưa sửa (cần CR riêng nếu muốn đồng bộ).
7. CHG-020 ghi thêm 7 điểm lệch spec ↔ bản chạy trong `design/ui-reference/README.md` – chờ user chốt.
8. **Repo lệch với hệ thống mô tả ở đây (C-27, phát hiện 07/12):** mục 6 ghi `PORT=3101`, web 5180, `DATABASE_URL` Postgres local, `SIGNUP_OPEN=false` và mục 7 ghi `data/backup-20261203/`; nhưng trong repo `.env` = `PORT=3100` (không có `DATABASE_URL` / `SIGNUP_OPEN`), `vite.config.ts` và `.claude/launch.json` = cổng 5173, backup và `data/music/` không được commit. Đây là cấu hình riêng của máy PO. **PO chọn giữ nguyên (09/12/2026, D-080)** – repo chỉ là bản mã nguồn, không đồng bộ cấu hình này vào repo.
9. Giao diện "Cài đặt tài khoản" bản mới, popup trước đăng nhập, nút Tắt / Bật chưa được kiểm tra lại trực quan sau 03/12 (`tests/` chỉ phủ API).

## 14. Xác nhận

| | |
|---|---|
| Duyệt bản đặc tả | _chưa có_ |
| Xác nhận hồi tố CHG-001 → 017 (`Implemented`) | _chưa có_ |
| Duyệt phạm vi cập nhật tài liệu gốc (mục 10) | _chưa có_ |
| Xác nhận hoàn tất CHG-019 (đồng bộ thiết kế) → `Implemented` | _chưa có_ |
| Xác nhận hoàn tất CHG-023 (đồng bộ tài liệu gốc 07/12/2026) → `Implemented` | _chưa có_ |
| Quyết định về lệch cấu hình repo / máy PO (C-27) | **Giữ nguyên** – PO chọn 09/12/2026 (D-080) |
