# Christmas World – R1 Design Direction (Phase 2.2)

| | |
|---|---|
| Phiên bản | 3.0 – **Đã chọn Hướng A3 · Đêm Advent** = nền đêm của A + ô lịch minh họa của A2 (theo góp ý 30/11 23:00). Token chi tiết: `DESIGN_SYSTEM.md` |
| Ngày | 30/11/2026 |
| Mockup | Canvas Design, trang **2.2 Direction** – mỗi hướng có màn Lịch (SCR-004) và thẻ quà "Câu đố" (SCR-005) ở 390 px, theo kịch bản mẫu của brief (go-live 03/12, hôm nay 08/12) |

## So sánh nhanh

| | A · Đêm tuyết kỳ diệu (đề xuất) | B · Giáng sinh ấm cúng | C · Hộp quà vui nhộn |
|---|---|---|---|
| Concept | Đêm xanh, núi tuyết minh họa phẳng, ánh vàng cho ô hôm nay – phát triển từ ảnh tham khảo | Thiệp viết tay: giấy kem, đỏ rượu, xanh thông, ô lịch như con tem | Trò chơi mở hộp: khối màu tươi, viền đậm, bóng đổ cứng |
| Màu chính | Đêm 900 `#0E2747` · Đêm 700 `#1A3D66` · Băng 300 `#8FB8E3` · Tuyết 50 `#F5F8FC` · Vàng 400 `#F2C14E` · Ruy băng 500 `#D6453D` | Giấy `#FBF5EA` · Kem đậm `#ECE4D6` · Đỏ rượu `#8C2F39` · Xanh thông `#2F5D50` · Vàng đồng `#E0B04E` · Nâu mực `#3B2A22` | Tuyết `#F4F6FB` · Mực `#1B2340` · Dâu `#D6325A` · Bạc hà `#1E9E86` · Nắng `#FFC94A` · Tím khói `#6C63FF` |
| Typography | Great Vibes (logo, tiêu đề ngắn) + Be Vietnam Pro (UI) | Playfair Display (tiêu đề, số ngày) + Be Vietnam Pro | Baloo 2 (tiêu đề, số ngày) + Be Vietnam Pro |
| Illustration | Flat vector nhiều lớp, không viền | Nét mực vẽ tay, vòng lá, tem thư | Hình khối 2.5D, confetti |
| Icon | Nét 1.75 px, đầu tròn | Nét mảnh kiểu bút mực | Nét 2 px, đầu tròn |
| Component | Bo 16 px, khối đặc, ô hôm nay phát sáng | Bo 6–10 px, viền mảnh, chỉ khâu | Bo 14–20 px, viền 2 px + bóng cứng |
| Ô hôm nay nổi bật | Rất cao (vàng trên nền tối) | Trung bình | Cao |
| Không khí Giáng sinh | Cao | Rất cao | Thấp |
| Chi phí asset (6 ngày) | Thấp – SVG hình học | Cao – vẽ tay | Thấp |
| Rủi ro chính | Cần 2 nền (tối / sáng cho Quản trị); font script chỉ cho tiêu đề | Đỏ + xanh lá dễ sến; dễ trông cũ | Ít chất Giáng sinh; dễ giống template |

Cả 3 hướng đều: tiếng Việt có dấu đầy đủ (Be Vietnam Pro cho toàn bộ nội dung); trạng thái ô không chỉ phân biệt bằng màu (icon loại quà cho ô đã mở, ổ khóa cho ô chưa đến, nhãn "Hôm nay", ngôi sao + "11:11" cho 25/12); ô trước go-live và ô đã lỡ giống nhau theo D-052; vùng bấm ≥ 44 px; font đóng gói offline khi triển khai (DB-03).

## Đề xuất: Hướng A

1. Khớp ảnh tham khảo bạn gửi và tinh thần "không lạm dụng đỏ / xanh lá".
2. Giải quyết tốt nhất yêu cầu UI-AC-03 "ô hôm nay là điểm nhấn mạnh nhất": vàng là màu ấm duy nhất trên nền đêm.
3. Minh họa là SVG hình học → làm nhanh, nhẹ, kịp hạn 06/12.
4. Khu Quản trị dùng biến thể nền sáng (Tuyết 50 + Đêm 900) cùng bộ token, nên vẫn nhất quán mà dễ đọc bảng.

Có thể kết hợp: lấy đường "chỉ khâu" của B cho thẻ quà hiếm "Làm theo ý mình" để nó trông "xịn" hơn.

## Hướng đã chọn: A2 · Lịch Advent Giáng sinh

Thay thế Hướng A theo góp ý của bạn (ảnh tham khảo lịch Advent 5 × 5). Artboard: canvas trang **2.2 Direction**, ngay dưới Hướng A.

| Nhóm | Quyết định |
|---|---|
| Concept | 25 ô = 25 cánh cửa lịch Advent; mỗi ngày một hình minh họa riêng; ô tương lai "đóng băng", ô hôm nay rực rỡ nhất |
| Màu | Xanh Noel 700 `#1E4A8C` · Đỏ Noel 500 `#D7353B` · Băng 200 `#CFE2EF` · Tuyết 50 `#F2F6FA` · Mực 900 `#14274A` · Vàng sao 400 `#F2B84B` (chỉ cho viền ô hôm nay và ánh sao) · Xám đã qua `#E3E8EE` / chữ `#5A6679` |
| Typography | Dancing Script 700 (logo, tiêu đề cảm xúc, có dấu tiếng Việt) · Caveat Brush (chỉ số ngày) · Be Vietnam Pro (toàn bộ nội dung UI) |
| Minh họa | SVG hình học phẳng, không viền: bông tuyết, cành thông, cốc ca cao, dây đèn, quả châu, sao Bắc Âu, kẹo gậy, tất, hộp quà, nhựa ruồi, trăng sao, ngôi nhà, cây thông, mũ len, găng tay, nổ sao, chuông + họa tiết chấm / sọc |
| Trạng thái ô | Chưa đến: minh họa + lớp sương giá 58% + ổ khóa · Hôm nay: minh họa đầy đủ + viền vàng 3 px + nhãn đỏ "Hôm nay" · Đã mở: nền trắng + số đỏ + icon loại quà · Đã qua / trước go-live: xám phẳng · 25/12: sọc xanh + vòng tròn "25" + nhãn "11:11" |
| Component | Ô lịch bo 10 px, khe 6 px · Nút chính đỏ, bóng nổi 4 px · Thẻ quà trắng bo 24 px trên nền Xanh Noel |
| Quản trị | Cùng bảng màu, nền trắng / Tuyết 50, không minh họa – ưu tiên đọc bảng |

## Hướng cuối cùng: A3 · Đêm Advent (kết hợp A + A2)

Theo góp ý: "A2 rất đẹp; A cũng đẹp nhưng thêm hình ảnh làm nền lịch như A2 sẽ đẹp hơn". Artboard: trang 2.2 Direction, bên phải A2.

- Nền khu người tham gia: Đêm 900 `#0E2747` + núi tuyết, tuyết rơi, dây đèn (từ A).
- Ô lịch: minh họa patchwork của A2. Trên nền tối: chưa đến = sương đêm 62% + ổ khóa (số trắng); đã mở = ô sáng `#F2F6FA`; đã qua = `#22385A`.
- Nút chính trên nền tối = Vàng sao (chữ tối); trên thẻ trắng / form = Đỏ Noel.
- Font: Dancing Script (logo, tiêu đề), Caveat Brush (số ngày), Be Vietnam Pro (nội dung).
- Quản trị: nền sáng, cùng token.
