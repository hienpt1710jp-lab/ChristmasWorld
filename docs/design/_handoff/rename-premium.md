# Handoff – Đổi tên · Premium thẻ ước · Popup chức năng mới (`rename-premium`)

| | |
|---|---|
| Trạng thái | **ĐỀ XUẤT thiết kế – Proposed, chưa duyệt.** Không ghi `Approved` vào tài liệu gốc trước khi PO xác nhận. Bản này đã sửa theo **góp ý PO 11/12/2026 (vòng 2 → 4)** – xem mục 0.2, 0.4, 0.5 |
| Change Request | **CHG-029** (số kế tiếp ghi ở cuối `docs/CHANGE_REQUESTS.md`). BA chép bản nháp ở mục 9.2 vào `CHANGE_REQUESTS.md` khi tiếp nhận |
| Ngày | 11/12/2026 · đề xuất bởi Claude (UI/UX) |
| Prototype | `docs/design/prototype/rename-premium/index.html` (mở trực tiếp, chạy offline). Khung riêng: `cal-1440.html`, `cal-390.html` (màn Lịch + POP-003 + banner lượt thưởng; thêm `?day=14` để xem ngày 14/12), `profile.html` (SCR-007 + DLG-011, trang responsive), `basket.html` (SCR-018 Giỏ quà có thẻ ước của thành viên) |
| Ảnh | `docs/design/ui-reference/screens-rename-premium/` – ảnh chính `<MÃ>-<1440\|390>.png`, ảnh trạng thái thêm hậu tố `-<trạng-thái>`. Mobile chụp 2×. Dữ liệu giả |
| Mã dùng | **POP-003** · **DLG-011** · **UF-12** · sửa **SCR-004** (chữ banner ngày 14/12), **SCR-005** (thân thẻ ước của thành viên), **SCR-007**, **SCR-016** (chữ lượt thưởng), **SCR-018** (thẻ ước của thành viên) |
| Mã không dùng | **SCR-019** (đổi tên nằm trong SCR-007 theo yêu cầu "tại màn hình /profile") · **GL-06** · **OVL-002** (không có thành phần toàn cục / lớp phủ mới). Để trống, không cấp số |
| Design System | Không thêm màu / font. Mọi mã màu trong prototype đều có trong `DESIGN_SYSTEM.md` hoặc đang dùng trong code (`#FFF8E4` nền vàng nhạt của CodeChip, `#7A5410` chữ vàng đậm của badge "Kho hết", `#E8EEF8` nền Banner info, `#FBE9EA` banner lỗi…). Thêm **2 minh họa SVG** cho hero POP-003 (hòm thư + vé "+1" / "+2", thẻ tên + huy hiệu Premium) vẽ bằng token có sẵn |

---

## 0. Tóm tắt – đọc trước

| Yêu cầu | Thiết kế đề xuất |
|---|---|
| 1. Đổi tên user tại `/profile` | SCR-007 thêm khối **"Tên của bạn"** đứng đầu sheet, lưu độc lập. **Một tên duy nhất** – vừa để đăng nhập vừa hiện với mọi người (`users.username` + `display_name` đổi cùng lúc). Đổi tên thì **lần sau đăng nhập bằng tên mới**, tên cũ không dùng được nữa (mục 0.3). Có dòng xem trước trên dải tuần lộc. Không trùng tên người khác |
| 2a. Popup báo chức năng "viết lời chúc để bốc thăm" | **POP-003** trang 1 "Viết lời chúc, thêm lượt mở quà": ai viết lời chúc ở Quảng trường cũng được thêm lượt (mỗi người 1 lần / ngày như hệ thống đang chạy); **ngày 14/12 được +2 lượt**. Banner trên Lịch ngày 14/12: "Viết một lời chúc ở Quảng trường để nhận +2 lượt mở quà (duy nhất hôm nay)", các ngày khác giữ chữ hiện tại |
| 2b. Popup báo đổi tên cho "Premium" | **POP-003** trang 2 "Đổi tên – đặc quyền Premium" có khối **PremiumOffer**: "Tặng hệ thống 1 thẻ ước vào kho quà. Ai bốc trúng thẻ, bạn sẽ làm 1 điều bất kỳ người đó yêu cầu." **Đồng ý** (lưu ngay, không rút lại) → server **thêm 1 thẻ "Làm theo ý mình" vào kho quà** gắn `giver_user_id`; thẻ hiện tên hiện tại của người tặng; Giỏ quà ghi "Danh tính thật sẽ được công bố vào ngày 25/12" – app không tự công bố, BTC công bố. **Không đồng ý** vẫn đổi tên được. Đổi ý **một chiều** Không → Đồng ý (DLG-011) |
| 3. Ai đã xem tin 2 chức năng cũ thì không hiện lại; ai chưa xem thì hiện cả cũ và mới – nếu không đáp ứng được thì từ nay chỉ hiện chức năng mới | **Theo góp ý PO: từ nay chỉ hiện chức năng mới.** POP-003 có 2 trang cho mọi người. Tin 10/12 (`2026-12-10-gio-qua`: Giỏ quà + Tuần lộc đưa tin) đổi hạn `to` thành `2026-12-11` → từ 12/12 không hiện cho ai nữa |

### 0.1 Vì sao bỏ trang tóm tắt tin 10/12

"Đã xem" của POP-002 chỉ lưu ở trình duyệt (`localStorage cw-announce-seen:<userId>`, C-34), nên hệ thống không xác nhận chắc được ai chưa xem tin 10/12 (đổi máy, xóa dữ liệu duyệt web). PO chọn: không xác nhận được thì coi như từ nay không nhắc lại Giỏ quà và Tuần lộc đưa tin. Cách làm gọn nhất là rút hạn tin cũ (một dòng dữ liệu), không thêm logic chọn trang.

### 0.2 Thay đổi so với bản đề xuất trước (góp ý PO 11/12)

| # | Góp ý | Đã sửa |
|---|---|---|
| 1 | Ai viết lời chúc cũng +1 lượt, không chỉ lời chúc đầu tiên. 14/12: +2 lượt, banner "Viết một lời chúc ở Quảng trường để nhận +2 lượt mở quà (duy nhất hôm nay)"; ngày khác giữ chữ hiện tại. Bỏ dòng "+1 lượt bốc…" và "Lượt thưởng…" | Bỏ cụm "lời chúc đầu tiên" ở popup và Quảng trường (dễ hiểu nhầm là chỉ người viết đầu tiên mới được). POP-003 trang 1 còn 1 gạch đầu dòng. Thêm luật ×2 ngày 14/12 (BR-068) và chữ "+2" ở SCR-004, SCR-016, SCR-015 ngày 14/12. Giữ giới hạn mỗi người 1 lần / ngày – cần PO xác nhận (Q-29.12) |
| 2 | Bỏ trang "Có thể bạn đã lỡ · Tin 10/12" | POP-003 luôn 2 trang; tin 10/12 hết hạn 11/12 (BR-069) |
| 3 | Premium = tặng 1 thẻ ước vào kho quà; đồng ý thì thêm thẻ "Làm theo ý mình" ghi tên người tặng (lưu theo `user_id`); danh tính thật công bố 25/12 trong Giỏ quà; không đồng ý vẫn đổi tên; đổi ý vẫn giữ nhưng theo logic thêm thẻ; mỗi người tối đa 1 thẻ | PremiumOffer mới (vòng 3: bỏ bước hỏi lại và ghi chú – xem 0.4); cột mới `gifts.giver_user_id` (unique) – mục 8; thẻ ước của thành viên ở SCR-005 / SCR-018 (BR-065 → BR-067) |
| 4 | Đổi tên thì đăng nhập bằng tên nào? Ghi chú khó hiểu. Không cho đổi ý Đồng ý → Không đồng ý. Premium hiện "Đã hứa…", không phải Premium hiện "Đổi ý". Bỏ dòng "Không lên Premium, đổi tên thoải mái" | (vòng 2) ô chỉ đọc "Tên đăng nhập" – **đã thay ở vòng 4**: một tên duy nhất, đăng nhập bằng tên mới (mục 0.3); BR-058 một chiều; PremiumStatus mới |

### 0.4 Góp ý PO 11/12 – vòng 3 (đã sửa)

| Góp ý | Đã sửa |
|---|---|
| "Ai viết cũng được…" → "Ông già Noel sẽ thưởng thêm cho bạn 1 lượt mở quà mỗi ngày." | POP-003 trang 1 |
| "riêng hôm nay 14/12 là +2 lượt" → "duy nhất hôm nay 14/12 được +2 lượt" | POP-003 trang 1 ngày 14/12: "… Ông già Noel sẽ thưởng thêm cho bạn 1 lượt mở quà mỗi ngày – duy nhất hôm nay 14/12 được **+2 lượt**." |
| Bỏ toàn bộ "Chắc chưa? … Để mình nghĩ thêm" | POP-003 và DLG-011: bấm "Đồng ý" là lưu và thêm thẻ ngay. Ảnh `*-hoi-lai` đã gỡ |
| Bỏ "Đồng ý rồi thì…" | Bỏ dòng ghi chú dưới 2 nút ở POP-003 và DLG-011. Luật một chiều giữ nguyên (nút "Không đồng ý" khóa sau khi Đồng ý) |
| "Tuyết Nhi phải làm theo ý bạn một lần" → "… có thể không biến bạn thành tỷ phú, nhưng sẽ cố gắng giúp một điều ước nhỏ thành hiện thực." | Nội dung thẻ ước của thành viên ở SCR-005 / SCR-018 và DTO |

### 0.5 Góp ý PO 11/12 – vòng 4 (đã sửa)

| Góp ý | Đã sửa |
|---|---|
| "Ra Quảng trường, … Cây thông chung" → "Cây thông Quảng trường đang chờ treo lời chúc của bạn" | POP-003 trang 1 (ngày thường và 14/12) |
| Không yêu cầu giữ tên đăng nhập; đổi tên thì đăng nhập bằng tên mới | Mục 0.3. Kéo theo: bỏ chữ "tên hiển thị" ở POP-003 / DLG-011 ("được đổi tên", "Thẻ ghi tên hiện tại của bạn") |
| Bỏ "Tuyết Nhi chính là … muốn nhé." | Bỏ trạng thái công bố trong app (GiverBox xanh, chip "{tên} là {tên đăng nhập}", ảnh `SCR-018-*-cong-bo`). Giỏ quà chỉ còn: chip "Danh tính: công bố 25/12" + "Người tặng thẻ: **{tên}** · Danh tính thật sẽ được công bố vào ngày 25/12. Đoán thử xem là ai?" (bỏ "ngay tại đây lúc 11:11" vì app không còn tự công bố). API không bao giờ gửi danh tính người tặng; BTC công bố – Q-29.13 |

### 0.3 Đổi tên thì đăng nhập bằng tên mới (góp ý PO 11/12, vòng 4)

Bản trước đề xuất giữ tên đăng nhập cố định. PO không yêu cầu điều đó → bản này dùng **một tên duy nhất**:

- Ô "Tên đăng nhập & tên hiển thị" ở SCR-007; dòng gợi ý "Đổi tên thì lần sau đăng nhập bằng tên mới nhé."; toast sau khi lưu "Đã đổi tên thành «{tên}» – lần sau đăng nhập bằng tên này nhé."
- Đổi tên = cập nhật `users.username`, `username_lower`, `display_name` cùng lúc. Phiên đang đăng nhập, mật khẩu giữ nguyên. Tên cũ **không** đăng nhập được nữa.
- Màn đăng nhập gõ tên cũ → lỗi chung như sai tên / mật khẩu (không gợi ý tên mới – để không lộ ai đã đổi thành ai, giữ bí mật cho thẻ ước). Ai quên tên mới thì hỏi Super Admin (SCR-010 hiện tên hiện tại; lịch sử đổi tên ở `audit_logs`).
- Bỏ ô chỉ đọc "Tên đăng nhập · Không đổi", bỏ trạng thái "tài khoản cũ chưa đặt tên hiển thị riêng" và ảnh `SCR-007-390-trong` (không còn hai tên).

---

## 1. SCREEN_SPECIFICATION.md

### 1.1 Chèn sau bảng của mục `## SCR-007 · Cài đặt tài khoản (trước là "Hồ sơ cá nhân" – CHG-006)` (ngay trước `## SCR-008 · Kho quà online`)

```markdown
### SCR-007 · Bổ sung: đổi tên + trạng thái Premium (CHG-029 – đề xuất, chưa duyệt)

| Mục | Spec |
|---|---|
| Requirement | FR-044, FR-045 · BR-054 → BR-058, BR-065 (số đề xuất – BA cấp chính thức) · Should |
| Prototype / ảnh | `prototype/rename-premium/profile.html` · `ui-reference/screens-rename-premium/SCR-007-1440*.png`, `SCR-007-390*.png` |
| Thay đổi so với bảng trên | **Thêm** khối "Tên của bạn" đứng đầu sheet (trên "Thông tin cá nhân"). **Bỏ** ô chỉ đọc "Tên đăng nhập (cũng là tên hiển thị)" + "Không đổi được" trong "Thông tin cá nhân" – nay sửa được ở khối mới. Header: dòng tên = tên hiện tại; dưới tên: huy hiệu **Premium** (chỉ khi đã tặng thẻ ước) + vai trò |
| Layout – khối Tên của bạn | Tiêu đề h2 **"Tên của bạn"** + nhãn vàng **"Mới"** (sao 4 cánh; bỏ sau 24/12). TextField nhãn **"Tên đăng nhập & tên hiển thị"**, bộ đếm `n/30`, `maxlength=30`, `autocomplete=username`; helper **"2–30 ký tự: chữ có dấu, số, khoảng trắng và . _ - · Đổi tên thì lần sau đăng nhập bằng tên mới nhé."** **NamePreview** – "Trên dải tuần lộc khi bạn trúng quà, mọi người sẽ thấy:" + dải mini "**{tên}** đã trúng **Voucher cà phê**" (cập nhật theo phím). **PremiumStatus** – hàng nền `--snow-50` bo 14. Nút phụ **"Lưu tên mới"** |
| Layout – breakpoint | < 768: 1 cột. 768 – 1279: thẻ 720, 1 cột. ≥ 1280: thẻ 960, 2 cột `1fr 340` – cột trái: Tên của bạn → Thông tin cá nhân; cột phải: Đặt lại mật khẩu → Đăng xuất |
| Nội dung chữ – PremiumStatus | **Premium** (đã tặng thẻ ước): huy hiệu vàng "Premium" · "Đã hứa tặng 1 thẻ ước vào kho quà." · **không có nút** (không rút lại được). **Thành viên thường** (đã chọn Không đồng ý): huy hiệu "Thành viên thường" · nút link **"Đổi ý ›"** (`aria-label` "Đổi ý – xem lại lời mời Premium") – không có câu mô tả. **Chưa trả lời**: huy hiệu viền "Chưa trả lời" · "Lời mời Premium đang chờ bạn." · link "Xem lời mời Premium ›" |
| Kiểm tra (client + server, cùng quy tắc) | Như BR-009 (tên đăng nhập): chuẩn hóa NFC, gộp khoảng trắng, bỏ khoảng trắng đầu / cuối. Trống → **"Hãy nhập tên."** · < 2 ký tự → **"Tên cần ít nhất 2 ký tự."** · sai ký tự / bắt đầu bằng dấu → **"Tên 2–30 ký tự, bắt đầu bằng chữ hoặc số; chỉ dùng chữ, số, khoảng trắng và . _ -"** · giống hệt tên hiện tại → **"Tên mới đang giống tên hiện tại."** · trùng (không phân biệt hoa / thường) tên hiện tại của tài khoản khác → **"Tên «{tên}» đã có người dùng. Chọn tên khác nhé."** (409). Lỗi dưới ô (icon + chữ `--error-700`, viền đỏ, `aria-invalid`), focus về ô |
| Lưu | "Lưu tên mới" → "Đang lưu…" + spinner, ô chỉ đọc → toast **"Đã đổi tên thành «{tên}» – lần sau đăng nhập bằng tên này nhé."**, header + avatar chữ tắt + menu cập nhật ngay; thẻ ước đã tặng (nếu có) hiện tên mới ở mọi nơi. Phiên đăng nhập giữ nguyên. Lỗi mạng / 5xx: Banner error đầu khối **"Chưa lưu được tên mới. Kiểm tra kết nối rồi thử lại nhé – tên cũ vẫn giữ nguyên."** + "Thử lại" |
| Trạng thái | Bình thường · Đang sửa (xem trước, bộ đếm) · **Đang tải**: skeleton · Đang lưu · Đã lưu (toast) · 5 lỗi kiểm tra · Lỗi mạng · Tên dài 30 ký tự · **Vào từ POP-003** |
| Lối vào / ra | Menu tài khoản → "Cài đặt tài khoản" · POP-003 "Đổi tên ngay" → `/profile#ten-hien-thi`: cuộn tới khối, focus ô tên + bôi đen sẵn, viền vàng sáng 1 lần 1,8 s (giảm chuyển động: viền tĩnh). PremiumStatus → DLG-011. Rời trang khi tên đã sửa chưa lưu → DLG-007 |
| a11y | Khối là `section` có `aria-labelledby` + `tabindex=-1` (đích neo). Bộ đếm `aria-hidden`. NamePreview `role=img`. PremiumStatus `aria-live=polite` + `tabindex=-1` (DLG-011 đóng sau khi tặng thẻ → nút đã mở hộp thoại không còn → focus về dòng này) |
```

**Khi CR được duyệt**, sửa dòng `Layout` của bảng SCR-007 hiện có: thay "(Tên đăng nhập – cũng là tên hiển thị, chỉ đọc, "Không đổi được" · …)" bằng "Khối **Tên của bạn** (xem Bổ sung CHG-029) · Sheet **"Thông tin cá nhân (không bắt buộc)"**"; dòng `Artboard (hiện hành)` thêm `screens-rename-premium/SCR-007-*`.

### 1.2 Chèn sau mục `## POP-002 · Popup thông báo (mới – CHG-028)` (ngay trước `## GL-04 · Nhạc nền + nút bật / tắt (mới – DQ-08)`)

```markdown
## POP-003 · Popup chức năng mới 12/12: Lời chúc + Đổi tên Premium (CHG-029 – đề xuất, chưa duyệt)

| Mục | Spec |
|---|---|
| Mục đích | Báo 2 chức năng: viết lời chúc ở Quảng trường để có thêm lượt mở quà (CHG-021 / 022 – đã có; 14/12 ×2) và đổi tên kèm lời mời Premium tặng thẻ ước (CHG-029) |
| Requirement | FR-043 (giữ), FR-045, FR-049 · BR-051 → BR-053 (giữ), BR-057, BR-058, BR-065, BR-068, BR-069 (đề xuất) · Should |
| Prototype / ảnh | `prototype/rename-premium/index.html` (+ `cal-1440.html`, `cal-390.html`, `?day=14`) · `ui-reference/screens-rename-premium/POP-003-*.png` |
| Khung | Đúng khung POP-002: theme **night**, nhãn **"Mới"**, dây đèn, mép giấy, nút X, chấm trang, "Đóng" + nút chính đỏ. Desktop hộp 520; mobile bottom sheet. **2 trang cho mọi người** |
| Thông báo | id **`2026-12-12-loi-chuc-doi-ten`** · `from 2026-12-12` → `to 2026-12-24` (Q-29.7) |
| Tin 10/12 | Sửa `web/src/announcements/2026-12-10-gio-qua.tsx`: `to: "2026-12-13"` → **`"2026-12-11"`**. Từ 12/12 tin này hết hạn → không hiện cho ai, kể cả người chưa xem (BR-069) |
| Khi nào hiện | Như BR-051, BR-052 (đã đăng nhập, ở SCR-004, lịch tải xong + 600 ms, nhường POP-001 / OVL-001 / thẻ quà / deep link / DLG-003, tối đa 1 thông báo / lượt vào) |
| Trang 1 "Viết lời chúc" | Minh họa **hòm thư** đỏ phủ tuyết nhận lá thư viền thư hàng không + vé vàng "**+1**" (ngày 14/12: "**+2**"). Nhãn "TÍNH NĂNG MỚI · 12/12". Tiêu đề **"Viết lời chúc, thêm lượt mở quà"**. Đoạn – ngày thường: "Cây thông Quảng trường đang chờ treo lời chúc của bạn. Ông già Noel sẽ thưởng thêm cho bạn 1 lượt mở quà mỗi ngày." · ngày 14/12: "Cây thông Quảng trường đang chờ treo lời chúc của bạn. Ông già Noel sẽ thưởng thêm cho bạn 1 lượt mở quà mỗi ngày – duy nhất hôm nay 14/12 được **+2 lượt**." Gạch đầu dòng (chỉ 1): [star] "Mặc định ẩn danh – muốn thì ký tên". **Bỏ** 2 dòng cũ "+1 lượt bốc cho lời chúc đầu tiên mỗi ngày…" và "Lượt thưởng dùng trước 23:59…". Nút "Tiếp ›" |
| Trang 2 "Đổi tên Premium" | Minh họa **thẻ tên** + huy hiệu Premium + bút chì đỏ. Tiêu đề **"Đổi tên – đặc quyền Premium"** (36 / 32). Đoạn: "Chán cái tên cũ? Thành viên Premium được đổi tên ngay trong Cài đặt tài khoản." Khối **PremiumOffer** (xem dưới). Nút chính **"Đổi tên ngay ›"** → `/profile#ten-hien-thi` |
| PremiumOffer – chữ | Con dấu sao · "ĐIỀU KIỆN LÊN PREMIUM" · "Tặng hệ thống **1 thẻ ước** vào kho quà. Ai bốc trúng thẻ, bạn sẽ làm **1 điều bất kỳ** người đó yêu cầu." · dòng phụ "Thẻ ghi tên hiện tại của bạn – danh tính thật được công bố ngày 25/12." · "Bạn đồng ý chứ?" · **"Đồng ý"** / **"Không đồng ý"** · vùng kết quả. **Không có ghi chú** dưới 2 nút |
| PremiumOffer – hành vi | **Không bắt buộc** chọn (Q-29.3). **"Không đồng ý"** → lưu ngay (`PUT /api/profile/premium {choice:"no"}`) → "**Đã ghi nhận.** Không sao, hệ thống rộng lượng lắm: bạn vẫn đổi tên được như thường." **"Đồng ý"** → lưu ngay, **không hỏi lại** (`{choice:"yes"}`, thêm thẻ vào kho) → spinner "Đang cất thẻ ước vào kho…" → icon sao + "**Đã ký!** Chào thành viên Premium. Thẻ ước ghi tên **{tên hiển thị}** đã vào kho quà. Muốn giữ bí mật tới 25/12 thì đổi tên ngay nhé." → nút "Không đồng ý" **khóa** (`disabled`, viền `#AFC1D7`, chữ `#6F87A8`). Lỗi: "Chưa cất được thẻ ước vào kho." / "Chưa lưu được lựa chọn." + **"Thử lại"** + "Không sao – bạn vẫn đổi tên được như thường." – không chặn đóng popup. Đã có lựa chọn ở server (máy khác) → mở popup thấy sẵn |
| Hành động | Như POP-002: "Tiếp", chấm trang, ← →; X / "Đóng" / Esc / nút chính trang cuối → đóng. Bấm nền tối không đóng |
| Ghi "đã xem" | Mọi cách đóng ghi `2026-12-12-loi-chuc-doi-ten` (chỉ id này) |
| Trong lúc mở | Như POP-002: GL-05 tạm dừng, nhạc giữ, trang dưới không cuộn |
| Chuyển động | Như POP-002. Giảm chuyển động: chỉ hiện dần, spinner quay chậm |
| a11y | Như POP-002. PremiumOffer: 2 nút `aria-pressed` trong `role=group` nhãn "Bạn đồng ý chứ?"; kết quả trong `role=status aria-live=polite`; sau khi lưu focus ở nút đã chọn. Nút khóa là `disabled` (Tab bỏ qua). ← → không lật trang khi focus ở PremiumOffer |
| Không hiện | `ANNOUNCEMENT_POPUP_ENABLED=false` · ngoài 12 → 24/12 · đã xem trên trình duyệt này. Lời mời Premium vẫn trả lời được ở SCR-007 → DLG-011 |
```

### 1.3 Mục `## SCR-004 · Bổ sung Phase 2` – sửa dòng `Banner`

`| Banner | Khi hôm nay chưa nhận lượt thưởng (01 → 24/12): "Viết một lời chúc ở Quảng trường để nhận +1 lượt mở quà hôm nay" + nút "Đến Quảng trường" |` → 

```markdown
| Banner | Khi hôm nay chưa nhận lượt thưởng (01 → 24/12): "Viết một lời chúc ở Quảng trường để nhận +1 lượt mở quà hôm nay" + nút "Đến Quảng trường". **Ngày 14/12 (CHG-029, đề xuất):** "Viết một lời chúc ở Quảng trường để nhận **+2 lượt** mở quà (duy nhất hôm nay)" – cụm "+2 lượt" đậm. Ảnh `screens-rename-premium/SCR-004-*-loi-chuc-14-12` |
| Lượt thưởng ×2 (14/12) | Nhận thưởng ngày 14/12 → +2 lượt; CTA theo CHG-022 ("Mở thêm 1 quà · lượt thưởng" khi chỉ còn lượt thưởng – lặp 2 lần) |
```

### 1.4 Mục `## SCR-016 · Chia sẻ Giáng sinh của bạn (mới)` và `## SCR-015` – chữ lượt thưởng (sửa chữ, không đổi layout)

| Chỗ | Hiện tại | Ngày thường (mới) | Ngày 14/12 |
|---|---|---|---|
| SCR-016 dòng thưởng – chưa nhận | "Lời chúc đầu tiên hôm nay: +1 lượt mở quà" | "Viết lời chúc hôm nay: +1 lượt mở quà" | "Viết lời chúc hôm nay: +2 lượt mở quà (duy nhất hôm nay)" |
| SCR-016 dòng thưởng – đã nhận | "Hôm nay bạn đã nhận +1 lượt — vẫn gửi tiếp được, không cộng thêm lượt." | Giữ | "Hôm nay bạn đã nhận +2 lượt — vẫn gửi tiếp được, không cộng thêm lượt." |
| SCR-016 thẻ thành công – vé vàng | "+1 lượt mở quà hôm nay · …" | Giữ | "+2 lượt mở quà hôm nay · …" |
| SCR-015 hộp Hòm thư (`PlazaPage` desc) | "… Lời chúc đầu tiên hôm nay được +1 lượt mở quà." | "… Viết lời chúc hôm nay để nhận +1 lượt mở quà." | "… Viết lời chúc hôm nay để nhận +2 lượt mở quà (duy nhất hôm nay)." |
| SCR-015 chip header | "Chia sẻ để nhận +1 lượt" / "Đã nhận +1 lượt hôm nay" (`data-s` "+1") | Giữ | "Chia sẻ để nhận +2 lượt" / "Đã nhận +2 lượt hôm nay" (`data-s` "+2"); `aria-label` "… thêm 2 lượt mở quà hôm nay" |
| SCR-015 toast khi bấm chip đã nhận | "Bạn đã nhận +1 lượt hôm nay. …" | Giữ | "Bạn đã nhận +2 lượt hôm nay. …" |

Chữ lấy số từ API (`bonusAmountToday`), không viết cứng "14/12" ở web – trừ cụm "(duy nhất hôm nay)" hiện khi số > 1.

### 1.5 Mục `## SCR-005 · Mở quà / Thẻ quà` – thêm dòng sau dòng cuối bảng

```markdown
| Thẻ ước của thành viên (CHG-029 – đề xuất) | GiftCard biến thể `wish` (viền vàng khâu, sao 56, badge "Hiếm · mỗi người tối đa 1 thẻ") khi quà có `giver`: tiêu đề 'Thẻ "Làm theo ý mình"' · nội dung "**{tên hiện tại của người tặng}** có thể không biến bạn thành tỷ phú, nhưng sẽ cố gắng giúp một điều ước nhỏ thành hiện thực." (tên đỏ đậm) · thêm **GiverBox** dưới badge: icon phong thư trên tròn navy + "Người tặng thẻ: **{tên}**" + "Danh tính thật sẽ được công bố vào ngày 25/12. Đoán thử xem là ai?" (nền trắng viền `--star-600`). Không đổi theo giờ – app không tự công bố danh tính (BTC công bố, Q-29.13). **Web (≥ 768): thẻ / modal của thẻ ước thành viên rộng 560** (thay 520 / 480) để câu vừa 2 dòng với tên ≤ 12 ký tự (`text-wrap: balance`); mobile giữ full width. Ảnh `screens-rename-premium/SCR-018-*-mo` |
```

### 1.6 Mục `## SCR-018 · Giỏ quà (mới – CHG-027)` – thêm dòng sau dòng cuối bảng

```markdown
| Thẻ ước của thành viên (CHG-029 – đề xuất) | GiftTagCard kiểu "Thẻ ước" (nền vàng nhạt, viền nét đứt vàng). Tên loại "Thẻ làm theo ý mình" · tiêu đề 'Thẻ "Làm theo ý mình"' · mô tả "**{tên hiện tại của người tặng}** có thể không biến bạn thành tỷ phú, nhưng sẽ cố gắng giúp một điều ước nhỏ thành hiện thực." (tối đa 2 dòng, cắt "…" như mọi thẻ) · chân thẻ: chip vàng (`#FFE9AE`, chữ #1B1405, icon ổ khóa) **"Danh tính: công bố 25/12"** · "Xem quà" → GiftCard như SCR-005. Nằm trong nhóm lọc "Thẻ ước". Prototype `prototype/rename-premium/basket.html` · ảnh `screens-rename-premium/SCR-018-*` |
```

### 1.7 Chèn sau mục `## SCR-018 · Giỏ quà (mới – CHG-027)` (ngay trước `## Dialog & overlay`)

```markdown
## DLG-011 · Lời mời Premium (CHG-029 – đề xuất, chưa duyệt)

| Mục | Spec |
|---|---|
| Mục đích | Trả lời lời mời Premium ngoài popup (popup đã đóng, chưa chọn, đổi ý Không → Đồng ý, popup bị tắt) |
| Requirement | FR-045 · BR-057, BR-058, BR-065 (đề xuất) |
| Prototype / ảnh | `prototype/rename-premium/profile.html` · `ui-reference/screens-rename-premium/DLG-011-*.png` |
| Mở từ | SCR-007 → PremiumStatus: "Xem lời mời Premium ›" (chưa trả lời) hoặc **"Đổi ý ›"** (thành viên thường). Premium không có lối mở |
| Dạng | Dialog chuẩn: < 768 bottom sheet có tay nắm, bo trên 28; ≥ 768 dialog giữa màn, tối đa 480, bo 24 |
| Nội dung | Huy hiệu Premium · **"Lời mời Premium"** · "Thành viên Premium được đổi tên. Đọc kỹ điều kiện rồi hãy chọn nhé." · **PremiumOffer** (giống POP-003, không có ghi chú) · nút chính **"Xong"** |
| Hành vi | Mở → nút đã lưu được chọn sẵn. Bấm là lưu ngay. Đồng ý → thêm thẻ vào kho (`source: "profile"`) → PremiumStatus + huy hiệu header đổi ngay, nút "Không đồng ý" khóa, hộp thoại vẫn mở. Đóng: X, "Xong", Esc, bấm nền tối → focus về nút đã mở; nếu nút đó đã biến mất (vừa thành Premium) → focus về PremiumStatus |
| Trạng thái | Chưa trả lời · Không đồng ý · Đang cất thẻ · Đã tặng (khóa) · Lỗi lưu (+ "Thử lại") |
| a11y | `role=dialog aria-modal aria-labelledby aria-describedby`; focus vào hộp thoại khi mở, Tab vòng (bỏ qua nút khóa) |
```

### 1.8 Bảng `## Dialog & overlay` – chèn dòng sau dòng `| DLG-006 / 007 / 008 | …`

```markdown
| DLG-011 | Bottom sheet → dialog 480 | "Lời mời Premium" · PremiumOffer (bấm là lưu; Đồng ý = tặng thẻ ước, không rút lại) · "Xong" (CHG-029 – đề xuất) | `screens-rename-premium/DLG-011-*` |
```

### 1.9 Khi duyệt

Dòng `Phiên bản` đầu file thêm: `1.6 – dd/12/2026 (CHG-029: SCR-007 đổi tên (tên đăng nhập = tên hiển thị), POP-003, DLG-011, thẻ ước của thành viên ở SCR-005 / SCR-018, lượt thưởng ×2 ngày 14/12)`.

---

## 2. COMPONENT_SPECIFICATION.md

### 2.1 Bảng `## 7. Popup thông báo (CHG-028)` – chèn các dòng sau dòng cuối (`| **Nút** | …`)

```markdown
| **AnnouncementPage – bổ sung (CHG-029)** | `body` / `bullets` nhận hàm theo ngày (`(today) => …`) để đổi chữ ngày 14/12 · `offer?: "premium"` chèn PremiumOffer dưới đoạn văn; trang có offer: tiêu đề 36 / 32 |
| **AnnouncementHero – minh họa mới** | `mailbox`: hòm thư đỏ gradient #E0464B → #8F1D23, mũ tuyết `--snow-50`, cờ vàng, huy hiệu sao, lá thư viền sọc hàng không, vé vàng ghi số lượt thưởng hôm nay ("+1" / "+2") gradient #FFEDB8 → `--star-400`. `nametag`: thẻ giấy `paper` cắt góc, tên cũ gạch đỏ, tên mới Dancing Script, huy hiệu ornament-gold + ruy băng đỏ, bút chì đỏ. viewBox 300 × 230, `role=img` + `aria-label` |
```

### 2.2 Chèn sau mục `## 7. Popup thông báo (CHG-028)` (cuối file)

```markdown
## 8. Đổi tên & Premium thẻ ước (CHG-029 – đề xuất, chưa duyệt)

| Component | Spec |
|---|---|
| **NameCard** | Khối đầu SCR-007. Props: `name` · `premiumChoice` · `onSaved(name)`. Gồm tiêu đề "Tên của bạn" + nhãn "Mới", TextField ("Tên đăng nhập & tên hiển thị", `n/30`, helper có câu "Đổi tên thì lần sau đăng nhập bằng tên mới nhé."), NamePreview, PremiumStatus, Button secondary "Lưu tên mới". Trạng thái: default · dirty · saving · error · network-error · loading · arrived (`flash` 1,8 s) |
| **NamePreview** | Dải mini giống GL-05: nền `--night-900` bo 12, cao 44; SleighGroup tĩnh; RibbonText "**{tên}** đã trúng **Voucher cà phê**"; cắt "…". `role=img` |
| **PremiumBadge** | Pill cao 24, chữ 12/700. `yes`: nền `--star-400` "Premium" + sao · `no`: nền `--chip` chữ `--noel-700` "Thành viên thường" · `none`: nền trắng viền `--line-400` "Chưa trả lời". Ở header SCR-007 chỉ hiện `yes` (Q-29.5) |
| **PremiumStatus** | Hàng nền `--snow-50` bo 14, đệm 12 / 14, `tabindex=-1`. `yes`: PremiumBadge + "Đã hứa tặng 1 thẻ ước vào kho quà." (không nút) · `no`: PremiumBadge + link "Đổi ý ›" cùng hàng · `none`: PremiumBadge + câu + link "Xem lời mời Premium ›" dòng dưới. Link mở DLG-011 (`aria-haspopup=dialog`) |
| **PremiumOffer** | Dùng chung POP-003 trang 2 và DLG-011. Thẻ #FFF8E4 bo 16, viền trong `--star-600` 55% + chỉ khâu nét đứt. Đầu thẻ: con dấu 40 + "ĐIỀU KIỆN LÊN PREMIUM" + câu 15,5 (cụm "1 thẻ ước", "1 điều bất kỳ" đỏ đậm) + dòng phụ 13,5 `--muted-600`. 2 nút lưới 1fr 1fr, cao ≥ 48, bo 14. `aria-pressed=true`: "Đồng ý" nền `--star-400`; "Không đồng ý" nền `--chip` viền `--noel-700`. **`locked`** (đã Đồng ý): "Không đồng ý" `disabled` – nền `--snow-50`, viền #AFC1D7, chữ #6F87A8. Không có ghi chú, không có bước hỏi lại. Props: `choice` · `locked` · `saving` · `error` · `onChoose(c)` · `onRetry()` · `displayName` |
| **PremiumOfferDialog (DLG-011)** | Dialog chuẩn + đầu riêng (huy hiệu 56 / 48, tiêu đề Dancing Script `--red-700`, mô tả, nút đóng 44). Thân: PremiumOffer. Chân: "Xong" |
| **GiverBox** | Trong GiftCard (SCR-005, SCR-018) khi `gift.giver`. Lưới 40 + 1fr, đệm 14, bo 16, nền trắng viền 1,5 `--star-600`; icon phong thư trên tròn `--night-900` / `--star-400`. Dòng chính 15,5/700 "Người tặng thẻ: **{tên}**", dòng phụ 14,5 `--muted-600` "Danh tính thật sẽ được công bố vào ngày 25/12. Đoán thử xem là ai?". Một trạng thái duy nhất |
| **GiftCard – thẻ ước của thành viên (web)** | ≥ 768: modal / thẻ rộng **560** (quà khác giữ nguyên); câu nội dung 17/1,6 `text-wrap: balance` – tên ≤ 12 ký tự thì vừa 2 dòng. < 768: không đổi |
| **GiftTagCard – chip mới** | `seal`: nền `#FFE9AE` chữ #1B1405 icon ổ khóa – "Danh tính: công bố 25/12" |
| **Toast – dùng lại** | "Đã đổi tên thành «{tên}» – lần sau đăng nhập bằng tên này nhé." (hiện 3,5 s vì câu dài hơn) |
| **AppHeader / AccountMenu (§2)** | Không đổi thiết kế; hiện tên hiện tại |
```

---

## 3. USER_FLOW.md

### 3.1 Chèn sau mục `### UF-11 Đọc điều ước (mới – CHG-021)` (ngay trước `## 7. Quan hệ giữa các màn hình`)

````markdown
### UF-12 Popup chức năng mới 12/12 → đổi tên + lời mời Premium thẻ ước (CHG-029 – đề xuất)

```mermaid
flowchart TD
  CAL[SCR-004 Lịch] --> C{"Đủ điều kiện BR-051 / BR-052?"}
  C -- Không --> STAY([Ở lại Lịch])
  C -- Có --> P{"POP-003 còn hạn 12 → 24/12 và chưa xem trên trình duyệt này?"}
  P -- Không --> STAY
  P -- Có --> T1["POP-003 trang 1: Viết lời chúc (14/12: +2 lượt)"] --> OF["Trang 2: Đổi tên Premium · PremiumOffer"]
  OF -- "Không đồng ý" --> NO["Lưu choice = no"]
  OF -- "Đồng ý" --> YES["Lưu choice = yes + thêm 1 thẻ 'Làm theo ý mình' vào kho (giver_user_id)"]
  NO --> OF
  YES --> OF
  OF -- "X / Đóng / Esc" --> MK["Ghi đã xem POP-003"] --> STAY
  OF -- "Đổi tên ngay" --> MK2["Ghi đã xem POP-003"] --> PRO["SCR-007 /profile#ten-hien-thi · focus ô tên"]
  MENU["Menu tài khoản → Cài đặt tài khoản"] --> PRO
  PRO --> ED["Gõ tên mới · xem trước"] --> V{"Hợp lệ (BR-054) và không trùng (BR-055)?"}
  V -- Không --> FE[Lỗi dưới ô] --> ED
  V -- Có --> API["PATCH /api/profile/name"]
  API -- OK --> OK["Toast · lần sau đăng nhập bằng tên mới · header, dải tuần lộc, thẻ ước đã tặng dùng tên mới"]
  PRO -- "Thành viên thường: Đổi ý" --> D11["DLG-011: chỉ đổi được sang Đồng ý"] --> PRO
  YES -.-> DRAW["Người khác bốc trúng thẻ (không phải người tặng; chưa có thẻ ước nào)"]
  DRAW --> BK["SCR-005 / SCR-018: '{tên} có thể không biến bạn thành tỷ phú…' · 'Danh tính thật sẽ được công bố vào ngày 25/12'"]
```

- Chọn Có hay Không, hoặc không chọn, đều đổi tên được (BR-057). Đã Đồng ý thì không đổi lại (BR-058).
- Một tên cho cả đăng nhập và hiển thị: đổi tên thì lần sau đăng nhập bằng tên mới, tên cũ không dùng được (BR-056).
- Tên trên thẻ ước luôn là tên hiện tại của người tặng; danh tính thật không hiện trong app, BTC công bố ngày 25/12 (BR-066).
````

### 3.2 Bảng `## 7. Quan hệ giữa các màn hình` – chèn các dòng sau dòng cuối (`| SCR-015 | SCR-017 | …`)

```markdown
| SCR-004 | POP-003 | Tự hiện (BR-051 / 052) | 2 trang – CHG-029 |
| POP-003 | SCR-007 | "Đổi tên ngay" | `/profile#ten-hien-thi`, focus ô tên |
| SCR-007 | DLG-011 | "Xem lời mời Premium" / "Đổi ý" | CHG-029; Premium không mở được |
| DLG-011 | SCR-007 | "Xong" · X · Esc · nền tối | PremiumStatus cập nhật |
| SCR-018 | SCR-005 (GiftCard) | "Xem quà" trên thẻ ước của thành viên | GiverBox "Danh tính thật sẽ được công bố vào ngày 25/12" |
```

### 3.3 Khi duyệt – sửa câu ở UF-01

Dòng "- Tên đăng nhập = tên hiển thị, không đổi được." → "- Tên đăng nhập = tên hiển thị. Từ CHG-029 người dùng đổi được tên ở SCR-007 (UF-12); lần sau đăng nhập bằng tên mới."

---

## 4. SITEMAP.md

### 4.1 Cây `## 5. Sitemap`

- Chèn ngay dưới dòng `│   │   ├── POP-002 Popup thông báo – 1 lần / thông báo  [S – CHG-028]`:
  ```
  │   │   ├── POP-003 Popup chức năng mới 12/12 (khung POP-002; 2 trang)  [S – CHG-029, đề xuất]
  ```
- Thay dòng `│   ├── SCR-007 Cài đặt tài khoản: hồ sơ tùy chọn · đặt lại mật khẩu  [S]` bằng:
  ```
  │   ├── SCR-007 Cài đặt tài khoản: đổi tên · hồ sơ tùy chọn · đặt lại mật khẩu  [S]
  │   │   └── DLG-011 Lời mời Premium  [S – CHG-029, đề xuất]
  ```

### 4.2 Bảng `### 5.2 Route` – dòng `/profile`

`| /profile | SCR-007 (Cài đặt tài khoản) |` → `| /profile | SCR-007 (Cài đặt tài khoản). Neo /profile#ten-hien-thi = khối Tên của bạn (đích của POP-003 – CHG-029) |`. **Không có route mới.**

### 4.3 Mục `### 5.3 Cập nhật sau Discovery` – thêm cuối danh sách

```markdown
- CHG-029 (đề xuất): SCR-007 thêm khối Tên của bạn (neo `#ten-hien-thi`) và DLG-011 Lời mời Premium; POP-003 trên SCR-004 (không route riêng); thẻ ước của thành viên hiện trong SCR-005 / SCR-018 (không màn mới). Không cấp SCR-019 / GL-06 / OVL-002.
```

---

## 5. RESPONSIVE_SPECIFICATION.md

### 5.1 Chèn sau bảng `## 2. Người tham gia` (ngay trước `## 3. Quản trị`)

```markdown
### 2.1 Bổ sung CHG-029 (đề xuất, chưa duyệt)

| Phần | xs 360 | sm 390 | md 768 | lg 1280 | xl 1440 |
|---|---|---|---|---|---|
| **SCR-007 – khối Tên của bạn** | 1 cột, đầu sheet; dải xem trước cao 44, câu cắt "…"; nút "Lưu tên mới" full width | Như xs | Thẻ 720, 1 cột; nút rộng theo nội dung (≥ 200) | 2 cột `1fr 340` | Như lg, thẻ 960 |
| **POP-003** | Bottom sheet, tối đa 92vh, thân cuộn; 2 nút PremiumOffer vẫn 2 cột | Như xs | Hộp 520 giữa màn | Hộp 520 | Hộp 520 |
| **DLG-011** | Bottom sheet có tay nắm; "Xong" full width | Như xs | Dialog 480 | Dialog 480 | Dialog 480 |
| **SCR-004 banner lượt thưởng** | Nút "Đến Quảng trường" xuống dòng dưới chữ (Banner chuẩn); khối lịch dài thêm, trang cuộn | Như xs | Nút cùng hàng, canh phải | Banner rộng = lưới 616 | Như lg |
| **SCR-018 / SCR-005 thẻ ước của thành viên** | Tag 1 cột; chip "Danh tính: công bố 25/12" 1 dòng; GiverBox chữ xuống dòng | Như xs | Lưới tag `minmax(300px,1fr)`; GiftCard mở ra rộng 560 | Như md | Như md |

Có thanh tab dưới (< 720) thì POP-003 / DLG-011 nằm đè lên thanh tab và dải GL-05 như POP-002 hiện tại. Đã xem trực quan ở 390 và 1440; 360 / 768 / 1280 dựng theo quy tắc, chưa chụp.
```

---

## 6. Câu hỏi PO

### 6.1 Đã trả lời / đã chốt theo góp ý 11/12

| # | Câu hỏi | Chốt |
|---|---|---|
| Q-29.2 | Ai đã / chưa xem tin 10/12 | **Không nhắc lại tin 10/12 cho ai nữa.** POP-003 chỉ có chức năng mới (2 trang) |
| Q-29.4 | Có cho đổi ý? | **Một chiều:** Không đồng ý / chưa trả lời → Đồng ý được; Đồng ý → Không đồng ý **không** được |
| Q-29.6 | Thẻ ước có thật không? | **Có thật:** Đồng ý = 1 thẻ "Làm theo ý mình" vào kho quà; người tặng làm 1 điều bất kỳ người trúng yêu cầu; danh tính thật công bố 25/12 trong Giỏ quà; mỗi người tặng tối đa 1 thẻ |
| Q-29.11 | "Viết lời chúc để bốc thăm" là chia sẻ ở Quảng trường có thưởng lượt? | **Đúng**, và: ai viết cũng được thưởng (không chỉ "lời chúc đầu tiên"); **14/12 thưởng +2** |
| (mới) | Thẻ có lưu theo `user_id` để đổi tên vẫn hiện đúng tên? | **Có.** Lưu `gifts.giver_user_id` (+ `giverUserId` trong bản chụp quà). Tên đọc lúc hiển thị từ `users.display_name` → đổi tên lúc nào thẻ cũng hiện tên mới nhất, kể cả thẻ đã có người trúng (mục 8) |
| Q-29.1 | Đổi tên hiển thị hay đổi luôn tên đăng nhập? | **Một tên duy nhất (vòng 4):** đổi tên thì lần sau đăng nhập bằng tên mới (mục 0.3) |
| Q-29.13 | BTC công bố danh tính người tặng thế nào? | **Tại Event đổi quà 25/12**; Super Admin xem người tặng và người trúng ở Kho quà (SCR-008). App không tự công bố |
| Q-29.12 | Thưởng lời chúc tính theo người hay theo từng lời chúc? | **Mỗi người 1 lần / ngày**; 14/12 cũng 1 lần nhưng được +2 |
| Q-29.10 | Tên vừa đổi đi có giữ chỗ? | **Không** – người khác dùng được ngay; chỉ chặn trùng tên hiện tại |
| Q-29.14 | Tỉ lệ trúng thẻ ước của thành viên | **Như 1 món quà thường** (weight 1, số lượng 1); Admin chỉnh weight hoặc ẩn ở Kho quà |
| Q-29.18 | Quảng trường ngày 14/12 ghi "+2"? | **Có**, khớp số lượt thật (bảng 1.4) |

### 6.2 Còn theo phương án đề xuất (câu nhỏ – PO chưa trả lời, dev làm theo đề xuất)

| # | Câu hỏi | Phương án đề xuất | Phương án khác |
|---|---|---|---|
| Q-29.15 | Người tặng có được biết thẻ của mình đã có người trúng? | **Không** – giữ bí mật; hai bên gặp nhau khi BTC công bố ngày 25/12 | PremiumStatus thêm "Thẻ của bạn đã có chủ – chờ 25/12" |
| Q-29.16 | Thẻ chưa ai trúng đến hết đợt | **Thôi**, người tặng không phải làm gì; vẫn là Premium | BTC chỉ định người nhận |
| Q-29.17 | Người tặng chưa đổi tên (thẻ hiện tên thật luôn) | **Không ẩn**; lời nhắc sau khi tặng: "Muốn giữ bí mật tới 25/12 thì đổi tên ngay nhé." | Thẻ hiện "Một thành viên bí ẩn" tới 25/12 nếu chưa đổi tên |
| Q-29.3 | Bắt buộc chọn Có / Không trước khi đổi tên? | **Không bắt buộc** | Bắt buộc ở lần đổi đầu |
| Q-29.5 | Huy hiệu Premium hiện công khai? | **Chỉ ở Cài đặt tài khoản của chính mình** (thẻ ước đã đủ "công khai") | Hiện cạnh tên ở menu / dải tuần lộc |
| Q-29.7 | Khoảng hiện POP-003 | **12/12 → 24/12** | 12/12 → 18/12 |
| Q-29.8 | Giới hạn số lần đổi tên | **Không giới hạn**, ghi `audit_logs` | 1 lần / ngày |
| Q-29.9 | Kiểm tra trùng tên | **Có** (không phân biệt hoa / thường) – còn để không ai ký thẻ ước bằng tên người khác | Cho trùng |

---

## 7. Rủi ro UX

| Rủi ro | Mức | Giảm thiểu trong thiết kế |
|---|---|---|
| Đổi tên rồi quên tên mới, gõ tên cũ ở màn đăng nhập | Cao | Helper "Đổi tên thì lần sau đăng nhập bằng tên mới nhé." + toast nhắc sau khi lưu; trình duyệt nhớ tên (`autocomplete=username`); Super Admin tra tên hiện tại / lịch sử đổi tên. Màn đăng nhập không gợi ý tên mới (giữ bí mật) |
| Bấm nhầm "Đồng ý" – không rút lại được | Cao | PO chọn bỏ bước hỏi lại và dòng ghi chú (11/12, vòng 3) → chỉ còn câu điều kiện ngay trên 2 nút; sửa sai chỉ có cách Admin ẩn thẻ trong kho (thủ công). Ghi nhận rủi ro, không đổi thiết kế |
| Thẻ ước bị dùng để ép / bắt nạt ("điều bất kỳ") | TB | Nhóm nội bộ < 20 người; BTC can thiệp được (Admin ẩn thẻ, SA tắt tài khoản); đề xuất thêm 1 dòng nhỏ trong GiverBox sau công bố: "Điều ước vui vẻ, trong khả năng nhé." (chờ PO) |
| Danh tính bị lộ sớm | TB | API không bao giờ gửi id / tên cũ của người tặng; màn đăng nhập không gợi ý tên mới; tên trùng tên hiện tại của người khác bị chặn |
| Lấy tên cũ của người khác (người thật vừa đổi đi) để giả danh | Thấp | PO chọn không giữ chỗ tên cũ (Q-29.10). Nhóm < 20 người; `audit_logs` ghi mọi lần đổi tên; Super Admin tra được ai đang dùng tên nào |
| Nhiều người đồng ý → kho tràn thẻ ước, ít quà thật | TB | Mỗi người trúng tối đa 1 thẻ ước (BR-015); Admin chỉnh weight / ẩn (Q-29.14) |
| Người chọn "Không" tưởng không được đổi tên | TB | "Đã ghi nhận… vẫn đổi tên được như thường"; ô tên luôn mở |
| "+1 cho mọi lời chúc" bị hiểu là viết nhiều được nhiều | TB | Chữ "mỗi ngày" + dòng đã nhận "vẫn gửi tiếp được, không cộng thêm lượt"; Q-29.12 |
| Người đã xem popup ngày 12–13/12 không biết ngày 14/12 được ×2 | TB | Banner trên Lịch và chữ ở Quảng trường ngày 14/12 (không phụ thuộc popup) |
| Người chưa xem tin 10/12 lỡ Giỏ quà / Tuần lộc đưa tin | Thấp | PO chấp nhận; nút giỏ quà và dải tuần lộc luôn hiện trên màn Lịch |
| Tên trên thẻ "nhảy" khi người tặng đổi tên | Thấp | Đúng yêu cầu; BTC công bố danh tính theo tài khoản (không theo tên) |
| Người tặng tắt tài khoản | Thấp | Đề xuất: thẻ chưa ai trúng tự ẩn khỏi kho; thẻ đã trúng vẫn hiện tên cuối cùng |

---

## 8. Ảnh hưởng API / DB / code (cho dev)

### 8.1 Database – **1 migration nhỏ** (đổi so với bản trước)

| Dữ liệu | Lưu ở | Ghi chú |
|---|---|---|
| Tên | `users.username`, `username_lower` (unique, đã có) + `users.display_name` (đã có) – **đổi cả ba cùng lúc**, luôn bằng nhau | Unique index `username_lower` chặn trùng ở mức DB (2 người đổi cùng một tên cùng lúc → 1 người 409). Không migration cho phần này |
| Lựa chọn Premium | `settings` (đã có) – `key = 'premium_offer:<userId>'`, `value = {"choice":"yes"\|"no","at":"<ISO>","source":"popup"\|"profile","giftId"?: "<uuid>"}`. Không có dòng = chưa trả lời | `yes` là cuối cùng (BR-058) |
| **Thẻ ước của thành viên** | **`gifts`** (đã có) + **cột mới `giver_user_id uuid null references users(id) on delete set null`** + **unique index một phần** `gifts_giver_uq on gifts(giver_user_id) where giver_user_id is not null` → mỗi người tối đa 1 thẻ ở mức DB (2 tab bấm cùng lúc vẫn chỉ 1 thẻ) | Migration `drizzle/0005_chg029_member_wish.sql` (nếu CHG-030 chọn phương án thêm cột `is_makeup` thì đánh số kế tiếp). Dòng thẻ: `type='wish'`, `title='Thẻ "Làm theo ý mình"'`, `content=''`, `quantity_limit=1`, `weight=1`, `status='visible'`, `created_by=giver_user_id` |
| Bản chụp quà | `daily_opens.snapshot` (jsonb, đã có) thêm `giverUserId?: string` – **chỉ dùng ở server**, không gửi ra DTO | Giữ được người tặng kể cả khi dòng `gifts` bị xóa (`gift_id` set null) |
| Lịch sử | `audit_logs`: `profile.rename` `{from, to}` · `profile.premium_choice` `{choice, source}` · `gift.member_wish_create` `{giftId}` | Hàm `audit()` sẵn có |
| "Đã xem" popup | `localStorage cw-announce-seen:<userId>` | Không đổi |

### 8.2 API

| Endpoint | Thay đổi |
|---|---|
| `GET /api/auth/me` | `toMeDto` giữ `displayName: u.username` (nay luôn bằng `display_name`). Thêm `MeDto.premiumChoice: "yes" \| "no" \| null` |
| **`PATCH /api/profile/name`** (mới) | Body `{ name }`. Chuẩn hóa như `normalizeUsername`, kiểm tra `USERNAME_RE` (BR-009). Cập nhật `username`, `username_lower`, `display_name` trong 1 transaction. 400 `VALIDATION` · 409 `NAME_TAKEN` (trùng `username_lower` của tài khoản khác; tên cũ không giữ chỗ – Q-29.10). Giống hệt tên hiện tại → 200 không đổi. Phiên không bị đăng xuất. 200 `{ user: MeDto }`. Audit `profile.rename` `{from, to}` |
| **`PUT /api/profile/premium`** (mới) | Body `{ choice, source }`. `no`: chỉ khi hiện tại ≠ `yes` → upsert `settings`. `yes`: **1 transaction** – insert thẻ (`giver_user_id = me`, unique), upsert `settings` (kèm `giftId`), audit; đã `yes` → 200 trả lại kết quả cũ (idempotent). `no` khi đã `yes` → **409 `PREMIUM_LOCKED`** "Bạn đã tặng thẻ ước – không rút lại được." 200 `{ premiumChoice }` |
| Bốc quà (`openGift`) | `eligibleGiftWhere` + điều kiện `giver_user_id is distinct from :userId` (người tặng không tự trúng). BR-015 giữ (đã có thẻ ước → loại mọi thẻ `wish`). `giftSnapshot` thêm `giverUserId` |
| DTO quà (`toOpenDto`, `MyGiftItemDto`) | Khi `snapshot.giverUserId`: bỏ `giverUserId` khỏi DTO; `content` / `summary` = "{tên hiện tại của người tặng} có thể không biến bạn thành tỷ phú, nhưng sẽ cố gắng giúp một điều ước nhỏ thành hiện thực."; thêm `giver: { name: string }`. **Không bao giờ** gửi id / tên cũ của người tặng |
| Lượt thưởng chia sẻ | Luật số lượt: `bonusDrawsFor(dateKey)` = `SHARE_BONUS_DOUBLE_DAYS` chứa ngày đó ? `2 × SHARE_BONUS_DRAWS_PER_DAY` : `SHARE_BONUS_DRAWS_PER_DAY`. Biến môi trường mới **`SHARE_BONUS_DOUBLE_DAYS`** (danh sách ngày tháng 12, mặc định `"14"`; rỗng = tắt). `bonusReceived` = đã có bài thưởng ngày đó ? `bonusDrawsFor(day)` : 0 (vẫn 1 bài thưởng / người / ngày – unique index cũ giữ nguyên). Thêm `CalendarDto.bonusAmountToday`, `PlazaStateDto.bonusAmount`, `CreatePostResponse.bonusDraws` (1 / 2) để web hiện đúng "+N" |
| `GET /api/ticker` | Không đổi (đang dùng `users.username` = tên hiện tại) |
| `POST /api/auth/login` | Không đổi: tìm theo `username_lower` → tên cũ tự không đăng nhập được (lỗi chung). Khóa sai mật khẩu nếu đang tính theo tên thì sau khi đổi tên tính theo tên mới |
| Quản trị | SCR-008 Kho quà: thẻ có `giver_user_id` hiện nhãn "Thẻ ước của thành viên" + người tặng (tên hiện tại; Super Admin thấy thêm tên lúc tạo tài khoản từ `audit_logs`) + người trúng – để BTC công bố ngày 25/12. Nội dung chỉ đọc, chỉnh được weight / ẩn (Q-29.14). SCR-010 hiện tên hiện tại |

### 8.3 Web

- `web/src/announcements/2026-12-12-loi-chuc-doi-ten.tsx` (mới) + liệt kê trong `index.ts`; `2026-12-10-gio-qua.tsx`: `to: "2026-12-11"`.
- `define.tsx`: hero `mailbox` (số trên vé theo `bonusAmountToday`) · `nametag`; trang `offer?`; `body` nhận hàm theo ngày.
- `components/announcement.tsx`: render PremiumOffer; `illustrations.tsx`: 2 minh họa (lấy SVG từ `pop003.js` của prototype).
- `components/premium.tsx` (mới): PremiumOffer (có `locked`), PremiumBadge, PremiumStatus, PremiumOfferDialog.
- `components/gift.tsx`: GiftCard `wish` + GiverBox khi `gift.giver`; Giỏ quà (`GiftBasketPage`): chip `seal` / `ok`.
- `pages/ProfilePage.tsx`: NameCard; bỏ ô chỉ đọc tên đăng nhập; header + PremiumBadge.
- `pages/CalendarPage.tsx`: chữ banner theo `bonusAmountToday`; `pages/PlazaPage.tsx`: chữ "+N" (bảng 1.4), bỏ "Lời chúc đầu tiên".
- `shared/api-types.ts`: `MeDto.premiumChoice`, `GiftSnapshot.giver?`, `MyGiftItemDto.giver?`, `bonusAmountToday`, lỗi `PREMIUM_LOCKED`; `lib/queries.ts`: cập nhật cache `me`, `calendar`, `gifts` sau khi lưu.

### 8.4 Yêu cầu và luật nghiệp vụ đề xuất (BA cấp số chính thức)

| Mã | Nội dung |
|---|---|
| FR-044 | Người chơi đổi được tên ở SCR-007; một tên cho cả đăng nhập và hiển thị – lần sau đăng nhập bằng tên mới |
| FR-045 | Lời mời Premium (POP-003, DLG-011): Đồng ý = tặng 1 thẻ ước vào kho quà; Không đồng ý vẫn đổi tên |
| FR-048 | Thẻ ước của thành viên: hiện tên hiện tại của người tặng ở thẻ quà và Giỏ quà, kèm câu "Danh tính thật sẽ được công bố vào ngày 25/12"; app không tự công bố |
| FR-049 | Lượt thưởng chia sẻ ngày 14/12 ×2; chữ "+N" theo số lượt thật ở Lịch và Quảng trường |
| BR-054 | Định dạng tên như BR-009 (NFC, 2–30 ký tự, chữ / số / khoảng trắng / `. _ -`, bắt đầu bằng chữ hoặc số) |
| BR-055 | Tên không trùng (không phân biệt hoa / thường) tên hiện tại của tài khoản khác. Tên vừa đổi đi không giữ chỗ – người khác dùng được ngay |
| BR-056 | Đổi tên = đổi tên đăng nhập: lần sau đăng nhập bằng tên mới; tên cũ không đăng nhập được; phiên và mật khẩu giữ nguyên |
| BR-057 | Lời mời Premium không bắt buộc; mọi người đều đổi được tên dù chọn gì |
| BR-058 | Lựa chọn Premium một chiều: chưa trả lời → Có / Không; Không → Có; Có là cuối cùng |
| BR-065 | Chọn Có = thêm đúng 1 thẻ `wish` (số lượng 1) gắn `giver_user_id` vào kho; mỗi tài khoản tối đa 1 thẻ (unique) |
| BR-066 | Tên trên thẻ = tên hiện tại của người tặng (đọc lúc hiển thị); API không bao giờ gửi id / tên cũ của người tặng; danh tính do BTC công bố ngày 25/12 |
| BR-067 | Người tặng không trúng thẻ của chính mình; BR-015 áp cho cả thẻ của thành viên (mỗi người trúng tối đa 1 thẻ ước) |
| BR-068 | Lượt thưởng chia sẻ: mỗi tài khoản 1 lần / ngày (bài đầu tiên của người đó trong ngày); ngày thuộc `SHARE_BONUS_DOUBLE_DAYS` (mặc định 14/12) được gấp đôi |
| BR-069 | Tin 10/12 (`2026-12-10-gio-qua`) hết hạn 11/12; POP-003 chỉ báo chức năng mới, 2 trang |

### 8.5 Tiêu chí nghiệm thu đề xuất (BA cấp số chính thức)

| AC | Given | When | Then |
|---|---|---|---|
| AC-046 | A (tên "Minh Anh") | Đổi tên thành "Tuyết Nhi" | Header, menu hiện "Tuyết Nhi"; toast nhắc đăng nhập bằng tên mới; đăng xuất rồi đăng nhập bằng "Tuyết Nhi" được, bằng "Minh Anh" thì báo sai tên / mật khẩu; dải tuần lộc lượt sau ghi "Tuyết Nhi" |
| AC-047 | Có tài khoản tên "Quốc Bảo" | A đổi tên thành "quốc bảo" | 409, "Tên «quốc bảo» đã có người dùng. Chọn tên khác nhé.", không lưu. A vừa đổi khỏi "Minh Anh" → B đổi thành "Minh Anh" được (không giữ chỗ) |
| AC-048 | — | A lưu tên trống / "A" / "@@Santa" | Lỗi tương ứng dưới ô, không lưu |
| AC-049 | A chưa trả lời | Chọn "Không đồng ý" trong POP-003, "Đổi tên ngay", đổi tên | Lưu `no`; đổi tên được; SCR-007 hiện "Thành viên thường" + "Đổi ý ›" (không có câu mô tả) |
| AC-050 | A chọn "Đồng ý" ở máy 1 | Mở SCR-007 ở máy 2 | "Premium" + "Đã hứa tặng 1 thẻ ước vào kho quà.", không có nút; kho có đúng 1 thẻ `giver_user_id = A` |
| AC-051 | Bất kỳ ai, đã hay chưa xem tin 10/12 | Vào Lịch từ 12/12 | POP-003 có 2 trang; tin `2026-12-10-gio-qua` không hiện ở bất kỳ lượt vào nào |
| AC-052 | A đã tặng thẻ | Gọi `PUT /api/profile/premium {choice:"no"}` / bấm "Không đồng ý" | 409 `PREMIUM_LOCKED` / nút bị khóa; vẫn Premium. B đang "no" → chọn Đồng ý → thành Premium, thêm thẻ |
| AC-053 | Lưu lựa chọn lỗi mạng | A đóng POP-003 | Popup đóng, ghi đã xem; SCR-007 hiện "Chưa trả lời"; không có thẻ trong kho |
| AC-063 | A ("Tuyết Nhi") đã tặng thẻ; ngày 15/12 | B bốc trúng thẻ | Thẻ quà + Giỏ quà của B: "Tuyết Nhi có thể không biến bạn thành tỷ phú, nhưng sẽ cố gắng giúp một điều ước nhỏ thành hiện thực." + chip "Danh tính: công bố 25/12" + "Danh tính thật sẽ được công bố vào ngày 25/12…"; response không chứa id / tên cũ của A |
| AC-064 | Như trên | A đổi tên thành "Bông Tuyết" ngày 20/12 | Giỏ quà của B hiện "Bông Tuyết có thể không biến bạn thành tỷ phú, nhưng sẽ cố gắng giúp một điều ước nhỏ thành hiện thực." |
| AC-065 | Như trên | B mở Giỏ quà ngày 25/12 (trước và sau 11:11) | Thẻ giữ nguyên, không có câu "… chính là …"; Super Admin thấy A là người tặng ở Kho quà |
| AC-066 | A đã tặng thẻ; C đã có 1 thẻ ước | A, C bốc quà nhiều lần | Không lần nào A trúng thẻ của A; C không trúng thêm thẻ ước nào |
| AC-067 | Ngày 14/12, B chưa nhận lượt thưởng | Lịch; B gửi 2 lời chúc | Banner "… +2 lượt mở quà (duy nhất hôm nay)"; lời chúc thứ nhất +2 lượt (`drawLimitToday` tăng 2), lời chúc thứ hai không cộng. Ngày 15/12: banner "+1 … hôm nay", thưởng +1 |
| AC-068 | A mở 2 tab | Bấm "Đồng ý" ở cả 2 tab gần như cùng lúc | Chỉ 1 thẻ trong kho; cả 2 tab hiện Premium |

---

## 9. Tài liệu khác cần đồng bộ khi CR được duyệt (ngoài phần design)

### 9.1 Danh sách

- `R1_REQUIREMENTS.md`: FR-001, FR-009 ("tên hiển thị = tên đăng nhập nên không sửa được" → sửa được, đăng nhập bằng tên mới), BR-005, BR-009, BR-015 (thẻ ước của thành viên cũng tính), BR-036 (số lượt thưởng theo ngày), §9 Data (tên hiển thị; lựa chọn Premium; `gifts.giver_user_id`), §4.6 / §5.7 (POP-003); thêm FR-044, FR-045, FR-048, FR-049, BR-054 → BR-058, BR-065 → BR-069, AC-046 → AC-053, AC-063 → AC-068. (BR-059 → BR-064, FR-046 / 047, AC-054 → AC-062 đã đề xuất cho CHG-030.)
- `DECISION_LOG.md`: D-028, D-076 → "Superseded" (tên đổi được; vẫn một tên cho đăng nhập và hiển thị); D-099 (popup) ghi "tin 10/12 rút hạn còn 11/12"; quyết định mới D-1xx theo Q-29.x đã chốt ở 6.1.
- `SYSTEM_CHANGE_SPEC.md`: §3 (mục mới CHG-029), §4 (migration 0005 – `gifts.giver_user_id`), §5 (API mới / đổi), §7 (biến `SHARE_BONUS_DOUBLE_DAYS`), §10.
- `tech/` – `.env.example` thêm `SHARE_BONUS_DOUBLE_DAYS=14`; `CHANGELOG.md` sau khi Implemented.
- `PLAZA_DESIGN_SPEC.md`: chữ lượt thưởng (bảng 1.4).

### 9.2 Bản nháp Change Request (BA chép vào `docs/CHANGE_REQUESTS.md`)

```markdown
## CHG-029 – Đổi tên, lời mời Premium tặng thẻ ước, lượt thưởng lời chúc ×2 ngày 14/12 và popup chức năng mới 12/12
- Trạng thái: **Proposed** (chưa có xác nhận của user) | Ngày đề xuất: 11/12/2026 (sửa theo góp ý PO cùng ngày) | Người yêu cầu: user (PO) · thiết kế: Claude (UI/UX)
- Loại: BR / UI / API / DB (1 migration: `gifts.giver_user_id` + unique index một phần)
- Before: tên đăng nhập = tên hiển thị, không đổi được (D-076); lượt thưởng chia sẻ +1 / ngày, chữ "lời chúc đầu tiên"; POP-002 có tin 10/12 (hạn 13/12).
- After: (1) SCR-007 khối Tên của bạn – đổi tên (một tên cho đăng nhập và hiển thị; lần sau đăng nhập bằng tên mới), không trùng người khác; (2) POP-003 (2 trang): "Viết lời chúc, thêm lượt mở quà" + "Đổi tên – đặc quyền Premium"; Premium = tặng 1 thẻ "Làm theo ý mình" vào kho quà (bấm là lưu, không rút lại; Không đồng ý vẫn đổi tên; đổi ý một chiều qua DLG-011); thẻ ghi tên hiện tại của người tặng, Giỏ quà ghi danh tính thật được công bố ngày 25/12 (BTC công bố, không trong app); (3) ai viết lời chúc cũng được thưởng (1 lần / người / ngày), 14/12 thưởng +2, banner riêng ngày 14/12; (4) tin 10/12 rút hạn còn 11/12 – không nhắc lại.
- Thiết kế: `docs/design/prototype/rename-premium/` · `docs/design/ui-reference/screens-rename-premium/` · `docs/design/_handoff/rename-premium.md`.
- Câu hỏi PO: đã chốt ở handoff 6.1 (gồm Q-29.1, 29.2, 29.4, 29.6, 29.10 → 29.14, 29.18); còn theo đề xuất Q-29.3, 29.5, 29.7 → 29.9, 29.15 → 29.17 (handoff 6.2).
- Impact & rủi ro: handoff mục 7, 8. Hoàn tác: gỡ thông báo hoặc `ANNOUNCEMENT_POPUP_ENABLED=false`; ẩn khối Tên của bạn (tên đã đổi giữ nguyên); `SHARE_BONUS_DOUBLE_DAYS=` (rỗng); ẩn thẻ ước của thành viên (`status = hidden`); cột `giver_user_id` để nguyên.
```

---

## 10. MANIFEST (file trong gói bàn giao)

```
docs/design/_handoff/rename-premium.md
docs/design/prototype/rename-premium/index.html
docs/design/prototype/rename-premium/cal-1440.html
docs/design/prototype/rename-premium/cal-390.html
docs/design/prototype/rename-premium/calday.js
docs/design/prototype/rename-premium/profile.html
docs/design/prototype/rename-premium/basket.html
docs/design/prototype/rename-premium/pop003.css
docs/design/prototype/rename-premium/pop003.js
docs/design/prototype/rename-premium/profile.css
docs/design/prototype/rename-premium/profile.js
docs/design/prototype/rename-premium/fonts.css
docs/design/prototype/rename-premium/fonts/OFL.txt
docs/design/prototype/rename-premium/fonts/be-vietnam-pro-latin-400-normal.woff2
docs/design/prototype/rename-premium/fonts/be-vietnam-pro-latin-500-normal.woff2
docs/design/prototype/rename-premium/fonts/be-vietnam-pro-latin-600-normal.woff2
docs/design/prototype/rename-premium/fonts/be-vietnam-pro-latin-700-normal.woff2
docs/design/prototype/rename-premium/fonts/be-vietnam-pro-latin-ext-400-normal.woff2
docs/design/prototype/rename-premium/fonts/be-vietnam-pro-latin-ext-500-normal.woff2
docs/design/prototype/rename-premium/fonts/be-vietnam-pro-latin-ext-600-normal.woff2
docs/design/prototype/rename-premium/fonts/be-vietnam-pro-latin-ext-700-normal.woff2
docs/design/prototype/rename-premium/fonts/be-vietnam-pro-vietnamese-400-normal.woff2
docs/design/prototype/rename-premium/fonts/be-vietnam-pro-vietnamese-500-normal.woff2
docs/design/prototype/rename-premium/fonts/be-vietnam-pro-vietnamese-600-normal.woff2
docs/design/prototype/rename-premium/fonts/be-vietnam-pro-vietnamese-700-normal.woff2
docs/design/prototype/rename-premium/fonts/caveat-brush-latin-400-normal.woff2
docs/design/prototype/rename-premium/fonts/dancing-script-latin-700-normal.woff2
docs/design/prototype/rename-premium/fonts/dancing-script-latin-ext-700-normal.woff2
docs/design/prototype/rename-premium/fonts/dancing-script-vietnamese-700-normal.woff2
docs/design/ui-reference/screens-rename-premium/POP-003-1440.png
docs/design/ui-reference/screens-rename-premium/POP-003-1440-trang-1.png
docs/design/ui-reference/screens-rename-premium/POP-003-1440-trang-1-14-12.png
docs/design/ui-reference/screens-rename-premium/POP-003-1440-dong-y.png
docs/design/ui-reference/screens-rename-premium/POP-003-1440-loi-luu.png
docs/design/ui-reference/screens-rename-premium/POP-003-390.png
docs/design/ui-reference/screens-rename-premium/POP-003-390-trang-1.png
docs/design/ui-reference/screens-rename-premium/POP-003-390-khong-dong-y.png
docs/design/ui-reference/screens-rename-premium/SCR-004-1440-loi-chuc-14-12.png
docs/design/ui-reference/screens-rename-premium/SCR-004-390-loi-chuc-14-12.png
docs/design/ui-reference/screens-rename-premium/SCR-007-1440.png
docs/design/ui-reference/screens-rename-premium/SCR-007-1440-thanh-vien-thuong.png
docs/design/ui-reference/screens-rename-premium/SCR-007-1440-da-luu.png
docs/design/ui-reference/screens-rename-premium/SCR-007-1440-loi-trung-ten.png
docs/design/ui-reference/screens-rename-premium/SCR-007-390.png
docs/design/ui-reference/screens-rename-premium/SCR-007-390-dang-tai.png
docs/design/ui-reference/screens-rename-premium/SCR-007-390-dang-sua.png
docs/design/ui-reference/screens-rename-premium/SCR-007-390-loi-mang.png
docs/design/ui-reference/screens-rename-premium/DLG-011-1440.png
docs/design/ui-reference/screens-rename-premium/DLG-011-1440-dong-y.png
docs/design/ui-reference/screens-rename-premium/DLG-011-390.png
docs/design/ui-reference/screens-rename-premium/DLG-011-390-loi-luu.png
docs/design/ui-reference/screens-rename-premium/SCR-018-1440-the-uoc.png
docs/design/ui-reference/screens-rename-premium/SCR-018-1440-the-uoc-mo.png
docs/design/ui-reference/screens-rename-premium/SCR-018-390-the-uoc.png
docs/design/ui-reference/screens-rename-premium/SCR-018-390-the-uoc-mo.png
```

Ghi chú prototype: `cal-1440.html` / `cal-390.html` dựng lại từ `prototype/announcement/cal-*.html` (màn Lịch R1.1) – đổi ngày 12/12 (hoặc 14/12 với `?day=14`, qua `calday.js`), ô lịch, thêm tab / nút giỏ quà / thanh tab dưới 64 px, banner lượt thưởng, font tự host và gắn POP-003. `basket.html` dựng lại từ `prototype/gift-basket/index.html` (SCR-018) – đổi font tự host, người xem, dữ liệu, thêm thẻ ước của thành viên. Icon, dây đèn, mép giấy, minh họa giỏ quà / xe tuần lộc trong `pop003.js` chép nguyên từ prototype POP-002.
