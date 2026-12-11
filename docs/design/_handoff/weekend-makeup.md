# Handoff – Chuỗi chăm chỉ 14 → 24/12 & mở bù quà cuối tuần ngày 25/12 (`weekend-makeup`)

| | |
|---|---|
| Trạng thái | **ĐỀ XUẤT thiết kế – Proposed, chưa duyệt CR.** PO đã trả lời các câu hỏi thiết kế ngày 11/12/2026 (Q-30.1 → 30.7, 30.9, 30.13 – mục 6.1) và góp ý chữ thẻ chuỗi / DLG-012 cùng ngày (mục 6.1, dòng cuối); các câu còn lại theo phương án đề xuất. Không ghi `Approved` vào tài liệu gốc trước khi PO duyệt CR |
| Change Request | **CHG-030** (sau CHG-029 – cũng đang Proposed). BA chép bản nháp mục 9.2 vào `docs/CHANGE_REQUESTS.md` khi tiếp nhận |
| Ngày | 11/12/2026 · đề xuất bởi Claude (UI/UX) |
| Prototype | `docs/design/prototype/weekend-makeup/index.html` (mở trực tiếp, chạy offline). Khung riêng: `cal-1440.html`, `cal-390.html` – màn Lịch dựng theo ngày 12/12 → 25/12, có dải tuần lộc, thẻ / chip Chuỗi chăm chỉ, DLG-012, ô mở bù, thẻ quà mở bù |
| Ảnh | `docs/design/ui-reference/screens-weekend-makeup/` – ảnh chính `<MÃ>-<1440\|390>.png`, ảnh trạng thái thêm hậu tố. Mobile chụp 2×. Dữ liệu giả (tài khoản mẫu "Minh Anh", lịch bắt đầu 03/12) |
| Mã dùng | sửa **GL-05**, **SCR-004**, **SCR-005 / 006**, **DLG-002**, **DLG-003**, **SCR-018**, **SCR-011** · mới **DLG-012** · **UF-13** |
| Mã không dùng | SCR-019 · POP-004 · OVL-002 · GL-06 – không có màn / popup / lớp phủ / thành phần toàn cục mới (thẻ chuỗi chỉ nằm ở SCR-004; hiệu ứng mở dùng lại OVL-001) |
| Design System | Không thêm màu / font. Dải băng câu nhắc dùng gradient xanh băng của theme `snow` (POP-002: #EAF3FA → #CFE2EF); banner dùng đúng tone Banner có sẵn (`info` / `warn` / `success`); vàng `--star-400` cho chuỗi và viền ô mở bù. Emoji 🎁 trong câu PO → **icon SVG hộp quà** (quy ước "không emoji") |
| Xung đột quyết định cũ | **D-033, D-045, D-053, D-088, BR-012, BR-042** ghi "không có mở bù". CR này là **ngoại lệ có điều kiện** – cần PO xác nhận và BA sửa các mục đó (mục 9.1) |

---

## 0. Tóm tắt – đọc trước

| Yêu cầu PO | Thiết kế đề xuất |
|---|---|
| Hiện câu "Chăm chỉ bốc thăm mỗi ngày từ 14/12 đến 24/12, hệ thống sẽ cân nhắc trao cho bạn cơ hội mở bù những món quà cuối tuần đã lỡ hẹn. Đi làm có thể lười, nhưng săn quà thì đừng nhé! 🎁" **dưới dải thông báo, sau thông báo trúng quà** | Câu chạy **trên chính dải tuần lộc GL-05**, **cùng lượt với câu trúng quà, đi sau và cách một khoảng** (PO chốt Q-30.2: 200 px desktop / 140 px mobile), dải băng màu xanh băng để phân biệt với tin trúng quà; giữ chữ PO nhưng sửa "mỗi ngày" → "mỗi ngày làm việc" (PO chốt Q-30.13), 🎁 → icon SVG. Từ 14/12 chỉ hiện cho người còn giữ chuỗi; 24/12 người đủ chuỗi thấy câu "đã đủ chuỗi" |
| Ai bốc mỗi ngày 14/12 → 24/12 (≥ 1 lượt / ngày) thì 25/12 sau 11:11 mở được các ngày T7, CN đã bỏ qua | **Chuỗi chăm chỉ** = 9 ngày làm việc 14–18, 21–24/12 (PO chốt Q-30.1: không tính 19, 20). Đủ chuỗi là **chắc chắn** được mở bù (Q-30.4). Đủ chuỗi → **25/12 từ 11:11 đến 23:59** mỗi thứ Bảy / Chủ nhật đã lỡ (từ ngày bắt đầu lịch đến 20/12) trở thành ô **"Mở bù"** trên lịch, mỗi ngày 1 lượt, cùng kho và quy tắc bốc như quà mỗi ngày |
| (bổ sung để người dùng hiểu luật) | Thẻ **"Chuỗi chăm chỉ"** ở cột trái màn Lịch (desktop) / **chip** cạnh "Event đổi quà" (mobile), mở **DLG-012** giải thích cách tính và danh sách cuối tuần đang chờ mở bù (PO chốt Q-30.3: hiện tiến độ) |

PO chốt 11/12/2026: chuỗi chỉ tính **ngày làm việc** – cuối tuần là những ngày được mở bù; 19, 20 không bắt buộc, lỡ thì cũng được mở bù (ai bốc 19, 20 thì không cần bù – mọi người vẫn truy cập được cuối tuần, D-045). Kho quà: **BTC bổ sung trước 25/12** (Q-30.7).

---

## 1. SCREEN_SPECIFICATION.md

### 1.1 Chèn sau bảng của mục `## GL-05 · Dải thông báo trúng quà (mới – CHG-025)` (ngay trước `## SCR-018 · Giỏ quà (mới – CHG-027)`)

```markdown
### GL-05 · Bổ sung: câu nhắc chuyên cần (CHG-030 – đề xuất, chưa duyệt)

| Mục | Spec |
|---|---|
| Requirement | FR-046 · BR-059, BR-060 (số đề xuất – BA cấp chính thức) |
| Prototype / ảnh | `prototype/weekend-makeup/` (nút "Dải: câu chuyên cần") · `screens-weekend-makeup/GL-05-*.png` |
| Thứ tự chạy (PO chốt Q-30.2) | **Một lượt chạy = một "đoàn"**: xe tuần lộc → băng câu trúng quà → vệt sao (như cũ) → **khoảng trống 200 px (desktop) / 140 px (mobile)** → băng câu chuyên cần → vệt sao. Cả đoàn chạy phải → trái cùng tốc độ (72 / 55 px/giây); hết lượt mới gọi lại API đổi người trúng rồi chạy đoàn mới. Không có câu chuyên cần (đứt chuỗi, từ 25/12) → đoàn chỉ có băng trúng quà như hiện tại |
| Câu – chuỗi (đến 24/12) | "Chăm chỉ bốc thăm mỗi ngày làm việc từ **14/12 đến 24/12**, hệ thống sẽ cân nhắc trao cho bạn cơ hội **mở bù những món quà cuối tuần** đã lỡ hẹn. Đi làm có thể lười, nhưng săn quà thì đừng nhé!" + **icon hộp quà** (SVG 20 px: hộp đỏ, nắp #E0464B, nơ vàng; `aria-label` "hộp quà") thay emoji 🎁. Cụm ngày đỏ `--red-700` 700; cụm "mở bù…" xanh `--noel-700` 700 · Chữ "mỗi ngày làm việc" thay "mỗi ngày" trong câu PO (PO chốt Q-30.13) |
| Câu – đủ chuỗi (24/12, sau khi người xem đã bốc) | "Bạn đã giữ đủ chuỗi chăm chỉ **14/12 → 24/12**! Đúng **11:11 ngày 25/12** quay lại mở bù quà cuối tuần đã lỡ nhé." + icon hộp quà |
| Hình | Dải băng giấy cùng khuôn RibbonText (cao 28, đuôi én 11), nền **xanh băng** gradient #EAF3FA → #CFE2EF, chữ `--ink-900` (khác băng kem của tin trúng quà và băng vàng chúc mừng). Xe tuần lộc chỉ kéo ở đầu đoàn; băng câu nhắc không có dây nối – khoảng trống là chủ ý để hai tin tách bạch |
| Ai thấy | Tới hết 13/12: mọi người (khi dải đang hiện). 14 → 24/12: người **còn giữ chuỗi** (chưa có ngày bắt buộc nào bị bỏ). **Đứt chuỗi → không hiện nữa** (chỉ còn câu trúng quà). Từ 25/12 dải ẩn như BR-047 |
| Giảm chuyển động | Dải không chạy: **2 dòng xếp chồng** – dòng 1 câu trúng quà (như cũ, tối đa 3 dòng chữ), dòng 2 câu nhắc **bản ngắn**: "Bốc thăm đủ các ngày làm việc **14 → 24/12** để có cơ hội **mở bù quà cuối tuần** đã lỡ." / đủ chuỗi: "Đủ chuỗi chăm chỉ! **11:11 ngày 25/12** mở bù quà cuối tuần đã lỡ." Dải cao lên theo nội dung; trang có đệm dưới tương ứng |
| Trợ năng | Đoạn ẩn `tk-sr` đọc cả hai câu của lượt đang chạy (câu trúng quà rồi câu nhắc; văn bản thuần, "hộp quà" đọc từ `aria-label` icon); chế độ tĩnh cũng đọc cả 2 câu. Tạm dừng / rê chuột / focus như cũ |
| Tắt | `WINNER_TICKER_ENABLED=false` (tắt cả dải) hoặc `WEEKEND_MAKEUP_ENABLED=false` (chỉ bỏ câu nhắc) |
```

### 1.2 Chèn sau mục `## Nhiều lượt mở quà / ngày (CHG-022)` (ngay trước `## SCR-015 · Quảng trường Giáng sinh (mới)`)

```markdown
## SCR-004 · Bổ sung: Chuỗi chăm chỉ & mở bù cuối tuần (CHG-030 – đề xuất, chưa duyệt)

| Mục | Spec |
|---|---|
| Requirement | FR-046, FR-047 · BR-059 → BR-064 (đề xuất) · ngoại lệ có điều kiện của BR-012 / BR-042 (D-033, D-053) |
| Prototype / ảnh | `prototype/weekend-makeup/index.html` · `screens-weekend-makeup/SCR-004-*.png` |
| Quy tắc chuỗi | Ngày bắt buộc: **14, 15, 16, 17, 18, 21, 22, 23, 24/12** (thứ Hai → thứ Sáu). Mỗi ngày ≥ 1 lượt bất kỳ (lượt cơ bản, lượt thưởng Quảng trường, kể cả "Chúc may mắn" / quà dự phòng). Theo ngày giờ máy chủ, có dung sai 10 giây sau 00:00 (EC-03). T7 19, CN 20 không bắt buộc. Trạng thái: **chưa bắt đầu** (trước 14/12) · **đang giữ** · **đứt** (một ngày bắt buộc đã qua mà không có lượt) · **đủ** (9/9) |
| Ngày được mở bù | Mỗi **thứ Bảy, Chủ nhật** từ ngày bắt đầu lịch (SCR-013) đến 20/12 mà tài khoản **không có lượt nào**. Mỗi ngày **1 lượt**, kể cả khi `DAILY_DRAW_LIMIT` > 1. Ngày thường đã lỡ không được mở bù |
| Thời gian mở bù | **25/12 11:11:00 → 23:59:59** (giờ máy chủ – cùng mốc ghép quà, `matchingTime`). Sau đó ô chưa mở bù trở lại "Đã lỡ" |
| Thẻ "Chuỗi chăm chỉ" – desktop (≥ 1280: cột trái, giữa nút CTA và chú thích) | Thẻ nền trắng 6%, viền vàng 32%, bo 16, đệm 12 / 16. Hàng đầu: vòng vàng 30 (icon lịch có dấu tick) · **"Chuỗi chăm chỉ"** 16/700 + dòng nhỏ "Ngày làm việc 14 → 24/12" · số **"n/9"** vàng 20/700. Hàng chấm: 9 chấm 28 kèm số ngày 12 px, giữa 18 và 21 là ô "T7·CN" xám (không bắt buộc). Chấm: **đã bốc** = nền vàng + tick · **hôm nay chưa bốc** = viền vàng nét đứt, số ngày vàng · **bỏ lỡ** = nền đỏ `--red-500` + dấu × trắng · **chưa đến** = viền trắng 35%. Câu trạng thái 13,5 `--muted-dark` (mục "Nội dung chữ"). **Không có link chữ** (bỏ "Xem cách mở bù" theo góp ý PO 11/12): mở DLG-012 bằng nút tròn 36 (nền trắng 8%, mũi tên › vàng, `aria-label` "Xem chi tiết Chuỗi chăm chỉ") ở cuối hàng đầu, cạnh "n/9"; bấm chuột / chạm vào bất kỳ đâu trên thẻ cũng mở (hover: nền trắng 10%). Hiện từ khi phát hành tới hết 24/12; 25/12 thay bằng banner mở bù |
| Chip – mobile (< 1280 khi cột trái gộp; < 720 bắt buộc) | Nằm cuối dòng "Event đổi quà 25/12" (căn phải): pill cao 30 (vùng bấm 44), viền vàng 50%: 9 chấm mini 6 px (cùng màu trạng thái, khe giữa 18 và 21) + chữ "n/9" / "Từ 14/12" / "Đứt chuỗi" + mũi tên → DLG-012. Đủ chuỗi: nền vàng chữ #1B1405. 25/12 (đủ chuỗi, có ngày lỡ): chip vàng "Mở bù 11:11" / "Mở bù · còn n" / "Đã mở bù" |
| Nội dung chữ – câu trạng thái | Chưa bắt đầu: "Bắt đầu từ thứ Hai **14/12**: mỗi ngày làm việc bốc ít nhất 1 lượt." · Đang giữ, hôm nay chưa bốc: "Hôm nay chưa bốc – giữ chuỗi bằng 1 lượt trước **23:59** nhé." · Đang giữ, đã bốc: "Giữ chuỗi tốt lắm! Hẹn thứ … **dd/12**." (thứ Sáu 18: "Hẹn thứ hai **21/12** – thứ Bảy, Chủ nhật không bắt buộc.") · Đứt: "Chuỗi đứt ngày **dd/12** – lần này không mở bù được. Quà mỗi ngày vẫn chờ bạn!" · Đủ: "Đủ 9/9! Đúng **11:11 ngày 25/12** mở bù **n** quà cuối tuần đã lỡ (…)." / không lỡ ngày nào: "Đủ 9/9! Bạn không lỡ cuối tuần nào – siêng quá!" |
| Toast khi bốc | Sau khi đóng thẻ quà của lượt đầu tiên trong một ngày bắt buộc (chuỗi chưa đứt): "Chuỗi chăm chỉ **n/9** – giữ vững nhé!"; lượt làm đủ 9/9: "Đủ chuỗi chăm chỉ 9/9! Hẹn 11:11 ngày 25/12 mở bù quà cuối tuần." |
| Ô lịch ngày 25/12 (người đủ chuỗi) | Ô cuối tuần đã lỡ: **trước 11:11** – nền "đã lỡ" + viền vàng nét đứt mờ bên trong + huy hiệu đồng hồ góc phải trên + nhãn **"11:11"** (pill navy viền vàng) lấn mép dưới; bấm → toast "Mở bù lúc 11:11 hôm nay – quay lại nhé!". **Sau 11:11** – nền `--noel-700`, viền vàng nét đứt bên trong, vòng vàng 2 px ngoài + quầng thở 2,4 s (giảm chuyển động: đứng yên), số trắng, icon hộp quà vàng góc phải dưới, nhãn đỏ **"Mở bù"** lấn mép dưới (như "Hôm nay"); bấm → OVL-001 → thẻ quà mở bù. **Đã mở bù** – như ô "đã mở" (nền `--snow-50`, số đỏ, icon loại quà) + huy hiệu sao vàng viền trắng góc phải trên |
| Banner (trên lưới, 25/12, người đủ chuỗi) | Trước 11:11 – tone `info`, icon đồng hồ: "**Bạn giữ đủ chuỗi chăm chỉ!** Đúng 11:11 hôm nay mở bù n quà cuối tuần đã lỡ (05, 06, 13, 19/12)." · Sau 11:11 còn quà – tone `warn`, icon hộp quà: "**Đến giờ mở bù rồi!** Còn n quà cuối tuần – bấm ô viền vàng hoặc nút "Mở bù", trước 23:59 hôm nay." · Đã mở hết – tone `success`: "**Đã mở bù đủ n quà cuối tuần.** Giáng sinh an lành!" · Đủ chuỗi nhưng không lỡ ngày nào – `success`, icon sao: "**Siêng quá!** Bạn giữ đủ chuỗi và không lỡ ngày cuối tuần nào – không có quà cần mở bù." Người không đủ chuỗi: **không có banner** (Q-30.8) |
| CTA (vị trí nút "Mở quà hôm nay") | 25/12 sau 11:11, còn ngày chờ: nút vàng **"Mở bù quà cuối tuần · còn n"** → mở ngày sớm nhất còn lại. Trước 11:11 / đã mở hết / không đủ chuỗi: không có nút |
| Chú thích | Desktop thêm dòng "Viền vàng – cuối tuần được mở bù" (ô mẫu navy viền vàng nét đứt) khi còn ô mở bù; mobile: "Ô viền vàng: cuối tuần được mở bù · Ô tối: ngày đã qua" |
| Ô đã lỡ – toast (thay câu DLG-002 cũ theo ngữ cảnh) | Trước 25/12, cuối tuần, chuỗi chưa đứt: "Đã lỡ – giữ chuỗi chăm chỉ 14 → 24/12 để mở bù ô dd/12 vào ngày 25/12." · 25/12, cuối tuần, không đủ chuỗi: "Đã lỡ – ô dd/12 không mở bù được: chưa đủ chuỗi chăm chỉ 14 → 24/12." · 25/12, ngày thường, người đủ chuỗi: "Đã lỡ – chỉ thứ Bảy, Chủ nhật mới được mở bù." · Còn lại: giữ "Đã lỡ – ô dd/12 không mở bù được" |
| Trạng thái màn | Đang tải: skeleton lưới + skeleton thẻ chuỗi · Lỗi tải lịch: Banner "Không tải được lịch." như cũ (thẻ chuỗi ẩn) · Từ 26/12 (phase `ended`): không còn ô mở bù; banner kết thúc mùa như cũ |
| Trợ năng | Thẻ chuỗi `section` có nhãn; danh sách chấm là `ol` "Các ngày làm việc 14 → 24/12", mỗi chấm có `aria-label` "T5 17/12: hôm nay, chưa bốc" / "đã bốc" / "không bốc – đứt chuỗi"; trạng thái không chỉ bằng màu (tick, ×, nét đứt). Ô lịch `aria-label`: "05/12, Thứ Bảy đã lỡ, mở bù lúc 11:11" · "05/12, Thứ Bảy, mở bù được – mở quà" · "05/12, đã mở bù, quà tặng". Chip mobile `aria-haspopup=dialog` |

### SCR-005 / SCR-006 · Thẻ quà mở bù (CHG-030 – đề xuất)

| Mục | Spec |
|---|---|
| Ảnh | `screens-weekend-makeup/SCR-005-*.png` |
| Khác thẻ thường | Hàng đầu: badge loại quà · **badge "Mở bù"** (nền #FFF8E4, viền vàng `--star-600` 70%, chữ #7A5410, sao 4 cánh) · bên phải "Quà ngày dd/12" (ngày cuối tuần, không phải 25/12). Dòng phụ 13,5 `--muted-600`: "Thứ Bảy 05/12 · mở bù lúc hh:mm ngày 25/12 nhờ chuỗi chăm chỉ". Thân thẻ theo loại như cũ |
| Chân thẻ | Còn ngày chờ: nút chính **"Mở bù tiếp · còn n ›"** (đi thẳng OVL-001 ngày kế tiếp) + "Về lịch". Hết: chỉ "Về lịch" (nút chính). Xem lại (SCR-006 từ ô đã mở bù / Giỏ quà): không có "Mở bù tiếp" |
| Lỗi | Thẻ "Chưa mở được" + Banner error "Không mở được quà mở bù. Quà chưa được tạo, bạn có thể thử lại." + "Thử lại" / "Về lịch" (như SCR-005) |
| Đóng | Về Lịch, focus về ô vừa mở bù (nay là "đã mở bù") |
| Câu trả lời | Câu đố / thử thách / thật lòng trúng khi mở bù vẫn trả lời được đến hết 25/12 (BR-023) – nhắc thêm dòng "Trả lời trước 23:59 hôm nay" dưới ô trả lời khi ngày hiện tại là 25/12 |
```

### 1.3 Chèn trước `## Dialog & overlay` (sau mục DLG-011 nếu CHG-029 đã ghép)

```markdown
## DLG-012 · Chuỗi chăm chỉ (CHG-030 – đề xuất, chưa duyệt)

| Mục | Spec |
|---|---|
| Mở từ | SCR-004: nút › trên thẻ chuỗi hoặc bấm vào thẻ (desktop) · chip chuỗi (mobile) |
| Dạng | Dialog chuẩn: < 768 bottom sheet có tay nắm; ≥ 768 dialog 480 giữa màn. Dải GL-05 tạm dừng khi mở |
| Nội dung | Đầu: huy hiệu tròn vàng 48 (icon lịch tick) · tiêu đề Dancing Script đỏ **"Chuỗi chăm chỉ"** · mô tả "Mỗi ngày làm việc từ 14/12 đến 24/12, bốc ít nhất 1 lượt. Giữ đủ chuỗi để mở bù quà thứ Bảy, Chủ nhật đã lỡ vào ngày 25/12." · nút đóng 44. **Tiến độ**: khối navy bo 16 – "Tiến độ" + "n/9" + hàng chấm (như thẻ) + câu trạng thái (không có đuôi "Cuối tuần đã lỡ: …"). **"Cuối tuần đã lỡ – chờ mở bù"**: chip giấy vàng nhạt "Thứ Bảy 05/12"… (đã mở bù: chip xanh lá "… · đã mở bù"); không có: "Bạn chưa lỡ ngày cuối tuần nào." + ghi chú thời gian chỉ ngày 25/12 ("Đang mở bù: tới 23:59 hôm nay." / "Mở bù lúc 11:11 hôm nay, tới 23:59." / "Chuỗi chưa đủ nên lần này không mở bù được."); trước 25/12 không có ghi chú (bỏ câu "Giữ đủ chuỗi → đúng 11:11…" theo góp ý PO 11/12). (Bỏ danh sách 3 luật "Lượt nào cũng tính…", "Thứ Bảy 19 và Chủ nhật 20…", "Quà mở bù lấy từ kho chung…" theo góp ý PO 11/12 – luật vẫn áp dụng, chỉ không ghi trong hộp thoại.) Chân: nút chính **"Đã hiểu"** |
| Đóng | X, "Đã hiểu", Esc, bấm nền tối; focus trả về link / chip |
| a11y | `role=dialog aria-modal aria-labelledby aria-describedby`; Tab vòng trong hộp thoại |
```

### 1.4 Bảng `## Dialog & overlay`

- Dòng `| DLG-002 | Toast (2,5 s) | …` – nối thêm vào cột nội dung: `· CHG-030: câu "Đã lỡ" theo ngữ cảnh mở bù (SCR-004 bổ sung CHG-030)`.
- Dòng `| DLG-003 | Dialog | …` – nối thêm: `· CHG-030: người đủ chuỗi thấy thêm dòng "Bạn còn n quà cuối tuần được mở bù" + nút "Mở bù ngay" (sau 11:11) hoặc "Mở bù lúc 11:11" (trước 11:11, chỉ là chữ)`.
- Chèn dòng sau dòng DLG-011 (hoặc sau dòng `DLG-006 / 007 / 008` nếu CHG-029 chưa ghép):

```markdown
| DLG-012 | Bottom sheet → dialog 480 | "Chuỗi chăm chỉ" · tiến độ 9 ngày · cuối tuần chờ mở bù · "Đã hiểu" (CHG-030 – đề xuất) | `screens-weekend-makeup/DLG-012-*` |
```

### 1.5 Chỉnh nhỏ các màn khác (nối vào bảng của từng màn khi duyệt)

| Màn | Thêm |
|---|---|
| SCR-018 Giỏ quà | Quà mở bù nằm theo **ngày cuối tuần** gốc (tem ngày dd/12), chip trạng thái **"Mở bù 25/12"** (nền #FFF8E4, viền vàng, sao); lọc / tab như cũ |
| SCR-011 Ai trúng quà gì | Cột lượt: **"Mở bù"** (như "Thưởng"); ngày = ngày cuối tuần, giờ mở = 25/12 |
| SCR-006 | Mở từ ô "đã mở bù": thẻ có badge "Mở bù", không có "Mở bù tiếp" |

---

## 2. COMPONENT_SPECIFICATION.md

### 2.1 Bảng `## 2. Người tham gia` – chèn dòng ngay sau dòng `| **CalendarTile** | …`

```markdown
| **CalendarTile – bổ sung (CHG-030)** | Thêm prop `makeup?: "wait" \| "ready" \| "done"` cho ô cuối tuần đã lỡ ngày 25/12 (state gốc vẫn `missed` / `opened`). **wait**: nền `--past-dark`, số #B9CDE6, viền trong nét đứt 2 px vàng 55% (cách mép 5 / 7 px), huy hiệu đồng hồ (navy viền vàng, 18 / 30) góc phải trên, nhãn "11:11" (navy, viền vàng 1,5, chữ vàng 10 / 13 px) lấn mép dưới 8 px. **ready**: nền `--noel-700`, viền trong nét đứt vàng 85%, vòng ngoài 2 px `--star-400` + quầng `0 6px 14→22px rgba(242,184,75,.25→.55)` thở 2,4 s, số trắng, icon hộp quà vàng góc phải dưới, nhãn đỏ "Mở bù" (như nhãn "Hôm nay"). **done**: như `opened` + huy hiệu sao vàng viền trắng 2 px (18 / 30) góc phải trên. Giảm chuyển động: bỏ quầng thở |
```

### 2.2 Bảng `## 5. Dải thông báo trúng quà (CHG-025)` – chèn dòng sau dòng `| **WinnerTicker (GL-05)** | …`

```markdown
| **WinnerTicker – câu nhắc (CHG-030)** | Trong `tk-run`: SleighGroup · RibbonText (tin trúng quà) · SparkTrail · **TickerGap** (khối trống `GAP` = 200 / 140 px, `aria-hidden`) · RibbonText `remind` · SparkTrail. Độ dài animation tính theo cả đoàn; `onfinish` mới `refetch`. RibbonText biến thể **`remind`**: nền gradient #EAF3FA → #CFE2EF, chữ `--ink-900`, cụm ngày `.d` `--red-700` 700, cụm hành động `.m` `--noel-700` 700, kết bằng **GiftIcon** (SVG 20, `aria-label` "hộp quà"). Chế độ tĩnh: 2 `tk-run` xếp chồng, khe 5 px, dòng 2 ẩn xe tuần lộc (giữ chỗ để thẳng hàng), câu nhắc bản ngắn |
```

### 2.3 Chèn mục mới ở cuối file (sau §8 nếu CHG-029 đã ghép, nếu không thì sau §7)

```markdown
## 9. Chuỗi chăm chỉ & mở bù (CHG-030 – đề xuất, chưa duyệt)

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
```

---

## 3. USER_FLOW.md

### 3.1 UF-02 – sửa nhánh "Đã qua, chưa mở"

Thay dòng `C -- Đã qua, chưa mở --> N1[DLG-002 Đã lỡ]` bằng:

```
  C -- Đã qua, chưa mở --> MK{25/12 sau 11:11, đủ chuỗi chăm chỉ và là T7 / CN? · CHG-030}
  MK -- Không --> N1[DLG-002 Đã lỡ · câu theo ngữ cảnh mở bù]
  MK -- Có --> UF13[UF-13 Mở bù]
```

### 3.2 Chèn sau `### UF-11 Đọc điều ước (mới – CHG-021)` (sau UF-12 nếu CHG-029 đã ghép; trước `## 7. Quan hệ giữa các màn hình`)

````markdown
### UF-13 Chuỗi chăm chỉ 14 → 24/12 và mở bù quà cuối tuần ngày 25/12 (CHG-030 – đề xuất)

```mermaid
flowchart TD
  CAL[SCR-004 Lịch] --> TK["GL-05: câu trúng quà · khoảng trống · câu chuyên cần (khi còn giữ chuỗi)"]
  CAL --> ST["Thẻ / chip Chuỗi chăm chỉ"] -- "Bấm thẻ / nút › / chip" --> D12[DLG-012 Chuỗi chăm chỉ] --> CAL
  CAL --> DAY{"Hôm nay là ngày làm việc 14 → 24/12?"}
  DAY -- Có --> OPEN["Mở quà hôm nay (UF-02)"] --> PLUS["Toast 'Chuỗi chăm chỉ n/9 – giữ vững nhé!'"]
  DAY -- "Qua ngày mà không bốc" --> BRK["Chuỗi đứt · câu nhắc biến mất · thẻ báo ngày đứt"]
  PLUS --> FULL{"Đủ 9/9?"}
  FULL -- Có --> DONE["24/12: câu 'Bạn đã giữ đủ chuỗi…' trên dải"]
  DONE --> X25["25/12"]
  X25 --> T{"Trước 11:11?"}
  T -- Có --> W["Ô T7 / CN đã lỡ: viền vàng + '11:11' · banner báo trước"]
  W -- "11:11" --> R["Ô 'Mở bù' + nút 'Mở bù quà cuối tuần · còn n'"]
  T -- Không --> R
  R --> OVL[OVL-001] --> CARD["SCR-005 thẻ quà 'Mở bù' · 'Mở bù tiếp · còn n'"]
  CARD -- "Mở bù tiếp" --> OVL
  CARD -- "Về lịch" --> R
  CARD -- "Lỗi mạng" --> ERR["Thẻ lỗi + Thử lại · chưa tạo kết quả"] --> OVL
  R -- "Hết ngày chờ" --> OK["Banner 'Đã mở bù đủ n quà cuối tuần'"]
  R -- "Quá 23:59" --> EXP["Ô chưa mở bù trở lại 'Đã lỡ'"]
```

- Mỗi ngày cuối tuần mở bù đúng 1 lần (idempotent theo tài khoản + ngày): 2 tab / bấm 2 lần chỉ ra 1 kết quả.
- Không đủ chuỗi: ngày 25/12 không có banner / ô mở bù; chạm ô cuối tuần đã lỡ → toast giải thích.
````

### 3.3 Bảng `## 7. Quan hệ giữa các màn hình` – chèn sau dòng cuối

```markdown
| SCR-004 | DLG-012 | Thẻ chuỗi / nút › (desktop) · chip chuỗi (mobile) | CHG-030 |
| SCR-004 | OVL-001 → SCR-005 | 25/12 sau 11:11: ô "Mở bù" · nút "Mở bù quà cuối tuần · còn n" | Chỉ người đủ chuỗi; mỗi ngày cuối tuần đã lỡ 1 lượt |
| SCR-005 | OVL-001 | "Mở bù tiếp · còn n" | Ngày cuối tuần sớm nhất còn lại |
```

---

## 4. SITEMAP.md

- Cây `## 5. Sitemap`, dưới nhánh `SCR-004 Lịch [Home]` – chèn sau dòng `│   │   ├── DLG-003 Ngày Giáng sinh (25/12)`:
  ```
  │   │   ├── DLG-012 Chuỗi chăm chỉ  [S – CHG-030, đề xuất]
  │   │   (25/12 sau 11:11: ô "Mở bù" → OVL-001 → SCR-005 thẻ quà mở bù – CHG-030)
  ```
- `### 5.2 Route`: **không có route mới** (mở bù là overlay trên `/`, deep link `/?day=05` mở lại quà đã mở bù như quà thường).
- `### 5.3 Cập nhật sau Discovery` – thêm: `- CHG-030 (đề xuất): SCR-004 thêm thẻ / chip Chuỗi chăm chỉ, DLG-012 và ô "Mở bù" ngày 25/12; GL-05 thêm câu nhắc chuyên cần. Không cấp SCR / POP / OVL / GL mới.`

---

## 5. RESPONSIVE_SPECIFICATION.md

### 5.1 Chèn sau bảng `## 2. Người tham gia` (sau mục 2.1 nếu CHG-029 đã ghép; trước `## 3. Quản trị`)

```markdown
### 2.2 Bổ sung CHG-030 (đề xuất, chưa duyệt)

| Phần | xs 360 | sm 390 | md 768 | lg 1280 | xl 1440 |
|---|---|---|---|---|---|
| **Chuỗi chăm chỉ** | Chip cuối dòng "Event đổi quà" (30 / 44); xs: bỏ chấm mini, chỉ "n/9 ›" | Chip + 9 chấm mini | Chip (cột trái chưa tách) | Thẻ ở cột trái, dưới CTA; chấm 28 | Như lg |
| **Banner 25/12** | Trên lưới, chữ 14/20, không nút | Như xs | Trên lưới, rộng bằng lưới | Trên lưới (cột phải); không nút – CTA ở cột trái | Như lg |
| **CTA mở bù** | Dưới lưới, full width | Như xs | Dưới lưới, 320 giữa | Cột trái, 300 | Như lg |
| **Ô mở bù** | Nhãn 10 px cao 18; huy hiệu 18 | Như xs | Như lg (ô 104) | Nhãn 13 cao 23; huy hiệu 30 | Như lg |
| **DLG-012** | Bottom sheet, tối đa 92%; chấm 24, ô "T7·CN" chỉ còn khoảng trống | Như xs | Dialog 480 | Dialog 480 | Dialog 480 |
| **GL-05 khoảng trống trước câu nhắc** | 140 px | 140 px | 200 px | 200 px | 200 px |
| **GL-05 tĩnh** | 2 dòng xếp chồng, câu nhắc bản ngắn; dải cao tới ~140 px | Như xs | 2 dòng | 2 dòng | 2 dòng |
```

---

## 6. Câu hỏi PO – đã trả lời và còn mở

### 6.1 PO đã trả lời (chat 11/12/2026 – 2 lượt)

| # | Câu hỏi | PO chốt | Ảnh hưởng thiết kế |
|---|---|---|---|
| Q-30.1 | "Bốc thăm mỗi ngày từ 14/12 đến 24/12" có tính T7 19, CN 20? | **Không** | Chuỗi = 9 ngày làm việc 14–18, 21–24; 19, 20 không bắt buộc và được mở bù nếu lỡ (đúng như prototype) |
| Q-30.2 | Câu nhắc chạy trên chính dải, sau câu trúng quà? | **Đúng, nhưng cách ra một khoảng** | Cùng lượt chạy, băng câu nhắc đi sau băng trúng quà, khoảng trống 200 / 140 px (mục 1.1). Đã sửa prototype + ảnh GL-05 |
| Q-30.3 | Hiện tiến độ chuỗi hay giữ bí ẩn? | **Có hiện** | Giữ thẻ / chip Chuỗi chăm chỉ và DLG-012 |
| Q-30.4 | Đủ chuỗi có chắc chắn được mở bù? | **Chắc chắn** | Không có bước ngẫu nhiên / duyệt; chữ "cân nhắc" trong câu PO giữ nguyên cho vui, thẻ chuỗi và DLG-012 nói rõ "được mở bù" |
| Q-30.7 | Kho quà ngày 25/12 | **BTC bổ sung kho trước 25/12** | Mở bù dùng chung kho; hết kho → "Chúc may mắn" (BR-016) như hiện tại |
| Q-30.5 | Ngày nào được mở bù? | **Mọi T7, CN từ ngày bắt đầu lịch đến 20/12 mà chưa bốc lượt nào; mỗi ngày 1 lượt** | Như đề xuất |
| Q-30.6 | Hạn mở bù? | **25/12 từ 11:11 đến 23:59** | Như đề xuất |
| Q-30.9 | Ai thấy câu nhắc trên dải từ 14/12? | **Chỉ người còn giữ chuỗi** | Như đề xuất (tới 13/12 mọi người thấy; 24/12 người đủ chuỗi thấy câu "đã đủ chuỗi") |
| Q-30.13 | Sửa "mỗi ngày" → "mỗi ngày làm việc" trong câu nhắc? | **Có, sửa** | Câu trên dải: "Chăm chỉ bốc thăm mỗi ngày làm việc từ 14/12 đến 24/12, hệ thống sẽ cân nhắc…" |
| Góp ý chữ (11/12, vòng 2) | Thẻ chuỗi và DLG-012 | **Thẻ chuỗi:** bỏ đuôi "Cuối tuần đã lỡ: …" và link "Xem cách mở bù". **DLG-012:** mô tả đổi thành "… Giữ đủ chuỗi để mở bù quà thứ Bảy, Chủ nhật đã lỡ vào ngày 25/12."; bỏ "Cuối tuần đã lỡ: …" trong khối Tiến độ (nền navy); bỏ 3 luật; bỏ câu "Giữ đủ chuỗi → đúng 11:11 ngày 25/12…" dưới các chip | Đã sửa prototype + ảnh. DLG-012 mở bằng nút › / bấm vào thẻ. Phần "Cuối tuần đã lỡ – chờ mở bù" (chip ngày, nền sáng) giữ lại vì không nằm trong khối nền xanh |

### 6.2 Còn mở – đang theo phương án đề xuất

| # | Câu hỏi | Phương án đề xuất (đang dùng) | Phương án khác |
|---|---|---|---|
| Q-30.8 | Người không đủ chuỗi ngày 25/12 có được báo gì? | **Không banner**; chạm ô cuối tuần đã lỡ → toast giải thích | Banner nhẹ "Lần này chưa đủ chuỗi – hẹn mùa sau!" |
| Q-30.10 | Emoji 🎁 trong câu | **Icon SVG hộp quà** (Design System không dùng emoji) | Giữ emoji |
| Q-30.11 | Giảm chuyển động dùng câu nhắc bản ngắn? | **Có** | Giữ câu gốc, dải cao tới 6 dòng |
| Q-30.12 | Thứ tự với CHG-029 (đang Proposed) | Hai CR độc lập; số FR / BR / AC của CHG-030 nối tiếp sau CHG-029 nếu cả hai được duyệt | — |

## 7. Rủi ro UX

| Rủi ro | Mức | Giảm thiểu |
|---|---|---|
| Bỏ 3 luật trong DLG-012 → có người không biết lượt thưởng / "Chúc may mắn" cũng tính, hay T7 19 – CN 20 không bắt buộc | Thấp | Hàng chấm có ô "T7·CN" xám giữa 18 và 21; toast "Chuỗi chăm chỉ n/9" hiện sau mọi lượt bốc (kể cả lượt thưởng); câu "Giữ chuỗi tốt lắm! Hẹn thứ hai 21/12 – thứ Bảy, Chủ nhật không bắt buộc" ngày 18/12 |
| Đổi quyết định đã chốt "bỏ lỡ là mất, không mở bù" (D-033, D-045, D-053, D-088) – người đã lỡ ngày thường (vd. 10/12) thấy bất công | TB | Chỉ mở bù cuối tuần, có điều kiện rõ ràng; DLG-012 và toast nói rõ "chỉ thứ Bảy, Chủ nhật" |
| Câu trên dải ghi "mỗi ngày" nhưng luật là "ngày làm việc" | – | Đã xử lý: PO chốt Q-30.13 sửa câu thành "mỗi ngày làm việc" |
| Chữ "cân nhắc" trong câu PO trong khi luật là chắc chắn (Q-30.4) | Thấp | Thẻ chuỗi nói thẳng "Đủ 9/9! … mở bù n quà"; "Chuỗi đứt … lần này không mở bù được" |
| Đứt chuỗi từ sớm → nản, bỏ mở quà những ngày còn lại | TB | Câu đứt chuỗi tích cực ("Quà mỗi ngày vẫn chờ bạn!"); ẩn câu nhắc để không xát muối |
| Kho cạn ngày 25/12 vì nhiều lượt mở bù dồn một lúc (≤ 20 người × tối đa 6 ngày) | Thấp | PO chốt Q-30.7: BTC bổ sung kho trước 25/12; hết kho → "Chúc may mắn" (BR-016), cảnh báo "Kho hết" ở Quản trị như hiện tại |
| Giờ 11:11 trùng giờ ghép quà vật lý – người dùng bận đổi quà, quên mở bù | Thấp | Cửa sổ tới 23:59; banner + ô thở vàng; câu 24/12 trên dải nhắc trước |
| Câu đố / thử thách trúng khi mở bù muộn chỉ còn vài giờ để trả lời (khóa sau 25/12 – BR-023) | Thấp | Dòng nhắc "Trả lời trước 23:59 hôm nay" trên thẻ |
| Mỗi lượt chạy dài hơn (thêm khoảng trống + câu nhắc ~190 ký tự: desktop ≈ 18 s, mobile ≈ 28 s) → người trúng đổi thưa hơn | Thấp | Chấp nhận (PO chốt Q-30.2); rê chuột / nút tạm dừng như cũ |
| Dữ liệu mở bù trông giống quà ngày thường trong báo cáo | Thấp | Cờ `isMakeup` (mục 8) → nhãn "Mở bù" ở SCR-005/006, SCR-011, SCR-018 |
| Giảm chuyển động: dải 2 dòng che bớt nội dung cuối trang | Thấp | Trang tăng đệm dưới theo chiều cao dải (như GL-05 hiện có) |

---

## 8. Ảnh hưởng API / DB / code (cho dev)

### 8.1 Database – **đề xuất không migration**

| Dữ liệu | Cách lưu |
|---|---|
| Chuỗi chăm chỉ | **Không lưu** – tính từ `daily_opens` (có ≥ 1 dòng cho mỗi ngày bắt buộc, `day` theo giờ VN, đã gồm dung sai EC-03) |
| Lượt mở bù | Một dòng `daily_opens` bình thường: `day` = **ngày cuối tuần** (vd. `2026-12-05`), `draw_no = 1`, `is_bonus = false`, `opened_at` = thời điểm mở ngày 25/12. Unique `(user_id, day, draw_no)` sẵn có chặn mở bù 2 lần. Nhận diện mở bù: `vnDate(opened_at) ≥ day + 2 ngày` (quà thường mở trong ngày hoặc trễ tối đa 10 giây) → trả cờ `isMakeup` ở DTO, không cần cột mới |
| Phương án thay thế | Thêm cột `daily_opens.is_makeup boolean not null default false` (migration `0005`) – rõ nghĩa hơn cho báo cáo; chọn nếu PO dự định dùng lại cơ chế mở bù cho mùa sau |

### 8.2 API

| Endpoint | Thay đổi |
|---|---|
| `GET /api/calendar` | Thêm `streak: { from: "2026-12-14", to: "2026-12-24", days: [{ date, required, state: "done" \| "today" \| "miss" \| "upcoming" }], done, required: 9, status: "upcoming" \| "active" \| "broken" \| "complete", brokenOn? }` và `makeup: { status: "none" \| "wait" \| "open" \| "closed", opensAt, closesAt, days: [{ date, opened }] }`. Tile thêm `makeup?: "wait" \| "ready" \| "done"` (giữ `state` cũ để không vỡ code hiện có) |
| **`POST /api/calendar/makeup`** (mới) | Body `{ day }`. Kiểm tra: `now` trong [25/12 11:11, 25/12 23:59:59]; tài khoản đủ chuỗi; `day` là T7 / CN, ≥ ngày bắt đầu, ≤ 20; ngày đó chưa có lượt nào. Gọi `openGift(…, dateKey = ngày cuối tuần, { makeup: true })` – cùng kho, BR-013 → BR-017, cấp mã BR-026. Đã có kết quả → trả lại (`alreadyOpened`). Lỗi: `MAKEUP_NOT_YET` "Mở bù từ 11:11 hôm nay – quay lại nhé!" · `MAKEUP_CLOSED` "Đã hết giờ mở bù (23:59 ngày 25/12)." · `MAKEUP_NOT_ELIGIBLE` "Chưa đủ chuỗi chăm chỉ 14 → 24/12." · `MAKEUP_NOT_WEEKEND` "Chỉ thứ Bảy, Chủ nhật mới được mở bù." Trả `OpenResponse` + `makeupLeft` |
| `POST /api/calendar/open` | Không đổi. Câu lỗi `MISSED` giữ nguyên (client chọn câu toast theo ngữ cảnh) |
| `GET /api/ticker` | Thêm `reminder: "streak" \| "complete" \| null` (theo trạng thái chuỗi của người xem, mục 1.1) |
| `GET /api/calendar/days/:day`, Giỏ quà, `GET /api/admin/winners` | `OpenDto` / `WinnerDto` thêm `isMakeup: boolean` |
| Cấu hình | `WEEKEND_MAKEUP_ENABLED` (mặc định `true`) – tắt câu nhắc, thẻ chuỗi và mở bù. Mốc ngày là hằng trong `shared/calendar.ts` (`STREAK_DAYS`, `MAKEUP_LAST_DAY = 20`, giờ mở = `matchingTime`); thử bằng `FAKE_NOW` |

### 8.3 Web

- `shared/calendar.ts`: hàm thuần `streakOf(opens, today)` và `makeupDays(opens, startDay, today, now)` (test Vitest); `shared/ticker.ts`: `tickerSentence` nhận `reminder`, thêm part `{ kind: "gift" }` (icon) và `{ kind: "date" }` / `{ kind: "em" }`.
- `components/ticker.tsx`: chuỗi `["winner","remind"]`, `onfinish` của lượt nhắc không gọi `refetch`; chế độ tĩnh 2 dòng.
- `components/calendar.tsx`: prop `makeup` của ô; `pages/CalendarPage.tsx`: StreakCard / StreakChip, MakeupBanner, CTA mở bù, toast theo ngữ cảnh, `openMakeup(day)` dùng lại `GiftModal` (thêm `makeup` + `onNext`).
- `components/gift.tsx`: MakeupBadge, dòng phụ, nút "Mở bù tiếp"; `illustrations.tsx`: GiftIcon.
- Giỏ quà / Quản trị: nhãn "Mở bù".

### 8.4 Tiêu chí nghiệm thu đề xuất (BA cấp số chính thức)

| AC | Given | When | Then |
|---|---|---|---|
| AC-054 | 17/12, A đã bốc 14, 15, 16 | A vào Lịch | Mỗi lượt của dải: băng trúng quà → khoảng trống → băng câu chuyên cần (icon hộp quà, không emoji); thẻ chuỗi 3/9, chấm 17 nét đứt |
| AC-055 | A không bốc ngày 16/12 | A vào Lịch 17/12 | Thẻ "Chuỗi đứt ngày 16/12…"; dải không còn câu chuyên cần |
| AC-056 | A bốc đủ 9 ngày làm việc, lỡ 05, 06, 13, 19/12 | A vào Lịch 25/12 lúc 10:30 | 4 ô viền vàng nhãn "11:11", banner báo trước; bấm ô → toast "Mở bù lúc 11:11…" |
| AC-057 | Như AC-056 | 11:32 A bấm ô 05/12 | OVL-001 → thẻ "Mở bù · Quà ngày 05/12"; ô 05 thành "đã mở bù"; nút "Mở bù tiếp · còn 3" |
| AC-058 | A đã mở bù 05/12 ở tab 1 | A bấm ô 05/12 ở tab 2 | Trả đúng quà cũ, không tạo lượt mới |
| AC-059 | Như AC-056 | A bấm ô 10/12 (thứ Năm) ngày 25/12 | Toast "Đã lỡ – chỉ thứ Bảy, Chủ nhật mới được mở bù." |
| AC-060 | B đứt chuỗi | B vào Lịch 25/12 sau 11:11 | Không banner, không ô "Mở bù"; `POST /api/calendar/makeup` trả `MAKEUP_NOT_ELIGIBLE` |
| AC-061 | A còn ô chưa mở bù | 26/12 A vào Lịch | Ô đó là "Đã lỡ"; API trả `MAKEUP_CLOSED` |
| AC-062 | `WEEKEND_MAKEUP_ENABLED=false` | Bất kỳ ngày nào | Không câu nhắc, không thẻ chuỗi, không mở bù |

---

## 9. Tài liệu khác cần đồng bộ khi CR được duyệt (ngoài phần design)

### 9.1 Danh sách

- `R1_REQUIREMENTS.md`: **BR-012** ("Ô đã qua mà chưa mở thành Đã lỡ – không có ngoại lệ, kể cả cuối tuần…") và **BR-042** ("không có mở bù") → thêm ngoại lệ CHG-030; FR-010 thêm trạng thái ô mở bù; thêm FR-046 (câu nhắc + chuỗi), FR-047 (mở bù), BR-059 → BR-064, AC-054 → AC-062; §9 Data (kết quả mở quà: cờ / cách nhận diện mở bù).
- `DECISION_LOG.md`: D-033, D-045, D-053, D-088 → "Superseded một phần (CHG-030: mở bù cuối tuần có điều kiện)"; quyết định mới (chat 11/12/2026): chuỗi chỉ tính 9 ngày làm việc (Q-30.1) · câu nhắc chạy sau câu trúng quà, cách một khoảng (Q-30.2) · hiện tiến độ chuỗi (Q-30.3) · đủ chuỗi chắc chắn được mở bù (Q-30.4) · BTC bổ sung kho trước 25/12 (Q-30.7); C-3x: chữ "cân nhắc" / "mỗi ngày" trong câu PO khác luật thật.
- `SYSTEM_CHANGE_SPEC.md`: §3.1x (mới), §5 API, §6 cấu hình `WEEKEND_MAKEUP_ENABLED`.
- `tech/BUILD_GUIDE.md` §4 + `.env.example`: biến mới.
- `CHANGELOG.md` sau khi Implemented.

### 9.2 Bản nháp Change Request (BA chép vào `docs/CHANGE_REQUESTS.md`)

```markdown
## CHG-030 – Chuỗi chăm chỉ 14 → 24/12 và mở bù quà cuối tuần ngày 25/12
- Trạng thái: **Proposed** (chưa có xác nhận của user) | Ngày đề xuất: 11/12/2026 | Người yêu cầu: user (PO) · thiết kế: Claude (UI/UX)
- Loại: BR / UI / API (đề xuất không đổi schema DB)
- Before: bỏ lỡ là mất, không mở bù (D-033, D-045, D-053, D-088; BR-012, BR-042). Dải tuần lộc chỉ có câu trúng quà.
- After: (1) GL-05 chạy câu nhắc chuyên cần cùng lượt, sau câu trúng quà, cách một khoảng 200 / 140 px (chữ PO, 🎁 → icon SVG); (2) chuỗi chăm chỉ = bốc ≥ 1 lượt mỗi ngày làm việc 14 → 24/12, hiện ở thẻ / chip trên Lịch + DLG-012; (3) đủ chuỗi → 25/12 11:11 → 23:59 mở bù mỗi T7 / CN đã lỡ (từ ngày bắt đầu lịch đến 20/12), 1 lượt / ngày, cùng kho quà, ngay trên ô lịch; thẻ quà có nhãn "Mở bù".
- Thiết kế: `docs/design/prototype/weekend-makeup/` · `docs/design/ui-reference/screens-weekend-makeup/` · `docs/design/_handoff/weekend-makeup.md`.
- Câu hỏi PO: đã trả lời Q-30.1 → 30.7, 30.9, 30.13 (chat 11/12/2026); còn theo đề xuất Q-30.8, 30.10, 30.11, 30.12 (handoff mục 6.2).
- Impact & rủi ro: handoff mục 7, 8. Hoàn tác: `WEEKEND_MAKEUP_ENABLED=false`; lượt đã mở bù giữ nguyên trong `daily_opens`.
```

---

## 10. MANIFEST (file trong gói bàn giao)

```
docs/design/_handoff/weekend-makeup.md
docs/design/prototype/weekend-makeup/index.html
docs/design/prototype/weekend-makeup/cal-1440.html
docs/design/prototype/weekend-makeup/cal-390.html
docs/design/prototype/weekend-makeup/makeup.css
docs/design/prototype/weekend-makeup/makeup.js
docs/design/prototype/weekend-makeup/fonts.css
docs/design/prototype/weekend-makeup/fonts/OFL.txt
docs/design/prototype/weekend-makeup/fonts/be-vietnam-pro-latin-400-normal.woff2
docs/design/prototype/weekend-makeup/fonts/be-vietnam-pro-latin-500-normal.woff2
docs/design/prototype/weekend-makeup/fonts/be-vietnam-pro-latin-600-normal.woff2
docs/design/prototype/weekend-makeup/fonts/be-vietnam-pro-latin-700-normal.woff2
docs/design/prototype/weekend-makeup/fonts/be-vietnam-pro-latin-ext-400-normal.woff2
docs/design/prototype/weekend-makeup/fonts/be-vietnam-pro-latin-ext-500-normal.woff2
docs/design/prototype/weekend-makeup/fonts/be-vietnam-pro-latin-ext-600-normal.woff2
docs/design/prototype/weekend-makeup/fonts/be-vietnam-pro-latin-ext-700-normal.woff2
docs/design/prototype/weekend-makeup/fonts/be-vietnam-pro-vietnamese-400-normal.woff2
docs/design/prototype/weekend-makeup/fonts/be-vietnam-pro-vietnamese-500-normal.woff2
docs/design/prototype/weekend-makeup/fonts/be-vietnam-pro-vietnamese-600-normal.woff2
docs/design/prototype/weekend-makeup/fonts/be-vietnam-pro-vietnamese-700-normal.woff2
docs/design/prototype/weekend-makeup/fonts/caveat-brush-latin-400-normal.woff2
docs/design/prototype/weekend-makeup/fonts/dancing-script-latin-700-normal.woff2
docs/design/prototype/weekend-makeup/fonts/dancing-script-latin-ext-700-normal.woff2
docs/design/prototype/weekend-makeup/fonts/dancing-script-vietnamese-700-normal.woff2
docs/design/ui-reference/screens-weekend-makeup/GL-05-1440.png
docs/design/ui-reference/screens-weekend-makeup/GL-05-1440-du-chuoi.png
docs/design/ui-reference/screens-weekend-makeup/GL-05-390.png
docs/design/ui-reference/screens-weekend-makeup/GL-05-390-giam-chuyen-dong.png
docs/design/ui-reference/screens-weekend-makeup/SCR-004-1440.png
docs/design/ui-reference/screens-weekend-makeup/SCR-004-1440-chuoi-dang-giu.png
docs/design/ui-reference/screens-weekend-makeup/SCR-004-1440-dut-chuoi.png
docs/design/ui-reference/screens-weekend-makeup/SCR-004-1440-cho-1111.png
docs/design/ui-reference/screens-weekend-makeup/SCR-004-1440-da-mo-bu-het.png
docs/design/ui-reference/screens-weekend-makeup/SCR-004-1440-khong-du-chuoi.png
docs/design/ui-reference/screens-weekend-makeup/SCR-004-1440-dang-tai.png
docs/design/ui-reference/screens-weekend-makeup/SCR-004-390.png
docs/design/ui-reference/screens-weekend-makeup/SCR-004-390-truoc-chuoi.png
docs/design/ui-reference/screens-weekend-makeup/SCR-004-390-chuoi-dang-giu.png
docs/design/ui-reference/screens-weekend-makeup/SCR-004-390-cho-1111.png
docs/design/ui-reference/screens-weekend-makeup/SCR-005-1440.png
docs/design/ui-reference/screens-weekend-makeup/SCR-005-1440-loi.png
docs/design/ui-reference/screens-weekend-makeup/SCR-005-390.png
docs/design/ui-reference/screens-weekend-makeup/DLG-012-1440.png
docs/design/ui-reference/screens-weekend-makeup/DLG-012-1440-du-chuoi.png
docs/design/ui-reference/screens-weekend-makeup/DLG-012-390.png
```

Ghi chú prototype: `cal-1440.html` / `cal-390.html` dựng lại từ `prototype/announcement/cal-*.html` (màn Lịch R1.1): font tự host, thêm tab / nút giỏ quà / thanh tab dưới 64 px; ô lịch, đếm ngược, thẻ chuỗi, banner, CTA và dải tuần lộc do `makeup.js` vẽ theo từng ngày (minh họa ô 12 → 24 lấy từ chính file gốc, nhúng ở `#tileData`).
