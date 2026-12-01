# Christmas World – R1 Design Brief (cho Claude Design)

| | |
|---|---|
| Phiên bản | 1.0 |
| Ngày | 30/11/2026 |
| Dựa trên | [`R1_REQUIREMENTS.md`](R1_REQUIREMENTS.md) v1.0 · [`DECISION_LOG.md`](DECISION_LOG.md) (D-001 → D-056) |
| Dùng cho | Claude Design (UI/UX) → handoff sang Claude Code |
| Hạn | Go-live R1 trễ nhất **06/12/2026** → các màn **Must** cần xong trước |

**Cách dùng:** đính kèm file này và `R1_REQUIREMENTS.md` vào Claude Design, rồi dán lần lượt các prompt ở mục 10.

- Mã FR-, BR-, UC-, AC-, NFR- tham chiếu `R1_REQUIREMENTS.md`; mã D- tham chiếu `DECISION_LOG.md`.
- Chỗ ghi **Gợi ý** là đề xuất cho designer, không phải requirement đã chốt – designer được đề xuất cách khác.

---

## 1. Sản phẩm trong một đoạn

Christmas World là web Giáng sinh nội bộ cho khoảng 20 đồng nghiệp (D-009, D-010), chạy trên một máy chủ trong mạng LAN (D-002), từ 01/12 đến 25/12/2026 (D-016). Mục tiêu chính: **vui vẻ giải trí** (D-012).

Release 1 là phần đầu tiên: mỗi người tạo tài khoản, rồi mỗi ngày mở một ô trên **Màn hình Lịch** để nhận một món quà online bất ngờ – câu đố, ảnh meme, voucher… (D-031, D-032). Cây giáng sinh, Gửi thư và ghép quà ngày 25/12 thuộc release sau.

## 2. Người dùng & bối cảnh

| Vai trò | Ai | Dùng khi nào, trên thiết bị gì |
|---|---|---|
| Người tham gia | Khoảng 20 đồng nghiệp | Mỗi ngày mở một lần, kể cả cuối tuần (D-045); chủ yếu trên điện thoại (NFR-001) |
| Admin | Vài người hỗ trợ ban tổ chức | Nhập quà online (D-041). Gợi ý: chủ yếu trên máy tính |
| Super Admin | Người tổ chức | Quản lý toàn bộ, đặt lại mật khẩu, trao quà tận tay (D-022) |

**Cảm xúc mong muốn:** tò mò mỗi ngày → hồi hộp khi mở hộp → bất ngờ, bật cười với món quà.

## 3. Phạm vi thiết kế R1

| ID | Màn hình | Ưu tiên | Requirement |
|---|---|---|---|
| S-01 | Đăng ký | M | FR-001, FR-002, UC-001 |
| S-02 | Đăng nhập | M | FR-003, FR-004, UC-002 |
| S-03 | Hoàn thiện hồ sơ lần đầu (Super Admin) | M | BR-008 |
| **S-04** | **Màn hình Lịch – màn quan trọng nhất** | M | FR-010, FR-011, FR-014, FR-016, BR-010 – BR-012, BR-028 |
| S-05 | Thẻ quà (mở quà) | M | FR-013, FR-015, FR-017, UC-004, UC-007 |
| S-06 | Xem lại quà đã mở | S | FR-012 |
| S-07 | Hồ sơ: sửa hồ sơ, đổi mật khẩu | S | FR-009, FR-005, UC-009 |
| A-01 | Kho quà online | M | FR-020 – FR-022, BR-016, BR-017 · cột đã phát / còn lại: FR-023 (S) |
| A-02 | Thêm / sửa quà | M | FR-020, FR-021, FR-026, UC-005, BR-022, BR-026 |
| A-03 | Ai trúng quà gì / quà cần trao tận tay | M | FR-024 |
| A-04 | Người dùng: đặt lại mật khẩu · cấp / thu quyền Admin | M · S | FR-006, UC-003 · FR-008, UC-006 |
| A-05 | Cài đặt: ngày bắt đầu lịch | M | FR-028 |
| A-06 | Câu trả lời | S | FR-027, UC-008, BR-024 |

M = Must (bắt buộc có ngày go-live) · S = Should (được ra muộn vài ngày) – D-056.

**Không thiết kế ở R1:** Cây giáng sinh, Gửi thư, Bầu trời sao, Ghép quà 25/12, Quả cầu ký ức, Time Capsule. **Gợi ý:** Design System và điều hướng nên đủ linh hoạt để thêm các khu vực này sau mà không phải làm lại.

**Luồng màn hình**

```mermaid
flowchart LR
  REG[S-01 Đăng ký] --> CAL[S-04 Lịch]
  LOGIN[S-02 Đăng nhập] --> CAL
  LOGIN -->|Super Admin lần đầu| FIRST[S-03 Hoàn thiện hồ sơ] --> CAL
  CAL -->|ô hôm nay| GIFT[S-05 Thẻ quà]
  CAL -->|ô đã mở| REVIEW[S-06 Xem lại quà]
  CAL --> PROFILE[S-07 Hồ sơ]
  CAL -->|có quyền admin| ADMIN[A-01 Kho quà]
  ADMIN --> FORM[A-02 Thêm / sửa quà]
  ADMIN --> WIN[A-03 Ai trúng gì]
  ADMIN --> USERS[A-04 Người dùng]
  ADMIN --> SET[A-05 Cài đặt]
  ADMIN --> ANS[A-06 Câu trả lời]
```

## 4. Chi tiết màn hình người tham gia

### S-04 Màn hình Lịch

- **Nội dung:**
  - Header: tên "Christmas World", ảnh và tên hiển thị của người dùng, menu (Hồ sơ · Quản trị – chỉ hiện khi có quyền · Đăng xuất).
  - Đủ **25 ô từ 01/12 đến 25/12** (D-052).
  - Ô hôm nay nổi bật nhất, kèm lời mời "Mở quà hôm nay".
- **6 trạng thái ô** (FR-010):

| Trạng thái | Khi nào | Hiển thị | Khi bấm |
|---|---|---|---|
| Không có quà | Các ngày trước ngày go-live | Xám, giống ngày đã qua (D-052) | Không phản hồi (BR-028) |
| Đã lỡ | Ngày đã qua mà chưa mở | Xám | Báo "Đã lỡ" (UC-004 E2) |
| Đã mở | Đã mở đúng ngày đó | Khác hẳn ô xám. Gợi ý: hộp đã mở hoặc biểu tượng loại quà | Xem lại quà – S-06 (FR-012, S) |
| Mở được | Hôm nay, chưa mở | Điểm nhấn mạnh nhất màn hình | Mở quà → S-05 |
| Chưa đến | Ngày tương lai (đến 24/12) | Khóa, hiện ngày | Báo "Mở vào ngày dd/mm" (UC-004 E1) |
| Ngày Giáng sinh | 25/12 | Biểu tượng Giáng sinh + "Ghép quà lúc 11:11" (FR-016) | Không mở quà |

- **Quy tắc ảnh hưởng giao diện:**
  - Mỗi người mở 1 quà/ngày; kết quả cố định (BR-010).
  - Ngày đổi lúc 00:00 giờ Việt Nam (BR-011).
  - Không mở bù – kể cả cuối tuần hay ngày máy chủ lỗi (BR-012).
- **Kịch bản mẫu cho prototype** (thể hiện đủ 6 trạng thái trên một màn):

| Ngày | Trạng thái |
|---|---|
| 01 – 02/12 | Không có quà (ngày go-live là 03/12) |
| 03, 04, 06, 07/12 | Đã mở |
| 05/12 | Đã lỡ |
| 08/12 (hôm nay) | Mở được |
| 09 – 24/12 | Chưa đến |
| 25/12 | Ngày Giáng sinh |

- **Gợi ý bố cục:** trên điện thoại, lưới 5 × 5 vừa khít 25 ô. Trên máy tính có thể đặt các ô trong một không gian Giáng sinh (cây thông, ngôi nhà, đường phố…), miễn là ô hôm nay luôn tìm được ngay.

### S-05 Thẻ quà (mở quà)

- **Hiệu ứng:** mở hộp quà rồi lộ ra thẻ quà (UC-004 bước 4). Gợi ý: ngắn khoảng 1–2 giây, bấm để bỏ qua được; xem lại (S-06) thì hiện ngay, không chạy hiệu ứng.
- **11 loại quà** (D-020):

| Loại quà | Thẻ hiển thị | Ghi chú |
|---|---|---|
| Câu chuyện hài | Đoạn văn | |
| Ảnh meme | Ảnh | |
| Đường link | Tiêu đề + nút mở link | Mở tab mới |
| Bài hát | Tên bài + nút mở link | Mở tab mới |
| Câu đố | Câu đố + **ô trả lời** | FR-015 |
| Thử thách | Nội dung thử thách + **ô trả lời** | FR-015 |
| Câu hỏi thật lòng | Câu hỏi + **ô trả lời** | Gợi ý ghi chú: "Chỉ ban tổ chức xem được câu trả lời" (BR-023, BR-024) |
| Voucher / thẻ điện thoại – hiện mã | Tên quà + **mã** + nút "Sao chép" | BR-022, BR-026. Khi chưa có S-06: nhắc "Hãy lưu lại mã này" |
| Voucher / thẻ điện thoại – trao tận tay | Tên quà + "Liên hệ ban tổ chức để nhận quà" | BR-027 |
| Thẻ "làm theo ý mình" | Thẻ đặc biệt: một người trong nhóm phải làm theo ý bạn | Hiếm: mỗi người tối đa 1 thẻ (BR-015) → nên trông "xịn" hơn |
| Chúc may mắn lần sau | Lời chúc vui vẻ | Cũng là quà mặc định khi kho hết (BR-016) |

- **Ô trả lời:** không bắt buộc; lưu và sửa được đến hết 25/12; sau đó chỉ xem (BR-023, UC-007). Cần thể hiện các trạng thái: chưa trả lời / đã lưu / đã khóa.

### S-01 Đăng ký và S-03 Hoàn thiện hồ sơ

- **Thông tin nhập** (FR-001, FR-002, BR-005, BR-006):
  - Tên đăng nhập, mật khẩu, nhập lại mật khẩu, tên hiển thị.
  - Ảnh đại diện: chụp hoặc chọn từ máy; xem trước ảnh đã tự cắt vuông.
  - Sở thích: **17 tag** dạng chip (Phụ lục A của `R1_REQUIREMENTS.md`), chọn 1–5, có bộ đếm "3/5". Khi đã chọn đủ 5, các tag còn lại bị mờ.
  - Ô "Mô tả thêm về sở thích" – không bắt buộc.
- **Lỗi cần thể hiện** (UC-001):
  - E1: tên đăng nhập đã tồn tại.
  - E2: mật khẩu dưới 6 ký tự, hoặc nhập lại không khớp.
  - E3: ảnh không phải JPG / PNG, hoặc lớn hơn 5 MB.
  - E4: thiếu ảnh, chưa chọn tag, hoặc chọn quá 5 tag.

  Lỗi hiện ngay tại ô, giữ nguyên dữ liệu đã nhập.
- **Gợi ý:** trên điện thoại chia 3 bước (Tài khoản → Ảnh → Sở thích) để form không quá dài.
- **S-03:** Super Admin đăng nhập lần đầu dùng lại bước Ảnh + Sở thích (BR-008).

### S-02 Đăng nhập

- Tên đăng nhập, mật khẩu, nút "Đăng nhập", link "Tạo tài khoản".
- "Quên mật khẩu?" → "Liên hệ ban tổ chức để đặt lại mật khẩu" (UC-002 A1).
- Sai thông tin → báo chung "Sai tên đăng nhập hoặc mật khẩu" (UC-002 E1).
- Đăng nhập được ghi nhớ trên thiết bị (FR-004). Gợi ý: không cần ô "Ghi nhớ đăng nhập".

### S-06 Xem lại quà · S

Dùng lại thẻ quà của S-05, không chạy hiệu ứng mở hộp (FR-012).

### S-07 Hồ sơ · S

- Sửa tên hiển thị, ảnh, tag sở thích, mô tả thêm – vẫn theo BR-005, BR-006 (FR-009).
- Đổi mật khẩu: mật khẩu hiện tại, mật khẩu mới, nhập lại (FR-005).

## 5. Chi tiết màn hình quản trị

**Quyền xem theo vai trò** – cần thể hiện rõ trong thiết kế:

| Màn hình | Admin thường | Super Admin |
|---|---|---|
| A-01 Kho quà | ✔ | ✔ |
| A-02 Thêm / sửa quà | ✔ – mã bị che sau khi lưu, VD `****1234` (BR-022) | ✔ – thấy đủ mã |
| A-03 Ai trúng quà gì | ✘ | ✔ |
| A-04 Người dùng | ✘ | ✔ |
| A-05 Cài đặt | ✘ | ✔ |
| A-06 Câu trả lời | ✔ – không kèm tên | ✔ – kèm tên người trả lời (BR-024) |

- **A-01 Kho quà:**
  - Danh sách quà với các cột: loại, tiêu đề, trọng số và % ước tính (BR-017), trạng thái (Đang hiện / Đã ẩn / Hết), hành động (Sửa, Ẩn / Hiện – FR-022).
  - Cột đã phát / còn lại thuộc FR-023 (Should).
  - Banner cảnh báo khi kho không còn quà hợp lệ (BR-016).
- **A-02 Thêm / sửa quà:**
  - Các trường đổi theo loại quà: tiêu đề, nội dung / link / ảnh; số lượng (giới hạn hoặc không giới hạn); trọng số (mặc định 1, hiện % ước tính).
  - Với voucher / thẻ điện thoại, chọn một trong hai cách trao:
    - "Hiện mã trên web": dán danh sách mã, mỗi dòng 1 mã; số lượng tự bằng số mã chưa cấp (BR-026).
    - "Trao tận tay".
  - Lỗi cần thể hiện: UC-005 E1 – E3.
- **A-03 Ai trúng quà gì:** danh sách theo ngày (người, quà); bộ lọc "Quà trao tận tay cần trao" (FR-024).
- **A-04 Người dùng:** danh sách (tên hiển thị, tên đăng nhập, vai trò). Hành động:
  - Đặt lại mật khẩu – nhập mật khẩu tạm (UC-003).
  - Cấp / thu quyền Admin (UC-006, Should).
- **A-05 Cài đặt:** chọn ngày bắt đầu lịch (FR-028).
- **A-06 Câu trả lời:** câu trả lời theo từng quà; Super Admin thấy tên, admin thường không thấy (BR-024).
- **Gợi ý:** khu quản trị tối ưu cho máy tính nhưng vẫn dùng được trên điện thoại (NFR-001).

## 6. Định hướng hình ảnh

- **Từ khóa:** vui vẻ – giải trí (D-012) · thân mật giữa đồng nghiệp (D-010) · bất ngờ mỗi ngày · Giáng sinh ấm áp.
- **Tham khảo cảm giác** – mong muốn ban đầu của dự án là "design đẹp như các website tham khảo":
  - DecoMyTree: không gian Giáng sinh, tuyết, cây thông.
  - Advent With Friends: nhịp mở một ô mỗi ngày.
  - DearGift: cảm giác mở một món quà kỹ thuật số.

  Chỉ học cảm giác, **không sao chép** bố cục hay hình ảnh của website nào.
- **3 hướng để Claude Design đề xuất** (bạn chọn 1 hoặc kết hợp):
  - **Magical Christmas:** xanh đêm, ánh vàng, tuyết rơi, hiệu ứng phát sáng.
  - **Cozy Vintage:** kem, đỏ rượu, xanh thông, texture giấy, minh họa vẽ tay.
  - **Modern Fantasy:** minh họa 3D, màu sinh động, cảm giác như một trò chơi.
- **Gợi ý tránh:** giao diện kiểu dashboard / template mặc định; dùng emoji thay hình minh họa; nhồi nhiều card và nút trên một màn.

## 7. Design System cần có

| Nhóm | Nội dung |
|---|---|
| Tokens | Màu, typography, spacing, bo góc, đổ bóng / phát sáng, motion |
| Typography | Font **hỗ trợ đầy đủ tiếng Việt có dấu** – kiểm tra cả font trang trí cho tiêu đề |
| Components | Button (primary / secondary / ghost / disabled / loading) · Input + trạng thái lỗi · Tag chip (chưa chọn / đã chọn / bị mờ khi đủ 5) · Avatar + tải ảnh · **Ô lịch (6 trạng thái)** · **Thẻ quà (11 loại)** · Overlay mở quà · Ô trả lời (3 trạng thái) · Thông báo / toast · Bảng quản trị · Badge trạng thái quà · Form theo loại quà |
| Motion | Mở hộp quà; gợi ý: tuyết rơi nhẹ, hiệu ứng khi bấm; giảm chuyển động khi máy bật chế độ "giảm chuyển động" |
| Breakpoints | 390 px (điện thoại) · 768 px (tablet) · 1440 px (máy tính) |

## 8. Ràng buộc

| Mã | Ràng buộc | Nguồn |
|---|---|---|
| DB-01 | Giao diện tiếng Việt | NFR-006 |
| DB-02 | Mobile-first, responsive ở 390 / 768 / 1440 px | NFR-001 |
| DB-03 | Web chạy trên máy chủ nội bộ: font, icon, hình minh họa đóng gói cùng web, không phụ thuộc CDN bên ngoài | Gợi ý (D-002) |
| DB-04 | Quà dạng link / bài hát mở ra ngoài web nên cần máy người dùng có Internet; các phần khác không cần | Giả định – cần xác nhận khi triển khai |
| DB-05 | Hiệu ứng nhẹ, mượt trên điện thoại tầm trung | Gợi ý |
| DB-06 | Tương phản chữ ≥ 4.5 : 1; vùng bấm ≥ 44 px; trạng thái ô lịch không chỉ phân biệt bằng màu | Gợi ý |
| DB-07 | Chữ tiếng Việt dài không bị cắt (VD tag "Làm đẹp – chăm sóc cá nhân") | Gợi ý |

## 9. Nội dung mẫu

### 9.1 Microcopy

| Chỗ dùng | Chữ hiển thị | Nguồn |
|---|---|---|
| Ô hôm nay | Mở quà hôm nay | Gợi ý |
| Ô chưa đến | Mở vào ngày 12/12 | UC-004 E1 |
| Ô đã lỡ | Đã lỡ | UC-004 E2 |
| Ô 25/12 | Ghép quà lúc 11:11 | FR-016 |
| Quà trao tận tay | Liên hệ ban tổ chức để nhận quà | BR-027 |
| Quà hiện mã | Mã của bạn · Sao chép · Hãy lưu lại mã này | Gợi ý |
| Câu hỏi thật lòng | Chỉ ban tổ chức xem được câu trả lời | Gợi ý (BR-024) |
| Chúc may mắn | Chúc may mắn lần sau! | D-020 |
| Đăng nhập sai | Sai tên đăng nhập hoặc mật khẩu | UC-002 E1 |
| Quên mật khẩu | Liên hệ ban tổ chức để đặt lại mật khẩu | UC-002 A1 |
| Chọn tag | Chọn 1–5 sở thích · 3/5 | BR-005 |
| Admin – kho hết | Kho quà đã hết – mọi người đang nhận "Chúc may mắn lần sau" | Gợi ý (BR-016) |

### 9.2 Dữ liệu mẫu cho prototype

- **Người dùng** (tên giả): Minh Anh, Quốc Bảo, Thu Hà, Đức Huy, Lan Chi, Tuấn Kiệt.
- **Quà mẫu:**

| Loại | Ví dụ |
|---|---|
| Câu chuyện hài | Một mẩu chuyện cười ngắn chủ đề Giáng sinh |
| Ảnh meme | Mèo đội mũ ông già Noel |
| Đường link | Bộ hình nền Giáng sinh cho điện thoại |
| Bài hát | Jingle Bells |
| Câu đố | Cái gì càng chia sẻ thì càng nhiều? |
| Thử thách | Khen một đồng nghiệp ngồi gần bạn trong hôm nay |
| Câu hỏi thật lòng | Khoảnh khắc vui nhất của bạn trong năm 2026 là gì? |
| Voucher – hiện mã | Voucher trà sữa 50.000đ · mã `NOEL-7F3K-29QX` |
| Thẻ điện thoại – trao tận tay | Thẻ điện thoại 50.000đ |
| Thẻ "làm theo ý mình" | Một người trong nhóm phải làm theo ý bạn một lần |
| Chúc may mắn lần sau | Chúc may mắn lần sau! Ngày mai biết đâu là quà xịn |

- **Lịch:** dùng kịch bản mẫu ở S-04.

## 10. Quy trình làm việc với Claude Design

| Bước | Việc | Kết quả |
|---|---|---|
| 1 | Đề xuất 3 creative direction cho màn Lịch | Bạn chọn 1 hướng |
| 2 | Design System + các màn Must | Bản thiết kế để go-live |
| 3 | Các màn Should + tự kiểm tra theo mục 11 | Bản thiết kế đầy đủ R1 |
| 4 | Handoff sang Claude Code | Gói bàn giao cho developer |

**Prompt bước 1** – đính kèm `R1_DESIGN_BRIEF.md` và `R1_REQUIREMENTS.md`:

```text
Bạn là Senior Product Designer. Mình đính kèm R1_DESIGN_BRIEF.md và R1_REQUIREMENTS.md của dự án Christmas World.

Đọc kỹ cả hai file. Chưa thiết kế toàn bộ sản phẩm.
Bước này chỉ làm: đề xuất 3 creative direction khác nhau cho màn Lịch (S-04) trên điện thoại 390px,
dùng "Kịch bản mẫu" trong brief để thể hiện đủ 6 trạng thái ô lịch.

Mỗi hướng gồm:
1. Tên và mô tả cảm xúc trong 2–3 câu.
2. Bảng màu (kèm mã màu) và typography (font hỗ trợ đầy đủ tiếng Việt có dấu).
3. Một mockup màn Lịch và một mockup thẻ quà đang mở (S-05, loại "Câu đố" có ô trả lời).
4. Điểm mạnh và rủi ro của hướng đó.

Gợi ý 3 hướng: Magical Christmas, Cozy Vintage, Modern Fantasy – có thể đề xuất hướng khác nếu tốt hơn.
Không sao chép website nào. Không dùng emoji thay hình minh họa.
```

**Prompt bước 2:**

```text
Mình chọn hướng: [tên hướng + điều chỉnh nếu có].

1. Tạo Design System theo mục 7 của brief.
2. Thiết kế các màn Must theo thứ tự: S-04 Lịch → S-05 Thẻ quà (đủ 11 loại) → S-01 Đăng ký → S-02 Đăng nhập
   → S-03 Hoàn thiện hồ sơ → A-01 Kho quà → A-02 Thêm/sửa quà → A-03 Ai trúng gì → A-04 Người dùng (đặt lại mật khẩu) → A-05 Cài đặt.
3. Mỗi màn làm bản 390px trước, sau đó bản 1440px; thể hiện đủ trạng thái và lỗi ghi trong brief.
4. Dùng microcopy và dữ liệu mẫu ở mục 9.
Giữ đúng các quy tắc được tham chiếu (FR/BR/UC). Nếu quy tắc nào khó thể hiện, hỏi lại thay vì tự đổi.
```

**Prompt bước 3:**

```text
Tiếp tục với các màn Should: S-06 Xem lại quà, S-07 Hồ sơ (sửa hồ sơ, đổi mật khẩu),
A-04 phần cấp/thu quyền Admin, A-06 Câu trả lời.
Sau đó tự kiểm tra toàn bộ thiết kế theo mục 8 (ràng buộc) và mục 11 (checklist) của brief:
liệt kê chỗ chưa đạt và sửa.
```

**Prompt bước 4:**

```text
Chuẩn bị handoff sang Claude Code: design tokens, danh sách component kèm các trạng thái,
các màn hình theo ID (S-xx, A-xx) và mô tả hiệu ứng.
Ghi rõ ID requirement (FR/BR/UC) gắn với từng màn để developer đối chiếu với R1_REQUIREMENTS.md.
```

## 11. Checklist nghiệm thu thiết kế (đề xuất – bạn có thể chỉnh)

| ID | Tiêu chí |
|---|---|
| UI-AC-01 | Có đủ các màn Must (mục 3) ở 390 px và 1440 px |
| UI-AC-02 | Màn Lịch thể hiện đủ 6 trạng thái theo kịch bản mẫu; phân biệt được không chỉ bằng màu |
| UI-AC-03 | Ô hôm nay là điểm nhấn mạnh nhất, nhìn là thấy ngay |
| UI-AC-04 | Thẻ quà có đủ 11 loại; quà hiện mã có nút sao chép; ô trả lời có đủ 3 trạng thái |
| UI-AC-05 | Form đăng ký thể hiện đủ lỗi E1 – E4 và bộ đếm tag 1–5 |
| UI-AC-06 | Thể hiện rõ khác biệt Admin thường / Super Admin: mã bị che, không có A-03 / A-04 / A-05, câu trả lời không kèm tên |
| UI-AC-07 | Tiếng Việt có dấu hiển thị đúng ở mọi font; chữ dài không bị cắt |
| UI-AC-08 | Đạt các ràng buộc DB-05, DB-06 |
| UI-AC-09 | Hiệu ứng mở quà ngắn, bỏ qua được |
| UI-AC-10 | Không dùng emoji thay hình minh họa; không giống template dashboard |

## 12. Quyết định design còn mở

Bạn chọn trong lúc làm với Claude Design – không ảnh hưởng requirement:

- Hướng hình ảnh (sau bước 1)
- Nền sáng hay nền tối
- Bố cục ô lịch: lưới 5 × 5 hay đặt trong không gian Giáng sinh
- Có nhân vật / mascot hay không
- Logo hoặc màu thương hiệu riêng (nếu có thì đính kèm cho Claude Design)
