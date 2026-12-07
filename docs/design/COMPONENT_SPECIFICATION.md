# Christmas World – R1 Component Specification

| | |
|---|---|
| Phiên bản | 1.1 – 03/12/2026 (CHG-019) · gốc 1.0 – 30/11/2026 |
| Token | `DESIGN_SYSTEM.md` (tên token in `nghiêng-dạng-code`) |
| Canvas | Trang 2.4 → artboard `DS-Foundations` |

Quy tắc chung: vùng bấm ≥ 44 × 44 px · focus thấy rõ (viền 2 px `--noel-700` + vòng 4 px 18%; trên nền tối: viền `--star-400`) · icon trang trí `aria-hidden`, nút chỉ có icon phải có `aria-label` · mọi component tiếng Việt, chữ dài xuống dòng, không cắt.

## 1. Nền tảng

| Component | Props | Trạng thái | Hành vi / a11y |
|---|---|---|---|
| **Button** | `variant` primary · secondary · ghost · `surface` light · dark · `icon` · `loading` · `fullWidth` | default · hover (sáng hơn 6%) · pressed (hạ 2 px, mất bóng) · focus · disabled · loading (spinner + chữ "Đang …") | Primary: `--red-500` trên nền sáng, `--star-400` + chữ `#1B1405` trên nền tối. Secondary: viền 2 px `--noel-700` (nền tối: viền trắng). Cao 52 / 56 |
| **TextField / TextArea** | `label` · `helper` · `error` · `readOnly` · `maxLength` (hiện bộ đếm) | default · focus · error (viền + icon + chữ `--error-700`) · read-only (nền `#E8EEF5`) | `<label for>` luôn hiển thị; lỗi nối `aria-describedby`; không dùng placeholder thay label |
| **PasswordField** | như TextField + nút hiện / ẩn | | Nút 44 px, `aria-label` "Hiện mật khẩu" / "Ẩn mật khẩu" |
| **Select** | `label` · `options` · `value` | default · open · disabled | Dùng `<select>` gốc trên mobile |
| **SegmentedControl** | `options` (2–3) · `value` | | `role="radiogroup"`; dùng cho "Cách trao" |
| **Badge** | `tone` · `icon` | | Luôn có chữ; icon chỉ bổ sung |
| **Avatar** | `size` 28 · 36 · 48 · 56 · 72 · `src` · `initials` | ảnh · chữ viết tắt (đang tải / lỗi ảnh) | `alt` = tên hiển thị |
| **Toast** | `message` · `icon` · `action` (VD "Hoàn tác") | | `role="status"`; 2,5 s (có action: 5 s); mobile đáy-giữa trên CTA, desktop đáy-phải |
| **Banner** | `tone` info · warn · error · success · `action` | | Luôn có icon; `role="status"` (error: `alert`) |
| **Dialog / BottomSheet** | `title` · `actions` | | ≤ 767: bottom sheet có tay nắm; ≥ 768: dialog giữa màn, max 480. Bẫy focus, Esc đóng, trả focus về phần tử mở |
| **Skeleton / EmptyState / ErrorPage** | | | Skeleton giữ đúng layout; Empty có minh họa + 1 hành động |

## 2. Người tham gia

| Component | Spec |
|---|---|
| **AppHeader** | Logo "Christmas World" (display, link về Lịch) · nút avatar 44 px (mobile chỉ avatar, desktop avatar + tên + mũi tên) mở **AccountMenu**. Chừa chỗ cho điều hướng R2 |
| **AccountMenu** | Bottom sheet (mobile) / dropdown (desktop): avatar + tên + vai trò · Cài đặt tài khoản · Quản trị (chỉ Admin / SA; badge "Kho hết" khi BR-016) · Thể lệ đổi quà · Đăng xuất |
| **Countdown** | Dòng nhãn **"Event đổi quà 25/12"** + 4 "quả châu" Ngày / Giờ / Phút / Giây đến 25/12 11:11 (giờ máy chủ). Mobile 58 px, desktop 72 px. `aria-live="off"`; nhãn đọc màn hình "Còn 16 ngày 21 giờ đến giờ ghép quà" cập nhật mỗi phút |
| **CalendarGrid** | `grid-template-columns: repeat(5, 1fr)`; khe 6 px (mobile) / 14 px (desktop); ô là `<button>` theo thứ tự 1 → 25 |
| **CalendarTile** | Props: `day` · `state` · `giftType` · `motif`. Trạng thái: **none** (trước go-live, `disabled`, nền `--past-dark`, số `#9DB0C8`) · **missed** (giống none, bấm → toast "Đã lỡ…") · **opened** (nền `--snow-50`, số đỏ, icon loại quà góc phải dưới) · **today** (minh họa đủ màu, viền vàng 3 px + glow, nhãn đỏ "Hôm nay" lấn mép dưới, today-pulse) · **today-opened** (như opened + viền vàng + nhãn xanh "Hôm nay") · **locked** (minh họa + lớp `rgba(14,39,71,.62)` + huy hiệu ổ khóa trắng góc phải trên, số trắng) · **christmas** (sọc xanh / trắng, vòng tròn "25", nhãn đỏ "11:11"). `aria-label` = "dd/12, {trạng thái}[, loại quà]" |
| **Motif** | 24 bộ (nền + họa tiết SVG + màu số) cho ngày 1 → 24, định nghĩa trong `gen/advent.py` (`DAYS`, `M`). Xuất thành SVG sprite khi triển khai |
| **GiftOverlay (OVL-001)** | Hộp quà SVG: rung 300 ms → nắp bật 400 ms → thẻ trồi 500 ms → nội dung 200 ms. Chạm bất kỳ = bỏ qua. reduce-motion: mờ dần 150 ms |
| **GiftCard** | Khung: Badge loại + "Quà ngày dd/mm" · tiêu đề display đỏ 32 · thân · "Về lịch". Biến thể thân: **joke** (đoạn văn) · **meme** (ảnh giữ tỉ lệ, tối đa cao 360, chạm phóng to) · **link** / **song** (Button secondary "Mở link" / "Nghe bài hát" + "Mở tab mới · cần Internet") · **riddle / challenge / truth** (câu hỏi 18 px + AnswerField; truth thêm "Chỉ ban tổ chức xem được câu trả lời") · **voucher / phone-card – code** (CodeBox) · **voucher / phone-card – hand** (Banner info "Liên hệ ban tổ chức để nhận quà.") · **wish** (viền vàng + đường chỉ khâu, sao vàng, badge "Hiếm · mỗi người tối đa 1 thẻ") · **luck** ("Chúc may mắn lần sau!" + "Ngày mai biết đâu là quà xịn…") · **present (Quà tặng – mới, CHG-004)**: ảnh tùy chọn (giữ tỉ lệ, cao tối đa 360) + đoạn nội dung · **riddle (đổi, CHG-008)**: sau khi người chơi trả lời hiện khung **"Đáp án"** (nền vàng nhạt, viền nét đứt vàng) + dòng "Dù đúng hay sai, chúc mừng bạn đã nhận được một tràng pháo tay 👏👏👏"; trước khi trả lời đáp án **không** có trong DOM · **song (đổi, CHG-009)**: nếu URL là file tải lên `/uploads/songs/…` hoặc có đuôi `.mp3 .ogg .m4a .wav .aac` → trình phát `<audio controls>` ngay trong thẻ (bấm phát thì nhạc nền tạm dừng); URL khác giữ Button "Nghe bài hát" + "Mở tab mới · cần Internet" |
| **AnswerField** | `empty` (textarea + "Lưu câu trả lời") · `saved` (badge "Đã lưu lúc hh:mm" + "Lưu thay đổi") · `locked` (chỉ đọc + badge "Đã khóa sau 25/12 – chỉ xem"). ≤ 500 ký tự, không bắt buộc |
| **CodeBox** | Mã monospace 20 px, khung nét đứt 2 px `--noel-700`, "Sao chép" (Clipboard API; lỗi → chọn sẵn mã) → toast "Đã sao chép mã". Kèm "Hãy lưu lại mã này. Bạn vẫn xem lại được trong Lịch." |
| **TagChipGroup** | 17 chip (Phụ lục A); `max=5`, **không bắt buộc (CHG-006)**; bộ đếm "n/5"; đủ 5 → chip chưa chọn `disabled`; chip `aria-pressed`; nhóm `role="group"` + label "Sở thích (tối đa 5, không bắt buộc)" |
| **AvatarUpload** | Xem trước tròn (cắt vuông giữa phía server – BR-006) · "Chụp ảnh" (`accept="image/jpeg,image/png" capture="user"`) · "Chọn từ máy" · kiểm tra JPG / PNG ≤ 5 MB phía client |
| **MusicToggle** | Nút tròn 44 (40 ở Quản trị, 48 desktop). Props: `playing` · `surface` dark / light. Đang phát: viền 2 px `--star-400` (nền tối) / `--noel-700` (nền sáng) + cột sóng 3 vạch (động 1,2 s; reduce-motion: đứng yên); đã tắt: icon nốt nhạc gạch chéo. Quản trị: kèm nhãn "Nhạc nền" + switch |
| **AudioPlayer (service)** | Một `<audio>` trong app shell; trạng thái `idle → waiting-gesture → playing ⇄ muted`; lưu `music=on/off` trong localStorage; fade âm lượng; toast lần đầu phát |
| **Stepper** — SUPERSEDED (CHG-006) | Chỉ dùng cho SCR-002 đã bỏ; không triển khai. Cũ: Mobile: 3 đoạn ngang (xong = vàng, hiện tại = trắng, chưa = 25% trắng) + "Bước n/3 · {tên}". Desktop: dọc, số trong vòng tròn |

## 3. Quản trị

| Component | Spec |
|---|---|
| **AdminShell** | Sidebar 260 trắng: logo + "Quản trị" · Kho quà · Câu trả lời · nhóm "CHỈ SUPER ADMIN" (Ai trúng quà gì · Người dùng · Cài đặt – ẩn với Admin) · "Về Lịch" · thẻ người dùng. Mục hiện tại nền `--noel-700` + `aria-current="page"`. Nội dung nền `--snow-50`, lề 40 / 48 |
| **PageHeader** | Tiêu đề h1 28 + mô tả + hành động chính bên phải |
| **FilterBar** | Tab đếm số (pill) · Select · chip bật / tắt · ô tìm kiếm 300–360 |
| **UserStatusBadge** (mới – CHG-016) | Badge đỏ "Đã tắt" (icon cảnh báo) cạnh tên người dùng bị tắt; tên gạch ngang, màu `--muted-600` |
| **DataTable** | Thẻ trắng bo 20; header chữ hoa 12 `--muted-600`; dòng 14 px, cao ≥ 64; cột hành động là IconButton 40 có `aria-label`. ≤ 767: chuyển thành danh sách thẻ |
| **StatusBadge** | Đang hiện (xanh lá, icon mắt) · Đã ẩn (xám, mắt gạch) · Hết (vàng, cảnh báo) |
| **GiftTypeBadge** | 12 loại (thêm "Quà tặng", icon gift), icon + chữ, nền `#E8EEF8` chữ `--noel-700` ("Làm theo ý mình": nền vàng nhạt) |
| **WeightInput** | Số nguyên ≥ 1; helper "≈ x% ước tính" tính lại khi gõ |
| **CodeListInput** | Textarea monospace; tự bỏ dòng trống, đếm "n mã hợp lệ · n mã trùng"; Admin xem mã đã lưu dạng `****29QX` |
| **GiftPreview** | GiftCard thu nhỏ trên nền Đêm, cập nhật theo form; ngày hiển thị = hôm nay (giờ VN) |
| **AudioUploadField** (mới – CHG-009) | Dùng ở SCR-009 loại Bài hát: Button secondary "Tải file nhạc lên" / "Đổi file nhạc" (loading khi đang tải) + `<audio controls>` nghe thử + helper "MP3, OGG, M4A hoặc WAV, tối đa 20 MB. Người chơi nghe ngay trên web." + lỗi "File nhạc phải là MP3, OGG, M4A hoặc WAV và nhỏ hơn 20 MB." |
| **SolutionField** (mới – CHG-008) | Dùng ở SCR-009 loại Câu đố: textarea "Đáp án (chỉ hiện cho người chơi sau khi họ trả lời)", ≤ 500 ký tự, đếm ký tự, không bắt buộc |
| **DeliveredCheckbox** | Checkbox 22 px trong vùng bấm 44; tick → toast + "Hoàn tác" 5 s |
