# Christmas Plaza – Design & Interaction Spec (Phase 2 · CHG-021)

> Trạng thái: **Approved 09/12/2026** (CHG-021). Nghiệp vụ: `R1_REQUIREMENTS.md` BR-033 → BR-040, FR-034 → FR-039 · quyết định D-081 → D-087. Đã triển khai trên branch `wish_plaza`; user xác nhận 09/12/2026 (Implemented).
> **CHG-024 (09/12/2026, D-093):** người chúc chọn **"Ẩn danh" (mặc định) hoặc nhập tên hiển thị** cho từng bài – các chỗ ghi "luôn ẩn danh / Ẩn danh cố định" bên dưới (P-02, mục 3, mục 8–10, trạng thái 7) đã được sửa theo; **prototype `christmas-plaza.html` và ảnh `ui-reference/screens-p2/` vẫn là bản cũ (chưa vẽ lại)**.
> Prototype tương tác: `docs/design/prototype/christmas-plaza.html` (mở trực tiếp bằng trình duyệt, không cần server) · bản online: Artifact "Christmas Plaza – Prototype".
> Prototype có bảng **Trạng thái thiết kế** (chỉ có trong prototype) để mở 16 trạng thái, đổi khung Desktop / Mobile, mức đầy của cây, trạng thái thưởng và mô phỏng lỗi gửi. Có thể mở thẳng bằng hash `#s1` … `#s16`.

## 0. Cập nhật 09/12/2026 (PO)

- **Ghế ký ức, Góc quà, quầy Ca cao nóng: giữ nguyên hình, bỏ chức năng** – ẩn chồng thư trên ghế, bỏ nhãn "Ghế ký ức" / "Góc quà" và chữ "Ca cao nóng" trên biển quầy; không click, không Prompt, không có trong panel Địa điểm. Vẫn là vật cản khi đi lại. Bật lại bằng cờ `OFF` trong prototype.
- **Cột chỉ đường: tạm ẩn hẳn** (cờ `HIDE`).
- **Trái tim → Tất Giáng sinh**: tất đỏ, cổ trắng, có nhánh nhựa ruồi (bỏ mẫu tất kem vì nhìn mờ trên cây).
- **Bỏ nút nổi "Viết lời chúc"** (FAB). Lối vào form còn lại: Hòm thư Giáng sinh (đi tới hoặc chọn trong panel Địa điểm / chip đi nhanh), chip thưởng trên header (khi chưa nhận), nút "Viết lời chúc" trong Prompt của cây, thẻ trạng thái rỗng, nút "Viết thêm lời chúc" trên thẻ thành công.
- Bộ sưu tập (trước đây vào qua Ghế ký ức) nay vào bằng mục **Bộ sưu tập lời chúc** trong panel Địa điểm (desktop) và tab **Lời chúc** (mobile).

## 0b. Cập nhật 11/12/2026 (PO – CHG-031)

- Form SCR-016 có thêm lỗi khi gửi nội dung "nhập cho có" (test, asdf, zakakdfs, aaaa…): "🚨 Phát hiện nội dung có dấu hiệu nhập cho có. Yêu cầu thêm chút tâm huyết!" – hiện ở cùng chỗ và cùng kiểu với lỗi độ dài (viền đỏ, focus ô chữ). Quy tắc chi tiết: BR-033 / D-101. Prototype không vẽ lại.

## 0c. Cập nhật 11/12/2026 (PO – CHG-029)

Ai viết lời chúc cũng được thưởng (1 lần / người / ngày), ngày 14/12 +2 (BR-068, D-104). Chữ lượt thưởng ở SCR-015 / SCR-016 lấy số từ API (`bonusAmount` – không viết cứng "14/12"), thêm "(duy nhất hôm nay)" khi số > 1:

| Chỗ | Hiện tại | Ngày thường (mới) | Ngày 14/12 |
|---|---|---|---|
| SCR-016 dòng thưởng – chưa nhận | "Lời chúc đầu tiên hôm nay: +1 lượt mở quà" | "Viết lời chúc hôm nay: +1 lượt mở quà" | "Viết lời chúc hôm nay: +2 lượt mở quà (duy nhất hôm nay)" |
| SCR-016 dòng thưởng – đã nhận | "Hôm nay bạn đã nhận +1 lượt — vẫn gửi tiếp được, không cộng thêm lượt." | Giữ | "Hôm nay bạn đã nhận +2 lượt — vẫn gửi tiếp được, không cộng thêm lượt." |
| SCR-016 thẻ thành công – vé vàng | "+1 lượt mở quà hôm nay · …" | Giữ | "+2 lượt mở quà hôm nay · …" |
| SCR-015 hộp Hòm thư (`PlazaPage` desc) | "… Lời chúc đầu tiên hôm nay được +1 lượt mở quà." | "… Viết lời chúc hôm nay để nhận +1 lượt mở quà." | "… Viết lời chúc hôm nay để nhận +2 lượt mở quà (duy nhất hôm nay)." |
| SCR-015 chip header | "Chia sẻ để nhận +1 lượt" / "Đã nhận +1 lượt hôm nay" (`data-s` "+1") | Giữ | "Chia sẻ để nhận +2 lượt" / "Đã nhận +2 lượt hôm nay" (`data-s` "+2"); `aria-label` "… thêm 2 lượt mở quà hôm nay" |
| SCR-015 toast khi bấm chip đã nhận | "Bạn đã nhận +1 lượt hôm nay. …" | Giữ | "Bạn đã nhận +2 lượt hôm nay. …" |

## 0d. Cập nhật 15/12/2026 (PO – CHG-034): tính năng ẩn "Kiếm băng trong đá"

- Bỏ nhà xanh lá ở góc phải dãy nhà phía sau (và vũng sáng cửa sổ trước nhà; các nhà khác giữ nguyên). Thay bằng **tảng đá cắm kiếm băng** ở ô (17,4; 1,9), thu 0,85, ngoài vùng đi lại (không thêm vật cản). Chỉ dùng màu sẵn có.
- **Không nhãn, pill, prompt hay gợi ý phím.** Rê chuột mới thấy viền sáng vàng + con trỏ bàn tay (ẩn ô con trỏ trên mặt đất).
- Bấm / chạm: nhân vật đi tới (17,4; 2,75) rồi mở DLG-013; đứng cách tâm đá ≤ 1,6 ô thì mở ngay. Bàn phím: đứng cạnh đá, không có prompt địa điểm, focus ở trang → E / Enter.
- Lần nào cũng mở, không lưu trạng thái "đã mở khóa".
- Camera mặc định 1440 × 900: đá sát mép phải, thấy trọn kiếm. Điện thoại và cửa sổ hẹp phải đi về góc trên bên phải mới thấy.
- Prototype `prototype/plaza-kiem-bang/index.html` · ảnh `ui-reference/screens-plaza-kiem-bang/` · handoff `_handoff/plaza-kiem-bang.md`.

## 1. Quyết định đã chốt (PO, 09/12/2026)

| # | Nội dung | Quyết định |
|---|---|---|
| P-01 | Lượt thưởng khi chia sẻ | Tối đa **+1 lượt mở quà / ngày** – chỉ bài hợp lệ đầu tiên trong ngày được tính |
| P-02 | Danh tính người viết | **Tài khoản không bao giờ lộ** – không ai thấy, kể cả Super Admin; chỉ dùng để xác thực khi trao lượt thưởng. Bài **mặc định ẩn danh**; người viết có thể tự chọn hiện một tên tự nhập (CHG-024, D-093). Ban đầu (CHG-021) là "luôn ẩn danh" |
| P-03 | Kiểm duyệt | **Không kiểm duyệt** (không duyệt trước, không ẩn bài, không báo cáo) – chấp nhận rủi ro C-21 |
| P-04 | Hướng hình ảnh | **2.5D isometric** (làng Giáng sinh ba phần tư), đi lại bằng click / chạm, WASD tùy chọn – theo brief Phase 2 |

## 2. Mặc định Design (đã duyệt cùng CHG-021, 09/12/2026)

| # | Mặc định | Lý do |
|---|---|---|
| D-P1 | Nội dung 5–300 ký tự, chỉ văn bản | 300 vừa thẻ đọc; 5 chặn bài rỗng mà vẫn cho "Bình an nhé" |
| D-P2 | Lượt thưởng dùng trong ngày, hết hạn 23:59:59 (giờ VN), không cộng dồn | Giữ luật "theo ngày" của BR-010 |
| D-P3 | Không chọn loại bài; hình vật trang trí do hệ thống **chọn ngẫu nhiên** trong 5 dạng (quả châu, ngôi sao, tất Giáng sinh, chuông, lá thư) | Brief yêu cầu user không phải chọn; loại bỏ 4 chip loại bài ở bản đề xuất cũ |
| D-P4 | Không sửa, không xóa sau khi gửi | Tài khoản không gắn với bài (trừ bài nhận thưởng, không hiển thị) → không có trang "bài của tôi"; tên đã nhập cũng không sửa được (CHG-024); cần PO xác nhận (Q-05) |
| D-P5 | Viết được 01 → 24/12; từ 25/12 Quảng trường chỉ xem | Lượt thưởng gắn với Lịch Advent (Q-07) |
| D-P6 | Cây hiển thị bài mới nhất tới **154 slot** (≈112 trên cây lớn + 42 trên 6 cây thông nhỏ); bài cũ hơn vẫn đọc trong Bộ sưu tập | Giữ cây đẹp, không rối |

## 3. Điểm brief khác quyết định / thực tế – đã xử lý

| Brief | Xử lý trong thiết kế |
|---|---|
| Chọn hiện tên hoặc ẩn danh; popup hiện "sender display name" | ~~Bỏ lựa chọn tên; form khối "Luôn ẩn danh"~~ (CHG-021). **Khôi phục ở CHG-024:** form có khối **"Người chúc"** (Ẩn danh mặc định / Hiện tên + ô nhập, xem trước "Sẽ hiện: «Tên»") + "Tìm hiểu thêm"; popup ghi tên người chúc hoặc **Ẩn danh**. Tên do người viết tự nhập – **không lấy từ tài khoản** |
| Trạng thái private / rejected / reported, nút báo cáo | Không thiết kế (theo P-03). Mọi bài hợp lệ đều công khai (ẩn danh hoặc kèm tên tự chọn) |
| Stack Laravel + Inertia | Repo thực tế: React + Vite (web) · Node/TypeScript API · Drizzle + PostgreSQL. Thiết kế chỉ dùng SVG, CSS transform và Canvas 2D – không phụ thuộc framework |
| Microcopy tiếng Anh ("SHARE YOUR CHRISTMAS"…) | Giữ UI tiếng Việt theo NFR-006: "Chia sẻ Giáng sinh của bạn", "Bộ sưu tập lời chúc"… |
| 2 ảnh tham chiếu (lịch + làng Giáng sinh) | Không nhận được ảnh làng; dùng nhận diện A3 "Đêm Advent" hiện có + mô tả trong brief |
| Phân loại nội dung → vật trang trí (lời chúc = quả châu…) | Vì user không chọn loại, hình vật trang trí là ngẫu nhiên (D-P3); bộ 5 hình vẫn giữ từ vựng của brief |

## 4. Điều hướng & màn hình

| ID (đề xuất) | Tên | Ghi chú |
|---|---|---|
| SCR-015 | Quảng trường Giáng sinh | Tab mới cạnh "Lịch Advent". Desktop: tab ở header. Mobile: thanh tab dưới **Lịch Advent · Quảng trường · Lời chúc** |
| SCR-016 | Chia sẻ Giáng sinh của bạn (Letter) | Modal trên desktop, toàn màn hình trên mobile |
| DLG-010 | Đọc lời chúc (Gift tag) | Thẻ treo cạnh vật trang trí (desktop) / bottom sheet (mobile) |
| SCR-017 | Bộ sưu tập lời chúc | Side panel 430px (desktop) / sheet toàn chiều cao (mobile) – cách đọc thay thế, truy cập bằng bàn phím |
| DLG-013 | Tính năng ẩn "Kiếm băng trong đá" (CHG-034) | Thẻ giữa màn (cả desktop và mobile) |
| – | Banner trên SCR-004 Lịch | "Viết một lời chúc ở Quảng trường để nhận +1 lượt mở quà hôm nay" (khi chưa nhận). Lịch vẫn là nơi mở quà – không có hệ thống bốc thăm thứ hai |

## 5. Cảnh 2.5D

**Phép chiếu isometric** (đơn vị thế giới = ô): `screenX = (x − y) · 48`, `screenY = (x + y) · 24 − z` (z tính bằng px). Đường tròn bán kính r trên mặt đất → ellipse `rx = 67.9·r`, `ry = 33.9·r`. Vật thể sắp xếp theo độ sâu `x + y` (nhà ở hai cạnh sau luôn phía sau).

**Bố cục thế giới** (ô 0 → 20, cây ở giữa):

| Thành phần | Tọa độ | Vai trò |
|---|---|---|
| Cây thông chung (cao 462px, 6 tầng, bồn đá r = 1.75) | (10, 10) | Địa điểm chính |
| Hòm thư Giáng sinh (hòm đỏ, khe phát sáng) | (14.3, 9.2) | Mở form chia sẻ |
| Ghế gỗ + đèn lồng (vị trí "Ghế ký ức" – tạm tắt chức năng, ẩn thư) | (9.2, 14.3) | Trang trí |
| Quầy sọc đỏ trắng, nơ lớn, chồng quà (vị trí "Góc quà" – tạm tắt chức năng, bỏ nhãn) | (12.6, 4.6) | Trang trí |
| Quầy Ca cao nóng (bỏ chữ trên biển), ghế phụ, người tuyết · cột chỉ đường **tạm ẩn** | trang trí | Không tương tác |
| 10 cột đèn, 6 cây thông nhỏ (chứa vật trang trí tràn) | vòng quanh plaza | |
| Tảng đá cắm kiếm băng (CHG-034, không nhãn) | (17.4, 1.9) | Tính năng ẩn → DLG-013 |
| 13 ngôi nhà + tháp chuông ở hai cạnh sau (CHG-034 bỏ 1 nhà); rừng thông phía sau | x hoặc y < 2.3 | Nền giữa |
| Hàng rào thấp cạnh trước, lối vào chính chéo xuống (đá lát, ngôi sao khảm) | cạnh trước | Khung cảnh |

**Lớp chiều sâu & parallax:** bầu trời + trăng + núi (0.03 × camera) → thế giới (1.0) → tuyết rơi Canvas (3 lớp, bù chuyển động camera theo độ gần) → cành thông tiền cảnh mờ 2 góc dưới (0.14 × camera, blur 1.4px) → vignette.

**Ánh sáng:** đêm navy lạnh, mọi nguồn sáng vàng ấm: quầng ánh sáng cây (rx 600), vũng sáng dưới đèn, cửa sổ nhà, quầy. Đèn nhấp nháy theo 3 nhóm luân phiên mỗi 650ms (kiểu dây đèn Noel) – chủ ý dùng nhịp chậm để nhẹ máy.

## 6. Bảng màu & vật liệu bổ sung (giữ token A3)

| Token mới | Giá trị | Dùng cho |
|---|---|---|
| pine-500 / 700 / 900 | #2F8F5D / #1D6C47 / #0A3124 | Gradient lá thông (sáng trái → tối phải) |
| snow-ground | #F6EAD3 (gần cây) → #DDE5EE → #AFC1D7 → #6F87A8 (xa) | Nền tuyết radial |
| cobble | #25385A vữa · #46597F đá · #7A90B6 viền sáng | Đá lát isometric (pattern) |
| window-warm | #FFE9AE → #F4A43A | Cửa sổ, quầy, đèn lồng |
| paper | #FBF4E4 | Thư, thẻ đọc, thẻ trong bộ sưu tập |
| airmail | sọc 135° red-500 / #FFFDF7 / noel-700 | Viền form chia sẻ |
| wood | #8A5A3B → #5A3723 | Ghế, quầy, biển |

Font: Dancing Script 700 (tiêu đề cảm xúc), Be Vietnam Pro (UI). Primary trên nền tối = gold + chữ #1B1405; trên nền sáng (thư) = red-500. Icon SVG nét 1.9, không emoji.

## 7. Di chuyển & camera

| Hạng mục | Desktop | Mobile |
|---|---|---|
| Đi lại | Click mặt đất → tìm đường A* (lưới 0.5 ô, 8 hướng, làm mượt) · WASD / phím mũi tên | Chạm mặt đất · D-pad tùy chọn (nút bật/tắt) |
| Phản hồi | Ô con trỏ vàng (đi được) / đỏ (vật cản); đường chấm vàng + vòng đích nhấp nháy; dấu chân mờ dần 6s | Như desktop, không có con trỏ |
| Tốc độ | 3.3 ô/giây; nhân vật nhún + vung chân, quay mặt theo hướng | |
| Camera | Bám nhân vật (nhân vật ở 72% chiều cao), nội suy mượt k ≈ 4/giây, giới hạn biên | Nhân vật ở 62%; zoom 0.5–0.72 để thấy gần hết plaza |
| Zoom | Mặc định `vh/980` (0.62–1.05); chế độ Ngắm cây ≤ 1.32 | Ngắm cây ≈ 0.87 (vừa bề ngang) |
| Không bị lạc | Nhãn nổi trên các địa điểm đang hiện (Cây thông, Hòm thư), nhãn "Bạn" trên đầu, panel **Địa điểm** đi nhanh 1 chạm | Hàng chip đi nhanh trên thanh tab |

Click vào địa điểm (nhãn hoặc vật) = đi tới điểm đứng rồi tự thực hiện hành động. Đi tới gần (bán kính 1.8–4.3 ô) = hiện **Prompt** có nút chính, phím tắt **E**, "Để sau" ẩn cho tới khi rời đi.

## 8. Vật trang trí (ornament)

- 5 dạng (ngẫu nhiên): **Quả châu** (đỏ / vàng / xanh băng / bạc), **Ngôi sao** vàng, **Tất Giáng sinh** (đỏ, cổ trắng), **Chuông** vàng nơ đỏ, **Lá thư** nhỏ dấu sáp đỏ. Kích thước ~16px ở zoom 1, vùng chạm r = 13px (+ Bộ sưu tập là cách thay thế).
- Slot sinh theo hình tầng lá, xáo trộn cố định để cây đầy đều ở mọi mức. Bài mới nhận slot kế tiếp.
- Mức cây: **Trống** (vẫn có dây đèn, ruy băng đỏ, ngôi sao, vòng đèn dưới đất) · **Ít** (8) · **Vừa** (36) · **Đầy** (≥150, tràn sang cây nhỏ).
- **Hover** (desktop): phóng 1.5×, quầng vàng, nhãn "Đọc lời chúc". **Chọn**: phóng 1.65×, vòng sáng lan, các vật khác mờ 42%. Mobile: chạm 1 = chọn + thẻ xem trước 2 dòng; chạm 2 / "Đọc lời chúc" = mở thẻ.
- **Thẻ đọc (Gift tag)**: giấy kem, lỗ xỏ + dây vàng nối về vật trang trí, icon vật trang trí, tên người chúc (icon người) hoặc "Ẩn danh" (icon mặt nạ), loại vật · ngày giờ, nội dung 17px, nút ‹ › duyệt (mới nhất trước), đóng bằng ×, Esc hoặc chạm ra ngoài.

## 9. Chia sẻ & lượt thưởng

**Form (Letter)**: tiêu đề "Chia sẻ Giáng sinh của bạn", câu dẫn, textarea dòng kẻ, bộ đếm `n/300`, khối **Người chúc** (CHG-024: radio "Ẩn danh" mặc định / "Hiện tên" + ô nhập ≤ 30 ký tự, đếm `n/30`, xem trước "Sẽ hiện: «Tên»"; nút "Tìm hiểu thêm về người chúc" mở rộng 3 ý), dòng thưởng, nút "Để sau" / **Treo lên cây** (red). Nháp được giữ cục bộ khi đóng.

| Trạng thái | Hiển thị |
|---|---|
| A – chưa nhận hôm nay | Chip header viền vàng + chấm đỏ "Chia sẻ để nhận +1 lượt"; dòng thưởng "Lời chúc đầu tiên hôm nay: +1 lượt mở quà" |
| B – vừa nhận | Thẻ thành công: "Lời chúc đã lên cây!" + vé vàng **+1 lượt mở quà hôm nay** · "Mở quà ở Lịch Advent" / "Ở lại ngắm cây" |
| C – đã nhận trước đó | Chip "Đã nhận +1 lượt hôm nay"; form ghi "vẫn gửi tiếp được, không cộng thêm lượt"; thẻ thành công không có vé |
| D – không hợp lệ | Viền đỏ + lỗi thân thiện: trống / < 5 ký tự / > 300 ký tự (có số ký tự hiện tại). Tên: > 30 ký tự hoặc có xuống dòng → lỗi dưới ô tên (hiện ngay khi nhập) |
| Lỗi gửi | Nút trở lại, thông báo "Chưa gửi được — lời chúc của bạn vẫn còn nguyên ở đây", nội dung giữ nguyên |

**Hoạt ảnh gửi** (tổng ≈ 3s; tắt khi `prefers-reduced-motion`):

| t (ms) | Sự kiện |
|---|---|
| 0 | Nút → "Đang treo…" (spinner) – chờ API |
| +0 | Lá thư gấp lại (scale 0.25, xoay −8°, 420ms); quả cầu sáng hiện ở giữa ô chữ |
| +400 | Đóng form, camera vào chế độ Ngắm cây (700ms) |
| +1100 | Quả cầu bay theo đường cong Bézier tới slot (1050ms), vệt tia sáng |
| +2150 | Vật trang trí "pop" (0 → 1, 700ms), 16 tia + vòng sáng lan (900ms), quầng nhấp nháy cho tới khi chọn vật khác |
| +2600 | Thẻ thành công (B hoặc C) |

## 10. Bộ sưu tập lời chúc

Tiêu đề script, "36 lời chúc" (CHG-024 bỏ "tất cả đều ẩn danh"), ô tìm "Tìm lời chúc hoặc tên…" (không dấu vẫn khớp; tìm cả nội dung và tên người chúc), Mới nhất / Ngẫu nhiên, chip lọc theo dạng vật trang trí, thẻ giấy (icon, nội dung, "{tên hoặc Ẩn danh} · ngày giờ", **Xem trên cây** → đóng panel, camera tới vật trang trí, mở thẻ đọc). Trạng thái rỗng và không có kết quả có lời nhắn riêng.

## 11. 16 trạng thái trong prototype

| # | Trạng thái | # | Trạng thái |
|---|---|---|---|
| 1 | Lần đầu vào (lời chào + hướng dẫn điều khiển) | 9 | Vật trang trí mới bay lên cây (chạy tự động) |
| 2 | Cây đầy lời chúc (150) | 10 | Rê chuột lên vật trang trí |
| 3 | Dạo bước desktop (đường đi + đích) | 11 | Đã chọn vật trang trí (thẻ xem trước) |
| 4 | Dạo bước mobile (D-pad, chip đi nhanh) | 12 | Popup đọc lời chúc |
| 5 | Đến gần cây thông (Prompt) | 13 | Bộ sưu tập lời chúc |
| 6 | Form chia sẻ | 14 | Đã nhận thưởng hôm nay (C) |
| 7 | Ẩn danh – giải thích quyền riêng tư (bản cũ "luôn ẩn danh"; bản chạy: khối Người chúc, CHG-024) | 15 | Quảng trường chưa có lời chúc |
| 8 | Gửi thành công (+1 lượt) | 16 | Đang tải → lỗi tải ("Thử lại", "Về Lịch Advent", mã lỗi) |

## 12. Component mới

PlazaScene · IsoProp (House, Stall, Lamp, Pine, Mailbox, Bench, GiftBox) · Avatar · LocationLabel · PlacesPanel / QuickTravelChips · ProximityPrompt · FocusBar · Ornament (5 dạng × trạng thái default / hover / selected / new) · GiftTag · ShareLetter · BonusChip · BonusTicket · SuccessCard · WishCollection + WishCard · DPad · SnowLayer · LoadingScreen / ErrorScreen. Nút, chip, segmented, input dùng lại component R1.1 (viền input #748CAE, focus vàng 3px).

## 13. Trợ năng

- Mọi hành động trên cảnh đều có đường thay thế bằng nút: panel Địa điểm (Hòm thư → form), chip thưởng, Bộ sưu tập (đọc toàn bộ bằng bàn phím / screen reader).
- Esc đóng lớp trên cùng; E kích hoạt Prompt; WASD / mũi tên đi lại; vùng chạm ≥ 44px cho mọi nút; input 16px.
- `prefers-reduced-motion`: tắt bay, pop, nhấp nháy, tuyết đứng yên, camera chuyển thẳng.
- Thông báo trạng thái qua `role=status` / `alert`; cảnh có `aria-label` mô tả.

## 14. Ghi chú kỹ thuật cho dev

- Không cần three.js: cảnh là **một SVG** dựng bằng code (≈4.8k node), camera = CSS `transform` trên phần tử `<svg>` (`will-change: transform`, re-raster sau khi đổi zoom), tuyết = Canvas 2D. Toàn bộ chạy offline trong LAN, không tải ảnh ngoài.
- Tránh animation liên tục trong SVG (gây vẽ lại vùng lớn): đèn nhấp nháy bằng đổi class mỗi 650ms; sao trời là lớp HTML riêng (opacity composited).
- Hiệu năng cần đo trên máy văn phòng thực tế; mục tiêu ≥ 50fps khi đi lại trên Chrome có GPU. Phương án dự phòng: tắt tiền cảnh mờ + giảm số bông tuyết.
- Dữ liệu (PO chốt 09/12 – ẩn danh tuyệt đối; thực thi bằng CHG-026, Proposed): `posts(id UUID, content, ornament_shape, ornament_color, created_at)` – **không có cột người viết** (ẩn danh cả DB và backup); `share_bonus_claims` (người + ngày, unique; dạng rõ hay băm có khóa: Q-26.1) không gắn bài, không lưu giờ. Kết quả mở quà: `draw_no` + `is_bonus`, unique `(user_id, day, draw_no)` (CHG-022).
- API: `GET /plaza/posts?cursor` (không có tác giả), `POST /plaza/posts` → `{post, bonusGranted, bonusClaimedToday}`, `GET /me/bonus-today`.

## 15. Câu hỏi còn mở

Q-02, Q-05, Q-06, Q-07 đã chốt khi duyệt CHG-021 (xem mục 2, D-082, D-085, D-086). Còn mở: **Q-08** – quan hệ với R2 cũ (C-30). Số lượt cơ bản cấu hình được trong `.env`: CHG-022 (đã duyệt 09/12) – `DAILY_DRAW_LIMIT`, lượt thưởng `SHARE_BONUS_DRAWS_PER_DAY`. Nội dung trong prototype là **mẫu**.
