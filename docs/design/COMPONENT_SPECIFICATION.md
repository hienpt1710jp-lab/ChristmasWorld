# Christmas World – R1 Component Specification

| | |
|---|---|
| Phiên bản | 1.2 – 09/12/2026 (CHG-021: §4 Quảng trường) · 1.1 – 03/12/2026 (CHG-019) · gốc 1.0 – 30/11/2026 |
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

## 4. Quảng trường (Phase 2 – CHG-021)

Chi tiết hình học, camera, timing: `PLAZA_DESIGN_SPEC.md`. Nguồn chuẩn: `prototype/christmas-plaza.html`.

| Component | Spec |
|---|---|
| **PlazaScene** | Một SVG isometric (`x' = (x − y)·48`, `y' = (x + y)·24 − z`), sắp lớp theo `x + y`; camera = CSS transform trên phần tử SVG; lớp bầu trời (parallax 0.03), tuyết Canvas 3 lớp, tiền cảnh cành thông mờ 2 góc, vignette |
| **IsoProp** | House (tường + cửa sổ ấm + mái tuyết + dây đèn), Stall, Lamp, Pine, Mailbox, Bench, GiftBox, Snowman. Đèn nhấp nháy theo 3 nhóm, đổi nhóm mỗi 650 ms |
| **Avatar** | Nhân vật mũ Noel, khăn đỏ, áo xanh noel; bóng; nhún + vung chân khi đi; quay mặt theo hướng; nhãn "Bạn" kích thước cố định |
| **LocationLabel** | Pill navy 92% + viền vàng, icon tròn vàng + tên 14/700; kích thước cố định khi zoom; hover / đến gần: phóng 1.08 |
| **PlacesPanel / QuickTravelChips** | Desktop: card 268 (tiêu đề + số điều ước, dòng địa điểm 54 px, gợi ý phím). Mobile: chip 40 px cuộn ngang trên thanh tab; chip đang ở gần nền vàng |
| **ProximityPrompt** | Card navy viền vàng 45%, icon 52 vàng, tiêu đề 18/700, mô tả 14.5, 2 nút (ghost + gold), gợi ý phím "E" (desktop) |
| **FocusBar** | Pill trên cùng giữa: icon mắt vàng · "Cây thông chung · n điều ước · nhấn vào một vật trang trí để đọc" · "Rời cây" |
| **Ornament** | 5 dạng ~16 px: quả châu (đỏ / vàng / xanh băng / bạc), ngôi sao vàng, **tất Giáng sinh đỏ cổ trắng có nhánh nhựa ruồi**, chuông vàng nơ đỏ, lá thư dấu sáp. Trạng thái: default · hover (1.5×, quầng) · selected (1.65×, vòng sáng lan, vật khác mờ 42%) · new (quầng nhấp nháy) · pop (0 → 1, 700 ms) |
| **GiftTag (DLG-010)** | Giấy kem #FBF4E4, cắt góc trái (hoặc phải khi lật), lỗ xỏ viền vàng, dây vàng 2.2 px nối vật trang trí; mobile: bottom sheet bo 20 |
| **ShareLetter (SCR-016)** | Viền sọc hàng không 12 px, giấy kem, tem + dấu bưu điện, tiêu đề Dancing Script 40 đỏ 700, textarea dòng kẻ 32 px, khối **Người chúc** (CHG-024: hai lựa chọn radio "Ẩn danh" / "Hiện tên" nền #EFE3C8, lựa chọn đang chọn viền noel 2 px; ô nhập tên cao ≥ 46 px, chữ 16 px; dòng xem trước + bộ đếm `n/30`), nút chính đỏ |
| **BonusChip** | Header 42 px: chưa nhận = viền vàng + chấm đỏ; đã nhận = viền băng nhạt + chữ băng |
| **BonusTicket** | Vé vàng gradient, khuyết 2 bên, "+1" 36/700 + gạch đứt, xuất hiện bật (600 ms) |
| **SuccessCard** | Desktop: card 380 góc phải trên; mobile: sheet dưới; icon vật trang trí 60 trong quầng, tiêu đề script 32 |
| **WishCollection / WishCard** | Panel 430 (desktop) / sheet (mobile); thẻ giấy kem: icon tròn navy 40, nội dung 15.5, "{tên người chúc hoặc Ẩn danh} · ngày giờ", "Xem trên cây" đỏ |
| **DPad** | 3 × 3 lưới nút 46 px; nút bật / tắt tròn 48 (icon joystick); giữ để đi |
| **PlazaLoading / PlazaError** | Nền radial navy; ngôi sao quay chậm, "Christmas World" script 44, thanh % vàng; lỗi: đèn lồng tắt, tiêu đề script, 2 nút, mã lỗi 13 px |

## 5. Dải thông báo trúng quà (CHG-025)

| Component | Spec |
|---|---|
| **WinnerTicker (GL-05)** | Thanh cố định chân màn hình (42 / 40 px). Gồm: SleighGroup (SVG 174 × 44: 2 tuần lộc + xe + dây, chân tuần lộc lắc 0.42 s) · RibbonText (nền #FBF4E4 hoặc gradient vàng khi chúc mừng, cao 28, chữ 15 / 14 px 600, cắt đuôi én 11 px) · SmirkIcon (SVG 20 px, `aria-label` "mặt cười đểu") · PauseButton (34 px, vùng bấm 46). Chạy bằng Web Animations `translateX` (từ mép phải tới hết chiều rộng nhóm), đổi câu sau mỗi lượt. Trạng thái: running · paused (hover / focus / nút) · static (giảm chuyển động) · gold (chúc mừng) · hidden |

## 6. Giỏ quà (CHG-027)

| Component | Spec |
|---|---|
| **BasketButton** | Nút header 44 × 44 tròn, viền vàng 30%, icon giỏ SVG vàng; huy hiệu đỏ #D7353B (min 22, viền navy 2 px, chữ trắng 13/700) = số món quà; ẩn huy hiệu khi 0; trạng thái chọn khi ở `/gifts` |
| **BasketHero** | Tiêu đề Dancing Script đỏ ánh vàng + câu dẫn + 3 ô số liệu (số Caveat Brush lớn, nhãn 13); minh họa SVG giỏ mây quai đan, hộp quà đỏ / xanh noel / vàng, quầng sáng vàng. Mobile: minh họa ≤ 220 px trên tiêu đề, số liệu lưới 3 cột |
| **GiftTagCard** | Grid 52 px + 1fr; nền giấy #FBF4E4, bo 8 / 16 / 16 / 8, lỗ xỏ dây vàng mép trái, bóng 0 10 24 rgba(0,0,0,.25); hover: nâng 2 px; focus: vòng vàng 3 px. Biến thể thẻ ước: nền vàng nhạt + viền nét đứt vàng (chỉ khâu) |
| **DayStamp** | Góc phải trên: "dd" Caveat Brush 34 đỏ + "/12" 13/700 + thứ 12.5 xám |
| **CodeChip** | Ô mã cao 30, viền 1.5 px vàng đậm nét đứt, nền #FFF8E4, chữ đơn cách 14/700 giãn .06em, icon chìa khóa; `user-select: all`. Kèm link "Sao chép" (xanh navy, gạch chân) → "Đã chép" / "Chép thủ công" |
| **StatusChip** | Cao 28, bo tròn, icon 14 + chữ 13/600: chờ (vàng), xong (xanh), hiếm (đỏ nhạt), trung tính (kem đậm) |
| **BasketTabs / FilterChips** | Tab nền trắng 6%, nút 42 px, chọn = nền vàng chữ navy; chip lọc 40 px cuộn ngang, chọn = nền vàng |
| **EmptyBasket** | Giỏ rỗng SVG 120, tiêu đề script, câu dẫn, nút đỏ "Mở quà hôm nay" |

## 7. Popup thông báo (CHG-028)

| Component | Spec |
|---|---|
| **AnnouncementModal (POP-002)** | Khung chung: Scrim (Đêm 72% + blur 3) · Card 520 / bottom sheet · Hero · Body · Footer · Note. Nhận `theme`, `badge`, `pages[]`, `dismiss` |
| **AnnouncementHero** | Cao 212 / 178. Nền: `night` radial #24569E → #0B2141 + sao chấm · `festive` #E0464B → #8F1D23 + sọc vàng 13% chéo 135° · `snow` #EAF3FA → #C4DCEB + bông tuyết trắng. **Garland**: SVG 520 × 46 co giãn ngang, dây tối, 12 bóng đèn 4 màu có quầng. **Wave**: SVG mép giấy lượn sóng cao 30. Minh họa có bóng đổ 0 10 18 |
| **AnnouncementBadge** | Pill 28, chữ 12.5/700 in hoa giãn .08em, icon sao 4 cánh 14: night = vàng/navy · festive = kem/đỏ · snow = navy/trắng |
| **AnnouncementPage** | Nhãn nhỏ 12.5/700 đỏ #A8242A (+ ngày xám) · tiêu đề Dancing Script 40 (mobile 34; night = navy, còn lại đỏ) · đoạn 16/1.6 #34425A · BulletList (ô icon 26 bo 8: night navy/vàng, festive đỏ/vàng nhạt, snow băng/navy) |
| **PageDots** | Chấm 8, đang chọn dài 24 đỏ; vùng bấm mở rộng ≥ 44 |
| **Nút** | Chính: 48, bo 14, gradient #DE4046 → #B62A30, chữ trắng 16/700, mũi tên khi còn trang sau hoặc có đích. Phụ "Đóng": ghost 48, chữ #34425A 15/600. X: tròn 44 trắng 16% (snow: navy 8%) |
