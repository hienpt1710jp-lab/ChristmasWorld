# Handoff – CHG-037 Đổi quà Giáng sinh (phát số bí mật + quay 2 vòng trên iPad)

| | |
|---|---|
| Trạng thái | **Approved** 21/12/2026 (PO duyệt trong chat, kèm 3 đề xuất Q-37.1 → Q-37.3) – chưa code |
| Nhánh | `gift_exchange`, tách từ `origin/expense_management` (96f6789) |
| Prototype | `docs/design/prototype/gift-exchange/index.html` (iPad ngang 1180 × 820 + dọc 820 × 1180, 6 trạng thái, quay được thật; Lịch desktop + mobile với POP-004 "nhấn giữ để xem số") |
| Số CHG | Bản thiết kế ghi **CHG-034** nhưng `doomsday` đã dùng CHG-034 → dùng **CHG-037** (expense_management đang ghi "Số CHG kế tiếp: CHG-037") |
| Số hiệu đề xuất | FR-050, FR-051 · BR-070 → BR-076 · AC-070 → AC-077 · **D-111 → D-113** (doomsday đã dùng D-110) · C-38 · SCR-019 · POP-004. Kiểm tra lại số kế tiếp trên nhánh trước khi ghi |

## 1. Yêu cầu PO (chat 21/12)
Trang đổi quà riêng, chỉ admin vào, thiết kế cho iPad A16 (ngang + dọc). Hệ thống phát số cho mọi tài khoản đang hoạt động (ngẫu nhiên, không trùng). Mỗi người xem số của mình trong popup; có nút để nhận / xem lại số; người dùng tự dán số lên quà ngoài đời. Màn quay có 2 vòng: vòng tên người nhận, vòng số món quà. Không ai bốc trúng quà của chính mình, không lộ người tặng. Trang khớp số – người tặng phía admin hiển thị giá trị đã băm thay cho tên.

Quyết định đã chốt: vắng / thiếu quà → **không xử lý** · phát số → **admin bấm "Phát số"** trên trang admin · quay → **2 bước** · quyền → **Admin + Super Admin** · popup số → **thẻ úp, nhấn giữ để xem** (không hiện số sẵn) · chữ bước 2 → "Mang quà tới để dưới chân cây thông vào ngày 24/12." · Q-37.1 đổi chữ "ghép quà" ở ô 25/12 / đếm ngược thành "đổi quà" · Q-37.2 **chưa** báo "Bạn nhận quà số nn" trên Lịch · Q-37.3 **có** "Làm lại từ đầu" cho Super Admin.

## 2. Đặc tả

### SCR-019 Đổi quà – `/admin/exchange` (Admin + Super Admin)
- Bố cục **toàn màn hình riêng** (không dùng sidebar AdminLayout), tối ưu iPad 1180 × 820 / 820 × 1180; vẫn dùng được trên desktop. Header: "‹ Quản trị" (→ `/admin`), tiêu đề "Đổi quà Giáng sinh" (Dancing Script), thanh bước **1 Phát số · 2 Bảng đối chiếu · 3 Quay đổi quà** (bước xong có dấu tick). Thêm mục **"Đổi quà"** (icon `gift`) vào NAV của AdminLayout.
- **Bước 1 – Phát số:** thẻ giữa màn: minh họa 3 thẻ số, "Phát số cho người tham gia", câu "N tài khoản đang hoạt động sẽ nhận ngẫu nhiên một số từ 01 đến N, không ai trùng ai…", khối khóa "Không ai – kể cả admin – xem được số nào của ai. Khi quay, không ai bốc trúng quà của chính mình.", nút đỏ **"Phát số cho N người"** → hộp xác nhận "Phát số cho N người?" / "Sau khi phát, số cố định…" / Hủy · Phát số. Thiếu `EXCHANGE_SECRET` → Banner lỗi "Chưa cấu hình EXCHANGE_SECRET trong .env – chưa phát số được." và nút bị khóa.
- **Phát thêm số:** sau khi đã phát, nếu có tài khoản đang hoạt động chưa có số **và chưa quay lượt nào** → nút "Phát thêm số cho n tài khoản mới" (số N+1…, xếp ngẫu nhiên trong nhóm mới). Đã quay ≥ 1 lượt → không phát thêm.
- **Bước 2 – Bảng đối chiếu:** trái: "N số đã phát · 01 → N", thanh "a / N người đã xem số" (đã bấm "Đã ghi số"), "Chưa xem số (k)" là chip **tên**, gợi ý "Nhắc họ mở web và bấm 'Số quà của tôi' trên Lịch.", nút "Bắt đầu quay đổi quà". Phải: lưới thẻ giấy **số · "Người tặng" · mã** (`1EBF·4724`), 4 cột. **Không** có tên hay trạng thái từng dòng; danh sách tên chưa xem tách riêng, không nối được với số.
- **Bước 3 – Quay:** thanh "Lượt i / N" + progress, nút "Kết quả (n)" mở sheet bên phải (danh sách #lượt · tên · số, mới nhất trên). Hai vòng quay: **"Người nhận · còn r"** (tên) và **"Số quà · còn s"** (số 2 chữ số). Kim chỉ ở **bên phải** mỗi vòng (chữ thắng đọc ngang), vành vàng có bóng đèn nhấp nháy, tâm navy (mũ Noel / hộp quà). Dưới mỗi vòng: ô kết quả ("Chưa quay" / tên / số). Nút chính: **"Quay người nhận"** (đỏ) → **"Quay số quà"** (vàng, phụ đề "Bước 2 / 2 · Quay số quà cho {tên}") → popup kết quả. Đang quay: nút khóa "Đang quay…". Space / Enter = bấm nút chính (bút trình chiếu). Ngang: 2 vòng cạnh nhau (đường kính ≈ min(40vw, 100vh − 380px)) + mũi tên giữa; dọc: 2 vòng cạnh nhau nhỏ hơn + khối "Kết quả gần đây" (6 dòng, 2 cột) bên dưới.
- **Popup kết quả:** thẻ giấy kem, pháo giấy, "LƯỢT i / N", **tên** (Dancing Script ~66 px, đỏ), "nhận món quà số", thẻ quà lớn có **số ~168 px**, "Mời {tên} lên nhận quà số {nn} nhé!", nút vàng "Lượt tiếp theo ›" (lượt cuối: "Xem tổng kết"). (Màn này là màn công bố cho cả phòng nên số to là đúng.)
- **Hoàn tất:** "Đổi quà hoàn tất!" + "N món quà đã tìm được chủ. Không ai nhận quà của chính mình." + lưới thẻ (số · tên · "Lượt i"), 5 cột ngang / 3 cột dọc.
- **Làm lại từ đầu** (chỉ Super Admin): nút nhỏ trên thanh bước 3 (hoặc menu "⋯"), xác nhận 2 lần → xóa kết quả quay, **giữ nguyên số đã phát**.
- Giảm chuyển động: quay 0,9 giây, không nhấp nháy, không pháo giấy.

### Không bốc quà của mình + không lộ người tặng (bắt buộc)
- Kết quả do **máy chủ** chọn và **lưu trước** khi vòng quay chạy; vòng quay chỉ dừng đúng ô máy chủ trả về. Tải lại trang giữa 2 bước vẫn giữ người nhận đang chờ quay số.
- Chọn người nhận: ngẫu nhiên (`crypto.randomInt`) trong những người có số và chưa nhận.
- Chọn số cho người nhận r (R = người chưa nhận, gồm r; S = số chưa ra):
  ```
  if |R| == 2: q = người còn lại; if own(q) ∈ S → trả own(q)      // để người cuối không dư đúng quà của mình
  trả ngẫu nhiên trong S \ {own(r)}
  ```
  Đã mô phỏng 200.000 lần (2–31 người): 0 lần tự nhận, 0 lần kẹt. Cần ≥ 2 người có số mới cho quay.
- **Vòng số luôn hiện đủ các số còn lại, kể cả số của người đang nhận** – không làm mờ / bỏ số nào.
- Không API nào trả số / mã của người khác cho người thường; API admin không trả cặp (tài khoản ↔ số).

### POP-004 Số quà của bạn (trên Lịch)
- Hiện khi: đã phát số, tài khoản có số, chưa bấm "Đã ghi số", ngày ≤ 25/12; nhường POP-001 (lượt vào đã hiện POP-001 thì để lần sau), thẻ quà / deep link `/?day=`, DLG-003, DLG-012; **ưu tiên trên POP-002 / POP-003** (lượt vào đã hiện POP-004 thì không hiện POP-002 – đặt `visit.announcementShown = true`). Không phụ thuộc `ANNOUNCEMENT_POPUP_ENABLED`.
- Nội dung: hero navy + dây đèn, kicker "ĐỔI QUÀ GIÁNG SINH · 25/12", tiêu đề "Số quà của bạn", **thẻ số úp** (hoa văn sao + icon mắt gạch), nút viền vàng **"Nhấn giữ để xem số"** + dòng nhỏ "Thả tay là số được che lại"; 3 bước: "Viết thật to số của bạn lên quà (hoặc in ra rồi dán)." · "Mang quà tới để dưới chân cây thông vào **ngày 24/12**." · "Giữ bí mật – đừng cho ai biết số của bạn nhé!"; khối "Mã đối chiếu của bạn: XXXX·XXXX / Chỉ dùng khi ban tổ chức cần kiểm tra"; nút đỏ **"Đã ghi số"**.
- **Nhấn giữ:** số (72 px desktop / 64 px mobile, Caveat Brush đỏ) chỉ hiện khi đang giữ nút hoặc thẻ (pointerdown + setPointerCapture; pointerup / pointercancel / lostpointercapture → che) hoặc giữ Space / Enter khi focus nút; blur nút, blur cửa sổ, `visibilitychange` → che. Khi úp, **số không nằm trong DOM** (gán text lúc giữ, xóa lúc thả); vùng `aria-live` đọc "Số quà của bạn là nn" lúc giữ. Chặn `contextmenu`, `touch-action: none`, `user-select: none`, `-webkit-touch-callout: none`. Nút đổi thành nền vàng "Thả tay để che số" khi đang giữ.
- "Đã ghi số" → `POST /api/me/exchange/ack` (đồng bộ mọi thiết bị), không tự hiện nữa. X / Esc → đóng tạm, lượt vào sau hiện lại. Bấm nền tối không đóng. Desktop: hộp 540 px; mobile (< 600): bottom sheet, nút full width. Dải GL-05 tạm dừng khi mở.
- **Nút trên Lịch** ngay dưới nút mở quà (desktop cột trái, 300 × 50, viền vàng; mobile full width): chưa ack "Nhận số quà của tôi" + nhãn đỏ "Mới"; đã ack "Số quà của tôi". Hiện từ lúc có số tới hết 25/12. Bấm → mở POP-004.

## 3. Kỹ thuật (theo code hiện có trên expense_management)
- **Cấu hình** `server/config.ts`: `EXCHANGE_SECRET` (chuỗi; hợp lệ khi ≥ 32 ký tự, còn lại coi như chưa cấu hình) → `config.exchangeSecret: string | null`. Thêm vào `.env.example`, `docs/tech/BUILD_GUIDE.md` §4 (kèm lệnh sinh: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`). **Không đổi sau khi đã phát số.**
- **DB** (`server/db/schema.ts` + `npm run db:generate` → `drizzle/0007_chg037_gift_exchange.sql` + snapshot):
  - `exchange_numbers(holder_hash text PK, number integer NOT NULL UNIQUE, issued_at timestamptz NOT NULL default now(), ack_at timestamptz)` – **không** có cột user id.
  - `exchange_draws(seq integer PK, recipient_user_id uuid NOT NULL UNIQUE → users, gift_number integer UNIQUE (NULL = đang chờ quay số), created_at, drawn_at, drawn_by uuid)`; tối đa 1 dòng gift_number NULL (kiểm tra trong transaction; trùng seq → 409).
  - `holder_hash = HMAC-SHA256(EXCHANGE_SECRET, users.id)` (hex). **Theo id, không theo tên** vì CHG-029 cho đổi tên. Mã hiển thị = 8 ký tự hex đầu, in hoa, dạng `XXXX·XXXX`.
- **Thuần logic** `shared/exchange.ts`: `pickGiftNumber(recipient, remainingRecipients, remainingNumbers, ownOf, randInt)`, `exchangeCode(hash)`, kiểu DTO dùng chung.
- **API** `server/modules/exchange.ts` (đăng ký trong `server/app.ts`; tên hiển thị = `users.username`; mọi response `Cache-Control: no-store`):
  - `GET /api/me/exchange` (requireUser) → `{ issued, visible, number: number|null, code: string|null, acknowledged }` – chỉ của chính mình; `visible` = đã phát & ngày VN ≤ `${eventYear}-12-25`.
  - `POST /api/me/exchange/ack` → đặt `ack_at` (nếu null), trả lại trạng thái.
  - `GET /api/admin/exchange` (requireAdmin) → `{ configured, activeCount, issuedCount, newAccounts, ackCount, notAckNames, table: [{ number, code }], draws: [{ seq, recipientName, number }], pending: { seq, recipientName } | null, remainingNames, remainingNumbers }`. Người tham gia của vòng quay = mọi tài khoản có số (kể cả đã tắt sau khi phát – "không xử lý").
  - `POST /api/admin/exchange/issue` – phát lần đầu (hoán vị ngẫu nhiên 1..N cho tài khoản đang hoạt động) hoặc phát thêm (N+1…); 409 nếu chưa cấu hình (`EXCHANGE_NOT_CONFIGURED`), đã quay lượt nào, hoặc không còn ai cần số.
  - `POST /api/admin/exchange/draw-recipient` – có lượt đang chờ → trả lại lượt đó (idempotent); hết người → 409.
  - `POST /api/admin/exchange/draw-gift` – cần lượt đang chờ (không có → 409); chọn số theo thuật toán trên, ghi `gift_number`, `drawn_at`, `drawn_by`.
  - `POST /api/admin/exchange/reset` (requireSuperAdmin) – xóa `exchange_draws`.
  - Nhật ký quản trị (`audit`): `exchange.issue` {count, from, to}, `exchange.draw_recipient` {seq, name}, `exchange.draw_gift` {seq, name, number}, `exchange.reset` – **không** ghi cặp tài khoản ↔ số đã phát.
  - `server/lib/backup.ts`: thêm 2 bảng (exchange_numbers chỉ có hash).
- **Web**
  - Route `/admin/exchange` dưới `RequireAdmin` nhưng **ngoài** `AdminLayout` (`web/src/main.tsx`); trang `web/src/pages/admin/exchange.tsx`; component `PrizeWheel` (SVG, quay bằng CSS transform; nhận danh sách mục + chỉ số đích + onDone); CSS `.ex-*` trong `web/src/styles/app.css` (port từ `prototype/gift-exchange/ipad.html`). Sau mỗi bước, cập nhật cache react-query.
  - POP-004 + nút: `web/src/components/exchange-number.tsx` (port từ `prototype/gift-exchange/cal-1440.html`, khối `nx-*`); tích hợp `web/src/pages/CalendarPage.tsx`: query `/api/me/exchange`; effect hiện POP-004 (600 ms sau khi lịch tải, cùng điều kiện nhường như POP-002 trừ cờ bật/tắt POP-002); effect POP-002 chỉ chạy khi query exchange đã xong và không cần POP-004; `WinnerTicker paused` thêm khi POP-004 mở; nút đặt ngay dưới CTA ở cả khối desktop (`hidden lg:block`) và mobile (`lg:hidden`).
  - Q-37.1: `web/src/components/calendar.tsx` – nhãn ô 25 "ngày Giáng sinh, ghép quà lúc 11:11" → "ngày Giáng sinh, đổi quà lúc 11:11"; đếm ngược "đến giờ ghép quà" / "Đến giờ ghép quà!" → "đổi quà".
- **Test** `tests/exchange.test.ts` (Vitest + fastify.inject, `createTestApp({ EXCHANGE_SECRET: "x".repeat(32) })`):
  1. Thuật toán: N = 2…40, nhiều lần ngẫu nhiên → không ai nhận số của mình, không kẹt, mỗi số dùng đúng 1 lần.
  2. Quyền: chưa đăng nhập 401; người thường gọi API admin 403; reset bởi Admin 403, Super Admin 200.
  3. Chưa cấu hình secret → `configured: false`, issue 409.
  4. Phát số: đúng số tài khoản **đang hoạt động** (tài khoản đã tắt không có số), số 1..N không trùng; phát lại khi không có ai mới → 409; tài khoản mới → phát thêm N+1; sau lượt quay đầu → phát thêm 409.
  5. `GET /api/me/exchange` trả đúng số + mã của chính mình; mã khớp đúng 1 dòng trong bảng admin; JSON admin **không chứa id tài khoản nào** và không có cặp tên ↔ số; ack làm giảm "chưa xem" và đồng bộ.
  6. Quay hết: draw-recipient 2 lần liên tiếp trả cùng người; draw-gift không có lượt chờ → 409; quay hết N lượt → không ai nhận số của mình, `remainingNumbers` luôn chứa cả số của người đang chờ.
  7. Reset giữ nguyên số. Backup có 2 bảng, `exchange_numbers` không có user id.
- **Tài liệu** sau khi code: `CHANGE_REQUESTS.md` (thêm CHG-037 – nội dung handoff này, sửa "Số CHG kế tiếp"), `CHANGELOG.md`, `DECISION_LOG.md` (D-111 → D-113, C-38), `R1_REQUIREMENTS.md`, `SYSTEM_CHANGE_SPEC.md`, `design/SCREEN_SPECIFICATION.md` (SCR-019, POP-004, SCR-004 nút), `design/SITEMAP.md`, `design/COMPONENT_SPECIFICATION.md`, `tech/BUILD_GUIDE.md`, `tech/PROGRESS.md`, `.env.example`.
- Rủi ro (C-38): ai giữ cả DB lẫn `.env` (máy chủ) vẫn dò được số; người ngồi cạnh chỉ thấy số khi chủ tài khoản đang nhấn giữ; người thấy ai dán số lên quà ngoài đời thì biết người tặng (ngoài phạm vi). Nên chạy thử trên iPad thật trước 24/12 rồi Super Admin "Làm lại từ đầu".
