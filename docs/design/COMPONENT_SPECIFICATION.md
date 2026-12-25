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
| **Countdown** | Dòng nhãn **"Event đổi quà 25/12"** + 4 "quả châu" Ngày / Giờ / Phút / Giây đến 25/12 15:15 (giờ máy chủ). Mobile 58 px, desktop 72 px. `aria-live="off"`; nhãn đọc màn hình "Còn 16 ngày 21 giờ đến giờ ghép quà" cập nhật mỗi phút |
| **CalendarGrid** | `grid-template-columns: repeat(5, 1fr)`; khe 6 px (mobile) / 14 px (desktop); ô là `<button>` theo thứ tự 1 → 25 |
| **CalendarTile** | Props: `day` · `state` · `giftType` · `motif`. Trạng thái: **none** (trước go-live, `disabled`, nền `--past-dark`, số `#9DB0C8`) · **missed** (giống none, bấm → toast "Đã lỡ…") · **opened** (nền `--snow-50`, số đỏ, icon loại quà góc phải dưới) · **today** (minh họa đủ màu, viền vàng 3 px + glow, nhãn đỏ "Hôm nay" lấn mép dưới, today-pulse) · **today-opened** (như opened + viền vàng + nhãn xanh "Hôm nay") · **locked** (minh họa + lớp `rgba(14,39,71,.62)` + huy hiệu ổ khóa trắng góc phải trên, số trắng) · **christmas** (sọc xanh / trắng, vòng tròn "25", nhãn đỏ "15:15"). `aria-label` = "dd/12, {trạng thái}[, loại quà]" |
| **CalendarTile – bổ sung (CHG-030)** | Thêm prop `makeup?: "wait" \| "ready" \| "done"` cho ô cuối tuần đã lỡ ngày 25/12 (state gốc vẫn `missed` / `opened`). **wait**: nền `--past-dark`, số #B9CDE6, viền trong nét đứt 2 px vàng 55% (cách mép 5 / 7 px), huy hiệu đồng hồ (navy viền vàng, 18 / 30) góc phải trên, nhãn "15:15" (navy, viền vàng 1,5, chữ vàng 10 / 13 px) lấn mép dưới 8 px. **ready**: nền `--noel-700`, viền trong nét đứt vàng 85%, vòng ngoài 2 px `--star-400` + quầng `0 6px 14→22px rgba(242,184,75,.25→.55)` thở 2,4 s, số trắng, icon hộp quà vàng góc phải dưới, nhãn đỏ "Mở bù" (như nhãn "Hôm nay"). **done**: như `opened` + huy hiệu sao vàng viền trắng 2 px (18 / 30) góc phải trên. Giảm chuyển động: bỏ quầng thở |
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
| **PlacesPanel / QuickTravelChips** | Desktop: card 268 (tiêu đề + số lời chúc, dòng địa điểm 54 px, gợi ý phím). Mobile: chip 40 px cuộn ngang trên thanh tab; chip đang ở gần nền vàng |
| **ProximityPrompt** | Card navy viền vàng 45%, icon 52 vàng, tiêu đề 18/700, mô tả 14.5, 2 nút (ghost + gold), gợi ý phím "E" (desktop) |
| **FocusBar** | Pill trên cùng giữa: icon mắt vàng · "Cây thông chung · n lời chúc · nhấn vào một vật trang trí để đọc" · "Rời cây" |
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
| **WinnerTicker – câu nhắc (CHG-030)** | Trong `tk-run`: SleighGroup · RibbonText (tin trúng quà) · SparkTrail · **TickerGap** (khối trống `GAP` = 200 / 140 px, `aria-hidden`) · RibbonText `remind` · SparkTrail. Độ dài animation tính theo cả đoàn; `onfinish` mới `refetch`. RibbonText biến thể **`remind`**: nền gradient #EAF3FA → #CFE2EF, chữ `--ink-900`, cụm ngày `.d` `--red-700` 700, cụm hành động `.m` `--noel-700` 700, kết bằng **GiftIcon** (SVG 20, `aria-label` "hộp quà"). Chế độ tĩnh: 2 `tk-run` xếp chồng, khe 5 px, dòng 2 ẩn xe tuần lộc (giữ chỗ để thẳng hàng), câu nhắc bản ngắn |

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
| **AnnouncementPage – bổ sung (CHG-029)** | `body` / `bullets` nhận hàm theo ngày (`(today) => …`) để đổi chữ ngày 14/12 · `offer?: "premium"` chèn PremiumOffer dưới đoạn văn; trang có offer: tiêu đề 36 / 32 |
| **AnnouncementHero – minh họa mới** | `mailbox`: hòm thư đỏ gradient #E0464B → #8F1D23, mũ tuyết `--snow-50`, cờ vàng, huy hiệu sao, lá thư viền sọc hàng không, vé vàng ghi số lượt thưởng hôm nay ("+1" / "+2") gradient #FFEDB8 → `--star-400`. `nametag`: thẻ giấy `paper` cắt góc, tên cũ gạch đỏ, tên mới Dancing Script, huy hiệu ornament-gold + ruy băng đỏ, bút chì đỏ. viewBox 300 × 230, `role=img` + `aria-label` |

## 8. Đổi tên & Premium thẻ ước (CHG-029)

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

## 9. Chuỗi chăm chỉ & mở bù (CHG-030)

| Component | Spec |
|---|---|
| **StreakDots** | `ol` 9 mục + ô "T7·CN". Props: `days[]` (`{date, state: "done" \| "today" \| "miss" \| "upcoming"}`), `size` 28 (thẻ) / 27 (DLG-012 desktop) / 24 (DLG-012 mobile). Chấm tròn viền 2: done = nền + viền `--star-400`, tick #1B1405 · today = viền vàng nét đứt, số ngày vàng · miss = nền `--red-500`, × trắng · upcoming = viền #CFE2EF 35%. Số ngày 12/14 600 `--muted-dark` |
| **StreakCard** (desktop) | Props: `streak` (`status`, `done`, `days`, `brokenOn`, `missedWeekends`), `onDetails`. Nền trắng 6%, viền vàng 32%, bo 16. Đầu: StreakIcon 30 (vòng vàng, icon lịch tick) · tiêu đề 16/700 + phụ đề 12,5 · số 20/700 vàng ("/9" 14). StreakDots. Câu trạng thái 13,5/19 (đủ chuỗi: chữ #FFE3A3). Nút tròn 36 "›" (`aria-haspopup=dialog`, nhãn "Xem chi tiết Chuỗi chăm chỉ") gọi `onDetails`; cả thẻ bấm được bằng chuột / chạm (không thêm điểm Tab thứ hai) |
| **StreakChip** (mobile) | Pill 30 (vùng bấm 44), viền vàng 50%, nền trắng 8%: 9 chấm mini 6 + khe + chữ 12,5/700 + mũi tên 12. Biến thể `gold` (đủ chuỗi / mở bù 25/12): nền `--star-400`, chữ #1B1405 |
| **MakeupBanner** | Dùng Banner hiện có (`info` / `warn` / `success`) trên nền tối, icon đồng hồ / hộp quà / tick / sao; mobile chữ 14/20, không có nút (CTA ở dưới lưới) |
| **MakeupCta** | Button primary `surface=dark` (vàng) "Mở bù quà cuối tuần · còn n", cùng vị trí CTA "Mở quà hôm nay" |
| **MakeupBadge** (GiftCard, SCR-018) | Pill 28, nền #FFF8E4, viền trong 1,5 `--star-600` 70%, chữ 13/700 #7A5410, sao 15 |
| **StreakDialog (DLG-012)** | Dialog chuẩn; đầu lưới 48 + 1fr + 44 (huy hiệu vàng radial #FFF0C4 → `--star-400`, viền `--star-600`); khối tiến độ nền `--night-900` bo 16 chứa StreakDots; chip ngày cuối tuần cao 32 (chờ: nền #FFF8E4 viền vàng, icon hộp quà `--star-600`; đã mở bù: nền #E6F4EA chữ `--success-700`, icon tick); danh sách luật ô icon 24 nền `--chip` |
| **GiftIcon** | SVG 24: thân #D7353B, nắp #E0464B, dải + nơ `--star-400`. Dùng thay emoji 🎁 ở GL-05 |

## 10. Đổi quà Giáng sinh (CHG-037)

| Component | Spec |
|---|---|
| **PrizeWheel** (`components/prize-wheel.tsx`) | SVG: nan theo danh sách, vành vàng có bóng đèn, tâm navy, kim bên phải. Props: `kind` (`name` \| `num`), `items`, `rest`, `reducedMotion`; gọi `spinTo(index)` (quay bằng CSS transform, dừng đúng ô máy chủ trả về) |
| **ResultPopup / HistorySheet / Confirm** (trong `pages/admin/exchange.tsx`) | Thẻ giấy kem + pháo giấy; sheet phải 420 px; hộp xác nhận 520 px |
| **ExchangeNumberButton** (`components/exchange-number.tsx`) | Cao 50, full width, viền vàng; nhãn "Mới" khi chưa ghi số |
| **ExchangeNumberModal** | POP-004: thẻ số úp, nút nhấn giữ, 3 bước, mã đối chiếu, "Đã ghi số"; < 600 px là bottom sheet |
