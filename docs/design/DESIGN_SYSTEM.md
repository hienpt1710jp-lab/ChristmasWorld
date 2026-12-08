# Christmas World – Design System "Đêm Advent" (Phase 2.6)

| | |
|---|---|
| Phiên bản | 1.1 – 09/12/2026 (CHG-021: §6 Quảng trường) · 1.0 – 30/11/2026 · component chi tiết: `COMPONENT_SPECIFICATION.md` |
| Hướng | A3 · Đêm Advent = nền đêm của Hướng A + ô lịch minh họa của Hướng A2 (chốt 30/11) |
| Canvas | Trang **2.4 UI · 2.6 Design System** → artboard `DS-Foundations` |
| Nguyên tắc | Người tham gia: nền tối, giàu không khí Giáng sinh · Quản trị: nền sáng, tối giản, cùng token |

## 1. Color tokens

```css
:root {
  --night-900:  #0E2747; /* nền khu người tham gia */
  --noel-700:   #1E4A8C; /* ô lịch, link, nút phụ, focus ring */
  --red-500:    #D7353B; /* nút chính trên nền sáng, số ngày, nhãn "Hôm nay" */
  --red-700:    #A8242A; /* bóng nút đỏ, chữ đỏ trên nền nhạt */
  --star-400:   #F2B84B; /* viền ô hôm nay, nút chính trên nền tối (chữ #1B1405) */
  --ice-200:    #CFE2EF; /* họa tiết, nền phụ */
  --snow-50:    #F2F6FA; /* nền form, nền Quản trị, ô đã mở trên nền tối */
  --ink-900:    #14274A; /* chữ chính trên nền sáng */
  --muted-600:  #4A5B78; /* chữ phụ trên nền sáng (≥ 4.5:1) */
  --muted-dark: #B9CDE6; /* chữ phụ trên nền tối (≥ 4.5:1) */
  --past-dark:  #22385A; /* ô đã qua / trước go-live trên nền tối; chữ #9DB0C8 */
  --line-400:   #748CAE; /* viền input, chip – 3.4:1 trên trắng (WCAG 1.4.11) */
  --error-700:  #A3262A; /* lỗi – luôn kèm icon + chữ */
  --success-700:#1E6B3A;
}
```

**Quy tắc dùng màu**

- Nút chính: `--red-500` trên nền sáng / thẻ trắng; `--star-400` (chữ tối) trên nền `--night-900`.
- Đỏ chỉ dành cho: nút chính, số ngày, ruy băng, nhãn "Hôm nay". Không dùng đỏ làm nền lớn ngoài ô lịch.
- Không phân biệt trạng thái chỉ bằng màu (DB-06): luôn kèm icon, nhãn hoặc hình dạng.

## 2. Typography

| Token | Font | Size / line-height | Dùng cho |
|---|---|---|---|
| display | Dancing Script 700 | 52/60 · 44/50 · 32/36 | Logo, tiêu đề cảm xúc, tiêu đề thẻ quà |
| day-number | Caveat Brush | 48 (desktop) · 42 (DS) · 30 (mobile) | **Chỉ** số ngày trên ô lịch |
| h1 | Be Vietnam Pro 700 | 32/40 (mobile 24–26) | Tiêu đề màn |
| h2 | 700 | 24/32 | Tiêu đề khu vực |
| h3 | 600 | 18/26 | Nhãn nhóm |
| body | 400 | 16/24 | Nội dung |
| body-sm | 400 | 14/20 | Ghi chú, helper |
| caption | 500 | 12/16 | Chú thích, chip nhỏ |
| button | 700 | 16/24 | Nút |

Cả 3 font hỗ trợ tiếng Việt (Caveat Brush chỉ dùng cho chữ số). Đóng gói `.woff2` cùng web – không gọi Google Fonts khi chạy LAN (DB-03).

## 3. Spacing · Radius · Shadow

- **Spacing** (px): 4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48 · 64. Lề màn: 20 (mobile) · 32 (tablet) · 120 (desktop 1440).
- **Radius**: tile 10 · input 12 · button 16 · card 24 · pill 999.
- **Shadow**: card `0 12px 32px rgba(20,39,74,.12)` · dialog `0 24px 48px rgba(20,39,74,.24)` · press (nút đỏ) `0 4px 0 #A8242A` · press (nút vàng) `0 4px 0 #B9862A` · today `0 0 0 3px #F2B84B, 0 8px 18px rgba(215,53,59,.35)`.

## 4. Motion

| Token | Giá trị | Dùng cho |
|---|---|---|
| motion-fast | 120 ms ease-out | Nhấn nút, chọn chip |
| motion-base | 200 ms `cubic-bezier(.2,.8,.2,1)` | Hover, menu, toast |
| gift-open | 1.400 ms: rung 300 → nắp bật 400 → thẻ trồi 500 → nội dung 200 | OVL-001, chạm để bỏ qua |
| today-pulse | 2.4 s lặp | Viền vàng ô hôm nay |
| snowfall | 12 bông, 8–14 s, CSS | Nền khu người tham gia |
| reduce-motion | Tắt rung / pulse / tuyết; mở quà = mờ dần 150 ms | `prefers-reduced-motion` |

## 5. Components (đợt 1)

| Component | Biến thể / trạng thái | Ghi chú |
|---|---|---|
| Button | primary (đỏ / vàng theo nền) · secondary (viền xanh; viền trắng trên nền tối) · ghost · disabled · loading | Cao 52 mobile / 56 desktop; vùng bấm ≥ 44 |
| Input / Textarea | default · focus (viền 2 px `--noel-700` + vòng 4 px 18%) · error (viền + icon + chữ) · read-only | Label luôn hiển thị, không dùng placeholder thay label |
| Tag chip | default · selected (nền `--noel-700` + dấu tick) · disabled (khi đủ 5/5) | Cao 40; chữ dài xuống dòng, không cắt |
| **Calendar tile** | không có quà / đã lỡ (giống nhau) · đã mở · hôm nay · chưa đến · 25/12 | Mỗi ngày một motif SVG; chưa đến = sương đêm 62% + ổ khóa; hôm nay = viền vàng + nhãn đỏ; đã mở = nền `--snow-50` + số đỏ + icon loại quà |
| Gift card | 11 loại; khung chung: badge loại + ngày · tiêu đề (display) · thân theo loại · hành động | "Làm theo ý mình": viền vàng + đường chỉ khâu + badge "Hiếm" |
| Answer field | chưa trả lời · đã lưu (badge xanh lá + giờ lưu) · đã khóa (chỉ đọc, sau 25/12) | BR-023 |
| Code box | Mã monospace trong khung nét đứt + nút "Sao chép" → toast | BR-022, BR-026 |
| Badge loại quà | 11 badge có icon | |
| Toast · Banner | toast (nền `--ink-900`) · banner info / warn / error / success | Banner luôn có icon |
| Avatar | 28 · 36 · 48 · 72 | Chữ viết tắt khi chưa tải ảnh |
| Countdown | 4 "quả châu" Ngày · Giờ · Phút · Giây | Đến 11:11 25/12, theo giờ máy chủ (DQ-04) |

Dialog / bottom sheet, điều hướng, bảng, stepper, upload ảnh, empty state: xem `COMPONENT_SPECIFICATION.md`.

## 6. Bổ sung Phase 2 – Quảng trường (CHG-021)

Giữ nguyên token A3; thêm token cho cảnh và vật liệu. Màu chủ đạo vẫn là đêm navy lạnh, mọi nguồn sáng vàng ấm.

| Token | Giá trị | Dùng cho |
|---|---|---|
| pine-500 / 700 / 900 | #2F8F5D / #1D6C47 / #0A3124 | Lá thông (gradient sáng trái → tối phải) |
| snow-ground | #F6EAD3 → #DDE5EE → #AFC1D7 → #6F87A8 | Nền tuyết radial (ấm gần cây, lạnh ở xa) |
| cobble | #25385A vữa · #46597F đá · #7A90B6 viền sáng | Đá lát isometric |
| window-warm | #FFE9AE → #F4A43A | Cửa sổ, quầy, đèn lồng |
| glow-warm | #FFF0C4 → #FFC95E 50% → trong suốt | Quầng đèn, vũng sáng trên tuyết |
| paper | #FBF4E4 (khối phụ #EFE3C8) | Lá thư, thẻ đọc, thẻ Bộ sưu tập |
| airmail | sọc 135°: red-500 14 · #FFFDF7 10 · noel-700 14 · #FFFDF7 10 | Viền form chia sẻ |
| wood | #8A5A3B → #5A3723 | Ghế, quầy, hàng rào |
| ornament-red / gold / ice / silver | gradient radial từ #FFB8B8 / #FFF6CF / #F2FAFF / #FFFFFF | Quả châu; tất Giáng sinh dùng ornament-red + cổ #F7FAFD |

| Motion | Giá trị | Dùng cho |
|---|---|---|
| plaza-walk | 3.3 ô / giây, nhún 2.4 px | Nhân vật |
| plaza-camera | nội suy k ≈ 4 / giây (ngắm cây 5) | Camera bám nhân vật |
| twinkle | đổi 1 trong 3 nhóm đèn mỗi 650 ms | Dây đèn cây, nhà, quầy, header |
| letter-fold | 420 ms ease-in (scale 0.25, xoay −8°) | Lá thư khi gửi |
| wish-flight | 1.050 ms Bézier + vệt tia sáng | Quả cầu bay lên cây |
| ornament-pop | 700 ms `cubic-bezier(.2,1.6,.4,1)` + 16 tia + vòng lan 900 ms | Vật trang trí mới |
| reduce-motion | tắt bay / pop / nhấp nháy / tuyết rơi; camera chuyển thẳng | `prefers-reduced-motion` |
