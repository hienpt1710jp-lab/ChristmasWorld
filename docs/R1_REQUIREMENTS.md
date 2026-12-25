# Christmas World – Release 1 Requirements (Fast-track)

| | |
|---|---|
| Phiên bản | **1.3 – Finalized**, cập nhật theo bản dựng, các quyết định thiết kế và CHG-001 → CHG-019 (CHG-023, v1.2) · thêm Phase 2 CHG-021 / CHG-022 / CHG-024 (v1.3, đã duyệt và Implemented 09/12/2026 trên branch `wish_plaza`) · thêm CHG-025 dải thông báo, CHG-027 Giỏ quà, CHG-028 popup thông báo (v1.4, đã duyệt, code xong – chờ PO xác nhận) |
| Ngày | 09/12/2026 (v1.2: 07/12/2026 · v1.0: 30/11/2026) |
| Phạm vi | Tài khoản · Màn hình Lịch · Admin quản lý quà online |
| Go-live | Sớm nhất có thể, **trễ nhất 06/12/2026** (D-026) |
| Trạng thái | Finalized · đã code xong 01/12/2026 – xem Phụ lục C |
| Decision Log | [`DECISION_LOG.md`](DECISION_LOG.md) (D-001 → D-100; D-089 → D-093 ở nhánh `wish_plaza`) · Change Request: [`CHANGE_REQUESTS.md`](CHANGE_REQUESTS.md) · Đặc tả sau thay đổi: [`SYSTEM_CHANGE_SPEC.md`](SYSTEM_CHANGE_SPEC.md) |

**Cách đọc:** cột *Nguồn* là mã quyết định trong Decision Log (D-054 = mục BA đề xuất đã được bạn duyệt). *Ưu tiên*: **M** = Must (bắt buộc có ngày go-live) · **S** = Should (được ra muộn vài ngày sau go-live nếu thiếu thời gian) · ❌ = Won't Have.

> Bản rút gọn theo hướng Fast-track (D-025): đủ để design và code R1, không phải PRD đầy đủ của cả dự án.

**Thay đổi so với v0.2**

- Lịch hiện đủ ô 01 → 25/12; ô trước ngày go-live màu xám như ngày đã qua, không click được (D-052, thay D-044).
- Máy chủ lỗi cả ngày: chấp nhận mất quà ngày đó, không mở lại (D-053).
- Toàn bộ 38 mục BA đề xuất được duyệt (D-054); danh sách 17 tag được chốt (D-055 – Phụ lục A).
- Thêm Priority Matrix Must / Should (D-056 – mục 13) và User Journey (mục 7).

**Thay đổi so với v1.0 (07/12/2026)** – ghi nhận các quyết định thiết kế 30/11 (tồn đọng V-02) và những điều chỉnh khi dựng bản chạy

- FR-012 Xem lại quà nâng từ Should lên **Must** (D-066).
- FR-022: quà chưa ai trúng được xóa (có xác nhận); FR-028 / BR-028: quy tắc đổi ngày bắt đầu (D-062, D-065, D-072).
- Thêm FR-029 "Đã trao" · FR-030 đếm ngược 11:11 · FR-031 popup thể lệ · FR-032 nhạc nền (mục 4.4; D-061, D-064, D-067, D-068).
- Thêm BR-009 (định dạng trường – tên đăng nhập **2 – 30 ký tự**, D-070) và BR-029 (ảnh quà, D-071); UC-005 E1 liệt kê trường bắt buộc theo loại quà (D-069).
- Thêm AC-017 → AC-019, trạng thái "Đã trao" ở mục 8, Phụ lục C (trạng thái triển khai).

**Thay đổi so với v1.1 (CHG-023, 07/12/2026)** – đồng bộ với CHG-001 → CHG-019 trên nhánh `develop` (đang chờ user xác nhận hồi tố; xem `CHANGE_REQUESTS.md`)

- **Tài khoản:** đăng nhập = đăng ký, tên đăng nhập = tên hiển thị, hồ sơ tùy chọn, bỏ Đăng ký 3 bước và Onboarding (FR-001, FR-002, FR-003, FR-009, BR-003, BR-005, BR-008 bỏ, BR-009, UC-001, UC-002, UC-009; D-076). Tạm đóng tạo tài khoản mới – FR-033, D-077. Tắt / bật tài khoản (xóa mềm) thay cho "Won't Have: khóa / xóa tài khoản" – FR-007, BR-030, UC-010, D-078.
- **Quà online:** 12 loại (thêm "Quà tặng"), câu đố có đáp án, bài hát phát mp3 trên web (FR-013, FR-015, FR-020, BR-029, BR-031, BR-032, UC-005, UC-007; D-079).
- **Popup / nhạc:** POP-001 hiện trước đăng nhập; nhạc tự phát (FR-031, FR-032).
- Thêm AC-020 → AC-023, trạng thái "Tài khoản" ở mục 8, EC-13; Phụ lục C cập nhật (38 test).

**Thay đổi so với v1.2 (CHG-021 / CHG-022, 09/12/2026)** – Phase 2, đã duyệt, đã triển khai trên branch `wish_plaza`, user xác nhận 09/12/2026 (Implemented)

- Quảng trường Giáng sinh + lượt thưởng chia sẻ (mục 4.4, 5.3, UC-011); số lượt mở quà mỗi ngày cấu hình bằng `DAILY_DRAW_LIMIT` (mục 5.4); BR-010, BR-018 sửa.
- Số hiệu mới sau khi gộp với CHG-023: FR-034 → FR-040 · BR-033 → BR-043 · UC-011 · AC-024 → AC-031 · D-081 → D-088 · C-28 → C-30 (trước đó bản Design dùng FR-029…, BR-029…, AC-017…, UC-010, D-060…, C-24… – trùng với phần đã push).

**Thay đổi so với CHG-021 (CHG-024, 09/12/2026)** – đã duyệt, đã triển khai trên branch `wish_plaza`, user xác nhận 09/12/2026 (Implemented)

- Người chúc chọn **"Ẩn danh" (mặc định) hoặc nhập tên hiển thị** cho từng lời chúc (D-093, sửa một phần D-083). Sửa FR-035, FR-037, FR-038, BR-033, **BR-034 (viết lại)**, UC-011, AC-026; thêm AC-032, AC-033; mục 9 (dữ liệu `posts.signature`). Tài khoản người viết vẫn không bao giờ lộ.
**Thay đổi so với v1.3 (CHG-025 / CHG-027 / CHG-028, 09/12/2026)** – đã duyệt; code xong 10/12/2026 trên branch `winner_ticker` (đã gộp vào `develop`), chờ PO xác nhận

- Dải thông báo trúng quà ở chân màn Lịch: FR-041, BR-044 → BR-047, AC-034 → AC-037; BR-020 có ngoại lệ (D-094, D-095).
- Giỏ quà – danh sách mọi quà đã nhận: FR-042, BR-048 → BR-050, AC-038 → AC-041 (D-097, D-098, C-33).
- Popup thông báo trên màn Lịch: FR-043, BR-051 → BR-053, AC-042 → AC-045 (D-099, D-100, C-34).

**Thay đổi CHG-031 (11/12/2026)** – đã duyệt, đã code, chờ PO xác nhận

- Chặn lời chúc "nhập cho có" trên Quảng trường: BR-033 bổ sung, thêm AC-046 (D-101, C-35).

---

## 1. Mục tiêu Release 1

| ID | Mục tiêu | Nguồn |
|---|---|---|
| G-01 | Mọi người tham gia tự tạo tài khoản (có ảnh và sở thích) và đăng nhập được trong mạng LAN | D-027, D-029, D-050 |
| G-02 | Mỗi người mở một món quà online random trên Màn hình Lịch mỗi ngày, từ ngày go-live đến 24/12 | D-031, D-032, D-046, D-052 |
| G-03 | Admin nhập và quản lý kho quà online trước và trong sự kiện | D-021, D-041, D-047, D-048 |
| G-04 | Tiêu chí R1 thành công: 100% người tham gia đăng nhập được trong ngày go-live; không ai mở quá 1 quà/ngày; không phát vượt số lượng quà giới hạn | D-054 |

## 2. Phạm vi

**In scope (R1)**

- Đăng nhập = đăng ký (tên đăng nhập là tên hiển thị; ảnh, sở thích tùy chọn), đăng xuất, sửa hồ sơ, đổi mật khẩu
- Màn hình Lịch 01 → 25/12: mở quà, trả lời câu đố / thử thách / câu hỏi thật lòng, xem lại quà đã mở
- Quản lý quà online: loại, nội dung, số lượng, tỷ lệ trúng, cách trao, danh sách mã; xem câu trả lời
- Super Admin: đặt lại mật khẩu, cấp / thu quyền Admin, tắt / bật tài khoản, đặt ngày bắt đầu lịch, xem ai trúng quà gì và đánh dấu "Đã trao"
- Popup thể lệ đổi quà, nhạc nền, đồng hồ đếm ngược tới 11:11 ngày 25/12 (mục 4.4)

**Release sau** (BA tiếp tục phân tích song song)

Gửi thư / chat ẩn danh · Bầu trời sao · Cây giáng sinh (góp quà vật lý, mô tả quà, điều ước) · Ghép quà 11:11 ngày 25/12 · Quả cầu ký ức · Time Capsule · Xuất ảnh / chia sẻ.

**Won't Have**

| Mục | Nguồn |
|---|---|
| ❌ Xóa cứng tài khoản (chỉ có tắt / bật – xóa mềm, FR-007) | D-051, D-078 |
| ❌ Mở bù ngày đã lỡ (kể cả các ngày trước go-live) | D-033, D-052 |
| ❌ Mở lại ngày máy chủ bị lỗi | D-053 |
| ❌ Đánh dấu / xử lý riêng ngày nghỉ | D-045 |
| ❌ Màn hình quản lý danh sách tag | D-054 (BR-007) |

**Lộ trình** – ngày cụ thể của R2, R3 sẽ chốt khi làm BA cho R2

| Release | Nội dung | Hạn |
|---|---|---|
| R1 | Tài khoản + Lịch + Admin quà online | ≤ 06/12 (D-026) |
| R2 | Cây giáng sinh (góp quà vật lý + mô tả + tag + điều ước) + Gửi thư | Đủ sớm để mọi người kịp mua và góp quà |
| R3 | Ghép quà 11:11 ngày 25/12 + kết quả + luồng trao quà | Trước 25/12 |

## 3. Actors & vai trò

| Actor | Mô tả | Nguồn |
|---|---|---|
| **Participant** (Người tham gia) | Đồng nghiệp, tự tạo tài khoản trong LAN khi đăng nhập lần đầu (nếu BTC đang mở – D-077) | D-010, D-027, D-029, D-076 |
| **Admin** | Người tham gia được cấp thêm quyền admin. Nhập / quản lý quà online cho Lịch; chỉ thấy thông tin ẩn danh | D-022, D-041 |
| **Super Admin** | Bạn. Toàn quyền; vẫn tham gia nhận quà và chấp nhận biết kết quả của chính mình | D-022, D-023, D-040 |
| **System** | Mở ô ngày theo giờ, random quà | — |

- **ROLE-01** Admin và Super Admin là tài khoản người tham gia có thêm vai trò, không phải tài khoản riêng. (D-054)
- **ROLE-02** Tài khoản Super Admin được tạo sẵn khi cài đặt hệ thống. (D-054)

## 4. Functional Requirements

### 4.1 Tài khoản & hồ sơ

| ID | Requirement | Actor | Ưu tiên | Nguồn |
|---|---|---|---|---|
| FR-001 | **Đăng nhập = đăng ký:** một màn "Vào chơi" (tên + mật khẩu). Tên đã có → kiểm tra mật khẩu. Tên chưa có và BTC đang mở tạo tài khoản (FR-033) → tự tạo tài khoản rồi đăng nhập. Tên đăng nhập **chính là** tên hiển thị, không đổi được. Ảnh đại diện và sở thích **không bắt buộc**; không còn Đăng ký 3 bước và Onboarding (v1.0: bắt buộc nhập tên hiển thị, ảnh, sở thích) | Participant | M | D-027, D-028, D-029, D-076 |
| FR-002 | Sở thích (tùy chọn) = chọn tối đa 5 tag từ danh sách chung (Phụ lục A) + ô "mô tả thêm về sở thích" | Participant | M | D-043, D-050, D-055, D-054, D-076 |
| FR-003 | Đăng nhập / đăng xuất. Tài khoản đã bị tắt (FR-007) không đăng nhập được | Participant | M | D-028, D-078 |
| FR-004 | Ghi nhớ đăng nhập trên thiết bị, không phải đăng nhập lại mỗi ngày | Participant | M | D-054 |
| FR-005 | Tự đổi mật khẩu khi đã đăng nhập | Participant | S | D-054 |
| FR-006 | Đặt lại mật khẩu cho người quên mật khẩu – chỉ Super Admin | Super Admin | M | D-030, D-054 |
| FR-007 | **Tắt / bật tài khoản (xóa mềm)** – không xóa cứng: giữ nguyên lịch sử mở quà, mã đã gán, câu trả lời; tài khoản bị tắt không đăng nhập được, mọi phiên bị xóa, tên đăng nhập vẫn bị giữ; bật lại dùng được ngay; ghi audit. Không tắt được Super Admin hoặc chính mình. (v1.0: ❌ Won't Have – D-051) | Super Admin | S | D-078 (thay D-051) |
| FR-008 | Cấp / thu quyền Admin cho một tài khoản (không áp dụng cho tài khoản đã tắt) | Super Admin | S | D-054, D-078 |
| FR-009 | Sửa hồ sơ (ảnh, sở thích) trong "Cài đặt tài khoản". Tên hiển thị = tên đăng nhập; **từ CHG-029 đổi được** ở khối "Tên của bạn" (FR-044) – lần sau đăng nhập bằng tên mới | Participant | S | D-054, D-076, D-102 |

### 4.2 Màn hình Lịch

| ID | Requirement | Actor | Ưu tiên | Nguồn |
|---|---|---|---|---|
| FR-010 | Lịch hiển thị đủ các ô từ 01/12 đến 25/12. Trạng thái ô: Không có quà (trước go-live) / Chưa đến / Mở được / Đã mở / Đã lỡ / Ngày Giáng sinh (25/12) | Participant | M | D-032, D-033, D-046, D-052 |
| FR-011 | Mở quà ngày hôm nay (từ ngày go-live đến 24/12): hệ thống random 1 quà online và lưu cố định | Participant | M | D-032, D-046 |
| FR-012 | Xem lại quà đã mở ở các ngày trước (không hiệu ứng; mã voucher hiện lại đầy đủ; sửa được câu trả lời đến hết 25/12) | Participant | **M** | D-054, D-066 |
| FR-013 | Hiển thị quà theo loại (12 loại): văn bản, link, ảnh, **quà tặng (ảnh + nội dung)**, bài hát (**phát mp3 ngay trên web** hoặc mở link ngoài), voucher / thẻ điện thoại, thẻ "làm theo ý mình", "chúc may mắn lần sau" | Participant | M | D-020, D-031, D-079 |
| FR-014 | Ô đã qua mà chưa mở → "Đã lỡ", không mở được; áp dụng mọi ngày kể cả cuối tuần | System | M | D-033, D-045 |
| FR-015 | Quà loại câu đố / thử thách / câu hỏi thật lòng có ô để người trúng nhập câu trả lời. **Câu đố có đáp án** (admin nhập, tùy chọn): người chơi chỉ thấy đáp án sau khi đã trả lời hoặc khi hết hạn trả lời | Participant | M | D-049, D-079 |
| FR-016 | Ô 25/12 hiển thị đặc biệt (biểu tượng Giáng sinh + "Ghép quà lúc 11:11"), không mở quà; R3 sẽ gắn kết quả ghép quà vào ô này | Participant | M | D-046, D-054 |
| FR-017 | Người trúng quà "hiện mã" xem được mã voucher / thẻ của mình | Participant | M | D-048, D-054 |

### 4.3 Quản lý quà online

| ID | Requirement | Actor | Ưu tiên | Nguồn |
|---|---|---|---|---|
| FR-020 | Thêm / sửa quà online: loại, tiêu đề, nội dung, link hoặc ảnh (meme, quà tặng), đáp án (câu đố), file nhạc tải lên (bài hát), số lượng (giới hạn hoặc không giới hạn) | Admin, Super Admin | M | D-021, D-041, D-079 |
| FR-021 | Đặt tỷ lệ trúng (trọng số) cho từng quà | Admin, Super Admin | M | D-047, D-054 |
| FR-022 | Ẩn / hiện quà; quà đã có người trúng thì chỉ ẩn, không xóa; quà chưa ai trúng được xóa (có hộp xác nhận, không hoàn tác được) | Admin, Super Admin | M | D-054, D-062 |
| FR-023 | Xem số đã phát / còn lại của từng quà | Admin, Super Admin | S | D-054 |
| FR-024 | Xem ai trúng quà gì; lọc được các quà "trao tận tay" cần trao | Super Admin | M | D-022, D-054 |
| FR-025 | ~~Đánh dấu ngày nghỉ~~ | — | ❌ | D-045 |
| FR-026 | Với voucher / thẻ điện thoại: chọn cách trao "Hiện mã trên web" (nhập danh sách mã) hoặc "Trao tận tay" | Admin, Super Admin | M | D-048, D-054 |
| FR-027 | Xem câu trả lời của người trúng câu đố / thử thách / câu hỏi thật lòng | Admin, Super Admin | S | D-049, D-054 |
| FR-028 | Thiết lập ngày bắt đầu lịch (= ngày go-live), chọn trong 01 → 24/12; quy tắc đổi ngày ở BR-028 | Super Admin | M | D-052, D-054, D-065 |

### 4.4 Bổ sung từ thiết kế và yêu cầu sau bàn giao (D-061, D-064, D-067, D-068, D-077)

| ID | Requirement | Actor | Ưu tiên | Nguồn |
|---|---|---|---|---|
| FR-029 | Đánh dấu "Đã trao" cho quà "trao tận tay" ở trang "Ai trúng quà gì"; lọc "Chưa trao"; có "Hoàn tác" ngay sau khi đánh dấu | Super Admin | S | D-061 |
| FR-030 | Màn hình Lịch có đồng hồ đếm ngược tới 11:11 ngày 25/12 theo giờ máy chủ UTC+7 (chỉ hiển thị; về 0 hiện "Đến giờ ghép quà!" cho tới khi R3 có kết quả) | Participant | S | D-064 |
| FR-031 | Popup "Thông báo mùa đổi quà" hiện **ngay khi mở web, trước cả đăng nhập**, 1 lần / trình duyệt theo phiên bản nội dung (người đã đăng nhập còn được lưu ở server); xem lại từ menu tài khoản | Participant | S | D-067 (cách hiện: CHG-005) |
| FR-032 | Nhạc nền mặc định bật, tự phát khi mở web (bị trình duyệt chặn thì phát ở tương tác đầu tiên), nút bật / tắt ở mọi màn, nhớ lựa chọn trên thiết bị. File nhạc do BTC thả vào `data/music/`; chưa có file thì ẩn nút | Participant | S | D-068 |
| FR-033 | Tạm đóng / mở việc tạo tài khoản mới bằng biến môi trường `SIGNUP_OPEN` (`true` mặc định; `false` = tên chưa có bị từ chối `403 SIGNUP_CLOSED`, người đã có tài khoản vẫn đăng nhập). Đổi `.env` rồi khởi động lại API; `GET /api/auth/me` trả `signupOpen` để giao diện đổi nút và ghi chú | System | S | D-077 |

### 4.4 Quảng trường Giáng sinh (Phase 2 – CHG-021)

| ID | Requirement | Actor | Ưu tiên | Nguồn |
|---|---|---|---|---|
| FR-034 | Màn Quảng trường 2.5D: đi lại bằng click / chạm (tìm đường), phím W A S D / mũi tên trên máy tính, phím di chuyển tùy chọn trên điện thoại; địa điểm Cây thông chung và Hòm thư Giáng sinh; panel Địa điểm để đi nhanh | Participant | M | D-081 |
| FR-035 | Gửi bài chia sẻ (lời chúc, điều ước, tâm sự, nội dung bất kỳ) ở Hòm thư; bài hoá thành vật trang trí trên cây với hoạt ảnh bay lên cây; người chúc chọn "Ẩn danh" (mặc định) hoặc nhập tên hiển thị cho bài đó | Participant | M | D-081, D-085, D-093 |
| FR-036 | Gửi bài hợp lệ đầu tiên trong ngày được +1 lượt mở quà; trạng thái thưởng hiện ở chip header, trong form và thẻ thành công | Participant / System | M | D-082 |
| FR-037 | Chạm vật trang trí để đọc bài (tên người chúc hoặc nhãn "Ẩn danh", ngày giờ, xem bài trước / sau) | Participant | M | D-083, D-093 |
| FR-038 | Bộ sưu tập lời chúc: danh sách mới nhất / ngẫu nhiên, tìm theo nội dung **và tên người chúc** (không dấu vẫn khớp), lọc theo dạng vật trang trí, "Xem trên cây" | Participant | S | D-085, D-093 |
| FR-039 | Lịch cho mở thêm 1 quà bằng lượt thưởng trong ngày và hiển thị lượt thưởng còn lại | Participant | M | D-082 |
| FR-040 | Lịch và thẻ quà hiển thị số lượt còn lại trong ngày, cho "Mở tiếp" khi còn lượt; ngày có nhiều quà xem lại được từng quà. Khi `DAILY_DRAW_LIMIT = 1` và chưa có lượt thưởng, giao diện giữ như R1 | Participant | M | D-088 |
| FR-041 | Dải thông báo trúng quà ở chân màn Lịch (GL-05): xe tuần lộc kéo dải băng chạy ngang, câu theo tình huống của người xem, nút tạm dừng | Participant | S | D-094, D-095 |

### 4.5 Giỏ quà (CHG-027)

| ID | Requirement | Actor | Ưu tiên | Nguồn |
|---|---|---|---|---|
| FR-042 | Màn Giỏ quà (SCR-018, `/gifts`): danh sách mọi quà mình đã nhận, mới nhất trước; tab "Quà" / "Lời chúc may mắn"; lọc theo nhóm loại; mã voucher / thẻ hiện trên thẻ kèm "Sao chép"; bấm thẻ xem lại quà (SCR-006). Lối vào: nút giỏ quà trên header (huy hiệu số món quà) và mục "Giỏ quà" trong menu tài khoản | Participant | S | D-097, D-098 |

### 4.6 Popup thông báo (CHG-028)

| ID | Requirement | Actor | Ưu tiên | Nguồn |
|---|---|---|---|---|
| FR-043 | Popup thông báo (POP-002) trên màn Lịch để báo chức năng mới / tin vui / nhắc nhở: khung chung + biến thể, 1–3 trang, nút chính có thể chuyển trang; mỗi thông báo hiện 1 lần với mỗi người; bật / tắt bằng `ANNOUNCEMENT_POPUP_ENABLED` | Participant / System | S | D-099, D-100 |

### 4.7 Đổi tên & lời mời Premium (CHG-029)

| ID | Requirement | Actor | Ưu tiên | Nguồn |
|---|---|---|---|---|
| FR-044 | Người chơi đổi được tên ở SCR-007 (khối "Tên của bạn"); một tên cho cả đăng nhập và hiển thị – lần sau đăng nhập bằng tên mới | Participant | S | D-102 |
| FR-045 | Lời mời Premium (POP-003 trang 2, DLG-011): Đồng ý = tặng 1 thẻ ước "Làm theo ý mình" vào kho quà; Không đồng ý vẫn đổi tên | Participant | S | D-103 |
| FR-048 | Thẻ ước của thành viên: hiện tên hiện tại của người tặng ở thẻ quà và Giỏ quà, kèm câu "Danh tính thật sẽ được công bố vào ngày 25/12"; app không tự công bố | Participant / System | S | D-103 |
| FR-049 | Lượt thưởng chia sẻ ngày 14/12 ×2; chữ "+N" theo số lượt thật ở Lịch và Quảng trường; POP-003 báo chức năng mới 12 → 24/12 | Participant / System | S | D-104, D-105 |

### 4.8 Chuỗi chăm chỉ & mở bù cuối tuần (CHG-030)

| ID | Requirement | Actor | Ưu tiên | Nguồn |
|---|---|---|---|---|
| FR-046 | Câu nhắc chuyên cần trên dải GL-05 (sau câu trúng quà, cách 200 / 140 px) và tiến độ Chuỗi chăm chỉ 14 → 24/12 trên Lịch (thẻ desktop / chip mobile, DLG-012) | Participant / System | S | D-106, D-107 |
| FR-047 | Người đủ chuỗi mở bù quà các ngày thứ Bảy / Chủ nhật đã lỡ ngày 25/12 từ 11:11 đến 23:59, ngay trên ô lịch; thẻ quà có nhãn "Mở bù" | Participant | S | D-106, D-108 |

### 4.9 Đổi quà Giáng sinh (CHG-037)

| ID | Requirement | Actor | Ưu tiên | Nguồn |
|---|---|---|---|---|
| FR-050 | Nhận số quà bí mật: POP-004 "Số quà của bạn" (nhấn giữ để xem, "Đã ghi số") và nút xem lại trên Lịch tới hết 25/12 | Participant | M | D-111, D-113 |
| FR-051 | Trang Đổi quà `/admin/exchange` (SCR-019): phát số, bảng đối chiếu số · mã, quay 2 vòng (người nhận, số quà), tổng kết; Super Admin làm lại từ đầu | Admin / Super Admin | M | D-111, D-112 |
| FR-052 | Popup «Tìm admin thừa kế hệ thống» (POP-005): người bấm nhận đầu tiên là người thừa kế; Super Admin thấy ở trang Người dùng | Participant | S | D-114 |

## 5. Business Rules

### 5.1 Tài khoản

| ID | Rule | Nguồn |
|---|---|---|
| BR-001 | Tên đăng nhập là duy nhất, không phân biệt hoa / thường | D-054 |
| BR-002 | Mật khẩu tối thiểu 6 ký tự; lưu dạng hash – không ai xem được, kể cả admin | D-054 |
| BR-003 | Khi BTC đang mở tạo tài khoản (`SIGNUP_OPEN=true`, mặc định), ai trong mạng LAN nhập một tên chưa có cũng tự tạo được tài khoản `participant`; không có bước duyệt. Khi `SIGNUP_OPEN=false`, tên chưa có bị từ chối (`403 SIGNUP_CLOSED`) còn người đã có tài khoản vẫn đăng nhập bình thường. Không xóa cứng tài khoản; Super Admin tắt / bật (BR-030) | D-029, D-077, D-078 (thay D-051) |
| BR-004 | Quên mật khẩu: Super Admin đặt mật khẩu tạm và báo trực tiếp cho người dùng; người dùng tự đặt lại mật khẩu trong "Cài đặt tài khoản" | D-030, D-054, D-076 |
| BR-005 | Hồ sơ **tùy chọn**: ảnh đại diện và sở thích (chọn tối đa 5 tag) không bắt buộc. Không còn tên hiển thị riêng – tên đăng nhập là tên hiển thị và không đổi được (v1.0: bắt buộc tên hiển thị, ảnh, sở thích 1 – 5 tag) | D-076 (thay D-050), D-054 |
| BR-006 | Ảnh đại diện: JPG hoặc PNG, tối đa 5 MB; hệ thống tự cắt vuông và thu nhỏ | D-054 |
| BR-007 | Danh sách tag cố định (17 tag – Phụ lục A), luôn có tag "Khác"; dùng chung cho sở thích (R1), điều ước và mô tả quà (R2). Không có màn hình quản lý tag | D-043, D-054, D-055 |
| BR-008 | ~~Super Admin lần đầu đăng nhập phải hoàn thiện hồ sơ~~ – **bỏ**: hồ sơ tùy chọn với mọi tài khoản, không còn màn hoàn thiện hồ sơ (CHG-006) | D-054, D-076 |
| BR-009 | Định dạng trường: tên đăng nhập (= tên hiển thị) **2 – 30 ký tự**, bắt đầu bằng chữ hoặc số, cho phép chữ (có dấu), số, khoảng trắng, `.` `_` `-`; khoảng trắng thừa được gộp; mật khẩu 6 – 128 ký tự; mô tả sở thích ≤ 200; câu trả lời ≤ 500; đáp án câu đố ≤ 500 | D-069, D-070, D-076 |

### 5.2 Màn hình Lịch & quà online

| ID | Rule | Nguồn |
|---|---|---|
| BR-010 | Mỗi tài khoản mở tối đa **`DAILY_DRAW_LIMIT` quà / ngày (mặc định 1 – CHG-022, BR-041)**. Kết quả của từng lượt cố định: refresh, đổi trình duyệt hay đổi thiết bị vẫn thấy đúng quà đó. **Phase 2 (CHG-021):** cộng tối đa 1 lượt thưởng / ngày khi gửi bài chia sẻ hợp lệ đầu tiên trong ngày (BR-036) | D-032, D-082, D-088 |
| BR-011 | Ngày tính theo giờ Việt Nam (UTC+7): ô mở lúc 00:00 và hết hạn lúc 23:59:59 cùng ngày | D-054 |
| BR-012 | Chỉ mở được ô của hôm nay. Ô tương lai bị khóa. Ô đã qua mà chưa mở thành "Đã lỡ" – không có ngoại lệ, kể cả cuối tuần hay ngày máy chủ lỗi. **Ngoại lệ duy nhất (CHG-030):** người đủ chuỗi chăm chỉ mở bù được ô thứ Bảy / Chủ nhật đã lỡ ngày 25/12 (BR-061 → BR-063) | D-033, D-045, D-053, D-106 |
| BR-013 | Random chỉ chọn trong các quà đang hiện và còn số lượng | D-034 |
| BR-014 | Quà giới hạn: mỗi lần có người trúng thì trừ 1; về 0 thì tự rút khỏi random | D-034 |
| BR-015 | Thẻ "làm theo ý mình": mỗi tài khoản trúng tối đa 1 thẻ; ai đã có thẻ thì thẻ bị loại khỏi random của người đó | D-035 |
| BR-016 | Nếu không còn quà hợp lệ nào, hệ thống trả "Chúc may mắn lần sau" và báo cho admin | D-054 |
| BR-017 | Mỗi quà có trọng số (số nguyên ≥ 1, mặc định 1). Xác suất trúng = trọng số của quà / tổng trọng số các quà còn hợp lệ với người đó lúc mở. Trang admin hiện % ước tính | D-047, D-054 |
| BR-018 | Bấm mở cùng lúc từ 2 tab / 2 thiết bị vẫn chỉ tạo đúng 1 kết quả – áp dụng cho từng lượt, kể cả lượt thưởng (CHG-021) | D-054 |
| BR-019 | Người trúng giữ nội dung quà tại thời điểm trúng; admin sửa quà sau đó không làm đổi quà đã trúng | D-054 |
| BR-020 | Admin thường chỉ quản lý quà online; không xem được ai trúng gì, không xem quà vật lý và điều ước · **Ngoại lệ CHG-025:** dải thông báo trên Lịch công khai tên + tên quà của một người trúng ngẫu nhiên (BR-044 → BR-047) | D-022, D-041, D-095 |
| BR-021 | Admin vẫn mở quà như người tham gia, dù biết nội dung kho quà | D-023 |
| BR-022 | Mã voucher / thẻ chỉ người trúng và Super Admin xem đầy đủ; sau khi lưu, admin thường chỉ thấy mã đã che (VD: ****1234) | D-048, D-054 |
| BR-023 | Ô trả lời không bắt buộc; trả lời và sửa được đến hết 25/12; người tham gia khác không xem được câu trả lời | D-049, D-054 |
| BR-024 | Super Admin xem câu trả lời kèm tên người trả lời; admin thường xem câu trả lời không kèm tên | D-049, D-022, D-054 |
| BR-025 | Ô 25/12 không có quà random; quà random chỉ từ ngày go-live đến 24/12 | D-046 |
| BR-026 | Quà "hiện mã": admin nhập danh sách mã; số lượng = số mã chưa cấp; mỗi người trúng nhận 1 mã riêng, không trùng | D-048, D-054 |
| BR-027 | Quà "trao tận tay": người trúng thấy thông báo "Liên hệ ban tổ chức để nhận quà" | D-048, D-054 |
| BR-028 | Ngày bắt đầu lịch = ngày go-live, do Super Admin thiết lập. Các ô trước ngày này hiển thị xám giống ngày đã trôi qua, không click được, không có quà. Chọn trong 01 → 24/12, không chọn ngày đã qua; chỉ đổi được khi ngày đang đặt chưa tới, sau đó khóa. Chưa đặt: mọi ô "Chưa đến" kèm dòng "Lịch sắp bắt đầu" và chưa ai mở được quà | D-052, D-054, D-065, D-072 |
| BR-029 | Ảnh quà (meme, quà tặng): JPG / PNG / WebP / GIF, tối đa 5 MB; tự thu nhỏ cạnh dài ≤ 1600 px; giữ ảnh động | D-071, D-079 |
| BR-030 | Tắt tài khoản: chỉ Super Admin; không tắt được Super Admin hoặc chính mình; đăng nhập trả `403 ACCOUNT_DEACTIVATED`; mọi phiên của người đó bị xóa cùng lúc; lượt mở quà, mã đã gán, câu trả lời giữ nguyên; tên đăng nhập vẫn bị giữ; bật lại = dùng được ngay; mỗi lần tắt / bật ghi audit | D-078 |
| BR-031 | Đáp án câu đố: admin nhập (tùy chọn). Người chơi chỉ thấy đáp án sau khi đã trả lời hoặc khi hết hạn trả lời (trước đó API trả `solution: null`); đáp án lưu trong bản chụp nội dung lúc trúng (BR-019). Sau khi thấy đáp án hiện câu chúc mừng "Dù đúng hay sai, chúc mừng bạn đã nhận được một tràng pháo tay" | D-079 |
| BR-032 | Bài hát: admin dán URL hoặc tải file MP3 / OGG / M4A / WAV ≤ 20 MB (kiểm tra theo nội dung file, lưu `data/uploads/songs`). URL là file nhạc hoặc nằm trong `/uploads/songs/` → phát bằng trình phát trên web (nhạc nền tự tạm dừng); URL khác → nút "Nghe bài hát" mở tab mới | D-079 |

### 5.3 Quảng trường & lượt thưởng (Phase 2 – CHG-021)

| ID | Rule | Nguồn |
|---|---|---|
| BR-033 | Bài chia sẻ chỉ là văn bản, 5–300 ký tự (không tính khoảng trắng đầu / cuối); không sửa, không xóa sau khi gửi. Tên hiển thị (nếu có): bỏ khoảng trắng đầu / cuối và gộp khoảng trắng liền nhau, 1–30 ký tự Unicode, một dòng, không ký tự điều khiển; để trống = ẩn danh. **Chống nhập cho có (CHG-031):** tách nội dung thành từ (chữ / số, không dấu, chữ thường); từ bị tính là gõ bừa nếu nằm trong danh sách từ rác (`test`, `asdf`, `qwerty`, `abc`, `xyz`, `123`…; không có `tet`), có một ký tự lặp ≥ 4 lần liền, cả từ là dãy phím / chữ / số liền nhau ≥ 4 ký tự (xuôi hoặc ngược), hoặc có ≥ 4 phụ âm liền nhau. Từ gõ bừa ≥ một nửa số từ → không cho gửi, báo "🚨 Phát hiện nội dung có dấu hiệu nhập cho có. Yêu cầu thêm chút tâm huyết!". Không có từ nào (chỉ emoji / ký hiệu) vẫn được gửi. Không kiểm tra ngôn ngữ; không áp dụng cho tên người chúc | D-085, D-093, D-101 |
| BR-034 | **Tài khoản người viết không bao giờ lộ và không được lưu cùng bài:** không ai thấy tài khoản của người viết, kể cả Super Admin; tài khoản chỉ dùng để xác thực lượt thưởng, không hiển thị và không trả ra API / trang quản trị / nhật ký / file sao lưu. PO chốt 09/12/2026 – "ẩn danh tuyệt đối": hệ thống **không lưu tài khoản người viết** của bài, kể cả trong database và file backup – việc ai đã nhận lượt thưởng ghi ở bảng riêng, không gắn với bài và không lưu giờ (thực thi bằng CHG-026, Proposed, chưa code; bản chạy hiện tại vẫn ghi tài khoản ở bài nhận lượt thưởng – D-090, C-31). Bài **mặc định ẩn danh**; chỉ khi người viết tự chọn "Hiện tên" thì tên họ **tự nhập** (text tự do, không xác thực, không gắn với tài khoản) mới hiện cho bài đó. Mỗi lần mở form mặc định "Ẩn danh" (không nhớ lựa chọn lần trước); bài cũ giữ "Ẩn danh"; không sửa / xóa tên sau khi gửi | D-083 (sửa một phần), D-093 · CHG-026 |
| BR-035 | Không kiểm duyệt bài: không duyệt trước, không ẩn, không báo cáo | D-084 |
| BR-036 | Bài hợp lệ đầu tiên trong ngày (giờ VN) → +1 lượt mở quà; tối đa 1 lượt thưởng / ngày; bài sau vẫn lên cây nhưng không cộng lượt; lượt thưởng hết hạn 23:59:59 cùng ngày, không cộng dồn. **CHG-029:** mỗi tài khoản 1 lần / ngày; ngày thuộc `SHARE_BONUS_DOUBLE_DAYS` (mặc định 14/12) được +2 (BR-068) | D-082, D-104 |
| BR-037 | Lượt thưởng mở ở Lịch, dùng chung kho và quy tắc BR-013 → BR-017 (BR-015: vẫn tối đa 1 thẻ "làm theo ý mình" / người) | D-082 |
| BR-038 | Hình vật trang trí do hệ thống chọn ngẫu nhiên trong 5 dạng; cây hiện tối đa 154 bài mới nhất, mọi bài đọc được trong Bộ sưu tập | D-085 |
| BR-039 | Gửi bài được từ 01 → 24/12 (giờ VN); từ 25/12 Quảng trường chỉ xem | D-086 |
| BR-040 | Gửi trùng / 2 tab / mạng chập chờn: mỗi tài khoản chỉ được cộng tối đa 1 lượt thưởng mỗi ngày (idempotent) | D-082 |

### 5.4 Số lượt mở quà mỗi ngày (CHG-022)

| ID | Rule | Nguồn |
|---|---|---|
| BR-041 | Số lượt cơ bản / tài khoản / ngày = `DAILY_DRAW_LIMIT` trong `.env` (số nguyên 1–10, mặc định 1); lượt thưởng chia sẻ = `SHARE_BONUS_DRAWS_PER_DAY` (0–1, mặc định 1; 0 = tắt) cộng thêm. Tổng lượt hôm nay = lượt cơ bản + lượt thưởng đã nhận. Lượt cơ bản dùng trước, lượt thưởng sau | D-088 |
| BR-042 | Lượt không dùng hết trong ngày không cộng dồn sang ngày sau; **không có mở bù** ngày hôm trước (giữ D-053; dung sai 10 giây quanh 00:00). Ngoại lệ CHG-030: mở bù cuối tuần ngày 25/12 cho người đủ chuỗi (BR-061) | D-088, D-106 |
| BR-043 | Đổi giá trị cấu hình cần khởi động lại server; chỉ áp dụng từ lúc đổi, không bù cho các ngày trước; kết quả đã mở luôn được giữ | D-088 |

### 5.5 Dải thông báo trúng quà (CHG-025)

| ID | Rule | Nguồn |
|---|---|---|
| BR-044 | Người xem chưa bốc hôm nay, hoặc chỉ trúng "Chúc may mắn" / quà dự phòng → "A đã trúng XYZ. Còn bạn thì sao, lại chờ may mắn đến à?" (icon mặt cười đểu). Đã trúng quà thật → "Chúc mừng bạn đã bốc trúng XYZ nhé. Ngày mai lại bốc quà tiếp nè!" (nhiều quà: quà mới nhất; còn lượt: "Hôm nay còn N lượt – bốc tiếp nè!") | D-094 |
| BR-045 | A chọn ngẫu nhiên trong người trúng quà thật hôm nay; hôm nay chưa có ai → trong người trúng ở ngày gần nhất trước đó ("Hôm qua A…" / "Ngày dd/12, A…"); chưa có ai → "Quà hôm nay vẫn đang chờ người may mắn đầu tiên. Bạn thử vận may chưa?". Không chọn chính người xem, không chọn tài khoản đã tắt; đổi người sau mỗi lượt chạy | D-094 |
| BR-046 | Dải chỉ hiện tên hiển thị + tên quà; không bao giờ hiện mã voucher / thẻ, đáp án, ảnh hay nội dung quà; không có tùy chọn tự tắt tên | D-095 |
| BR-047 | Dải ẩn trước ngày bắt đầu lịch, từ 25/12, khi `WINNER_TICKER_ENABLED=false` và khi không tải được dữ liệu (không báo lỗi) | D-094 |

### 5.6 Giỏ quà (CHG-027)

| ID | Rule | Nguồn |
|---|---|---|
| BR-048 | Giỏ quà chỉ hiện quà của chính tài khoản đang đăng nhập; không có cách xem giỏ quà của người khác qua màn này (kể cả Admin / Super Admin – họ dùng SCR-011) | D-097 |
| BR-049 | Mã voucher / thẻ hiện ngay trên thẻ trong danh sách, kèm "Sao chép"; nội dung và mã là bản lưu lúc trúng (BR-019) | D-098 |
| BR-050 | "Chúc may mắn" và quà dự phòng khi hết kho (BR-016) nằm ở tab "Lời chúc may mắn", không tính vào số món quà và huy hiệu header. Thứ tự: ngày mới nhất trước, cùng ngày thì lượt sau trước. Chip trạng thái: quà trao tận tay "Chờ nhận tận tay" / "Đã trao" (FR-029); câu đố / thử thách / câu hỏi thật lòng "Đã trả lời" / "Chưa trả lời" | D-097 |

### 5.7 Popup thông báo (CHG-028)

| ID | Rule | Nguồn |
|---|---|---|
| BR-051 | Hiện khi: `ANNOUNCEMENT_POPUP_ENABLED=true`, đã đăng nhập, đang ở màn Lịch và lịch đã tải xong, có thông báo trong khoảng `from` → `to` (ngày VN theo máy chủ) mà tài khoản chưa xem trên trình duyệt này. Mỗi lượt vào tối đa 1 thông báo – cái có `from` mới nhất | D-099 |
| BR-052 | Không hiện khi đang có POP-001, hiệu ứng mở quà, thẻ quà, deep link `/?day=`, hộp thoại ngày 25/12; lượt vào web đã hiện POP-001 thì để lần sau | D-099 |
| BR-053 | Đóng bằng X / "Đóng" / Esc / nút chính ở trang cuối → ghi "đã xem", không hiện lại và không có chỗ xem lại; bấm ra ngoài không đóng; tải lại trang khi chưa đóng thì hiện lại | D-099 |

### 5.8 Đổi tên & Premium thẻ ước (CHG-029)

| ID | Rule | Nguồn |
|---|---|---|
| BR-054 | Định dạng tên như BR-009 (NFC, 2–30 ký tự, chữ / số / khoảng trắng / `. _ -`, bắt đầu bằng chữ hoặc số) | D-102 |
| BR-055 | Tên không trùng (không phân biệt hoa / thường) tên hiện tại của tài khoản khác. Tên vừa đổi đi không giữ chỗ – người khác dùng được ngay. Không giới hạn số lần đổi; mỗi lần ghi `audit_logs` | D-102 |
| BR-056 | Đổi tên = đổi tên đăng nhập: lần sau đăng nhập bằng tên mới; tên cũ không đăng nhập được; phiên và mật khẩu giữ nguyên | D-102 |
| BR-057 | Lời mời Premium không bắt buộc; mọi người đều đổi được tên dù chọn gì. Huy hiệu Premium chỉ hiện ở Cài đặt tài khoản của chính mình | D-103 |
| BR-058 | Lựa chọn Premium một chiều: chưa trả lời → Có / Không; Không → Có; Có là cuối cùng (`PREMIUM_LOCKED`) | D-103 |
| BR-065 | Chọn Có = thêm đúng 1 thẻ `wish` (số lượng 1, trọng số 1) gắn `giver_user_id` vào kho; mỗi tài khoản tối đa 1 thẻ (unique). Admin không sửa được loại / tiêu đề / nội dung thẻ, vẫn chỉnh trạng thái / số lượng / trọng số | D-103 |
| BR-066 | Tên trên thẻ = tên hiện tại của người tặng (đọc lúc hiển thị); API không bao giờ gửi id / tên cũ của người tặng cho người chơi; danh tính do BTC công bố ngày 25/12. Super Admin thấy người tặng ở Kho quà / Ai trúng quà gì | D-103 |
| BR-067 | Người tặng không trúng thẻ của chính mình; BR-015 áp cho cả thẻ của thành viên (mỗi người trúng tối đa 1 thẻ ước) | D-103 |
| BR-068 | Lượt thưởng chia sẻ: mỗi tài khoản 1 lần / ngày (bài đầu tiên của người đó trong ngày); ngày thuộc `SHARE_BONUS_DOUBLE_DAYS` (mặc định 14/12) được gấp đôi | D-104 |
| BR-069 | Tin 10/12 (`2026-12-10-gio-qua`) hết hạn 11/12; POP-003 (`2026-12-12-loi-chuc-doi-ten`, 12 → 24/12) chỉ báo chức năng mới, 2 trang | D-105 |

### 5.9 Chuỗi chăm chỉ & mở bù cuối tuần (CHG-030)

| ID | Rule | Nguồn |
|---|---|---|
| BR-059 | Chuỗi chăm chỉ = 9 ngày làm việc 14–18, 21–24/12 (T7 19, CN 20 không bắt buộc). Mỗi ngày ≥ 1 lượt bất kỳ (lượt cơ bản, lượt thưởng, kể cả "Chúc may mắn" / quà dự phòng), theo ngày VN của máy chủ (dung sai EC-03). Lượt mở bù không tính vào chuỗi. Trạng thái: chưa bắt đầu / đang giữ / đứt / đủ | D-106 |
| BR-060 | Câu nhắc trên GL-05: tới hết 13/12 mọi người thấy; 14 → 24/12 chỉ người còn giữ chuỗi; người đủ chuỗi thấy câu "đã đủ chuỗi"; từ 25/12 không còn câu nhắc. Giảm chuyển động: bản ngắn, 2 dòng | D-107 |
| BR-061 | Ngày được mở bù: mọi thứ Bảy / Chủ nhật từ ngày bắt đầu lịch đến 20/12 mà tài khoản không có lượt nào; mỗi ngày 1 lượt, kể cả khi `DAILY_DRAW_LIMIT` > 1. Ngày thường đã lỡ không được mở bù | D-106 |
| BR-062 | Thời gian mở bù: 25/12 từ 11:11:00 (`matchingTime`) đến 23:59:59 giờ máy chủ; trước đó ô chờ "11:11", sau đó ô chưa mở bù trở lại "Đã lỡ" | D-106 |
| BR-063 | Đủ chuỗi là chắc chắn được mở bù (không ngẫu nhiên / duyệt). Quà mở bù dùng chung kho và luật BR-013 → BR-017; lưu như lượt thường với ngày = ngày cuối tuần; mở 2 lần (2 tab) trả lại đúng quà cũ | D-106, D-108 |
| BR-064 | `WEEKEND_MAKEUP_ENABLED=false` tắt câu nhắc, thẻ chuỗi và mở bù | D-106 |

### 5.10 Đổi quà Giáng sinh (CHG-037)

| ID | Rule | Nguồn |
|---|---|---|
| BR-070 | Admin bấm "Phát số": mọi tài khoản đang hoạt động nhận ngẫu nhiên một số 01…N, không trùng, cố định. Tài khoản chưa có số được phát thêm N+1… chỉ khi chưa quay lượt nào | D-111 |
| BR-071 | Số lưu theo mã băm có khóa `EXCHANGE_SECRET` (≥ 32 ký tự; thiếu thì không phát được; không đổi sau khi phát). Không màn hình, API, nhật ký hay file sao lưu nào nối tài khoản với số đã phát; mỗi người chỉ xem số của mình, tới hết 25/12 | D-111 |
| BR-072 | Số chỉ hiện khi đang nhấn giữ (nút, thẻ, Space / Enter); khi úp, số không có trong trang. "Đã ghi số" đồng bộ mọi thiết bị | D-113 |
| BR-073 | POP-004 hiện khi đã phát số, tài khoản có số, chưa "Đã ghi số", ngày ≤ 25/12; nhường POP-001, thẻ quà / deep link, DLG-003, DLG-012; ưu tiên trên POP-002 / POP-003; không phụ thuộc `ANNOUNCEMENT_POPUP_ENABLED` | D-113 |
| BR-074 | Người tham gia vòng quay = mọi tài khoản có số (kể cả bị tắt sau khi phát). Mỗi lượt 2 bước; máy chủ chọn và lưu trước khi vòng quay chạy; lượt đang chờ giữ nguyên khi tải lại; cần ≥ 2 người | D-112 |
| BR-075 | Không ai nhận quà của chính mình: số chọn ngẫu nhiên trong các số còn lại trừ số của người nhận; khi còn 2 người, nếu số của người kia chưa ra thì trả đúng số đó. Vòng số hiện đủ các số còn lại | D-112 |
| BR-076 | "Làm lại từ đầu" chỉ Super Admin (xác nhận 2 lần): xóa kết quả quay, giữ số đã phát. Nhật ký quản trị ghi phát số, từng lượt quay, làm lại | D-112 |

### 5.11 Tìm admin thừa kế (CHG-038)

| ID | Rule | Nguồn |
|---|---|---|
| BR-077 | POP-005 chỉ hiện cho tài khoản thành viên, đúng 1 lần / tài khoản trên mọi thiết bị, và chỉ khi chưa có người nhận | D-114 |
| BR-078 | Người bấm "Tôi nhận thừa kế!" đầu tiên thắng (máy chủ quyết, chỉ 1 người); Admin / Super Admin không nhận được. Người thắng không tự được cấp quyền; 500.000đ trao ngoài hệ thống | D-114 |

## 6. Use Cases

### UC-001 Tạo tài khoản (qua màn đăng nhập) · M
- **Actor:** Participant · **Precondition:** truy cập web trong LAN, chưa đăng nhập, `SIGNUP_OPEN=true` · **Trigger:** nhập tên chưa có + mật khẩu ở màn "Vào chơi", bấm "Đăng nhập / Tạo tài khoản"
- **Main flow:**
  1. Nhập tên (= tên đăng nhập = tên hiển thị) và mật khẩu.
  2. Hệ thống kiểm tra theo BR-001, BR-002, BR-009.
  3. Tên chưa tồn tại → tạo tài khoản `participant`, tự đăng nhập (response `created: true`), chuyển đến Màn hình Lịch.
  4. Ảnh đại diện và sở thích có thể bổ sung sau trong "Cài đặt tài khoản" (UC-009; BR-005, BR-006).
- **Exception:**
  - E1: tên không đúng định dạng hoặc mật khẩu quá ngắn → báo lỗi tại ô.
  - E2: `SIGNUP_OPEN=false` và tên chưa có → `403 SIGNUP_CLOSED`, không tạo tài khoản (lần thử vẫn tính vào giới hạn đăng nhập sai).
  - E3: tên đã có → chuyển sang UC-002 (nhập sai mật khẩu bị báo "Tên này đã có người dùng hoặc sai mật khẩu…" nên có thể là gõ trùng tên người khác).
- **Ghi chú:** v1.0 là Đăng ký 3 bước (tài khoản → ảnh → sở thích) và Onboarding; đã bỏ ở CHG-006.

### UC-002 Đăng nhập · M
- **Actor:** Participant · **Trigger:** mở web khi chưa đăng nhập (popup thể lệ POP-001 hiện trước, FR-031)
- **Main flow:** nhập tên và mật khẩu → vào Màn hình Lịch.
- **Alternative:** A1: quên mật khẩu → hiện hướng dẫn "Liên hệ ban tổ chức để đặt lại mật khẩu".
- **Exception:**
  - E1: sai thông tin → báo chung "Tên này đã có người dùng hoặc sai mật khẩu…" (không nói rõ sai phần nào); sai quá nhiều lần → khóa thử lại 10 phút theo cặp IP + tên.
  - E2: tài khoản đã bị tắt → `403 ACCOUNT_DEACTIVATED` "Tài khoản này đã bị tắt. Vui lòng liên hệ ban tổ chức." (BR-030).

### UC-003 Đặt lại mật khẩu · M
- **Actor:** Super Admin · **Trigger:** người dùng báo quên mật khẩu
- **Main flow:** tìm tài khoản → nhập mật khẩu tạm → báo trực tiếp cho người dùng → người dùng đăng nhập bằng mật khẩu tạm, sau đó tự đổi (FR-005 – S).

### UC-004 Mở quà hằng ngày · M
- **Actor:** Participant · **Precondition:** đã đăng nhập; hôm nay nằm trong khoảng từ ngày bắt đầu lịch đến 24/12; chưa mở ô hôm nay · **Trigger:** bấm ô hôm nay
- **Main flow:**
  1. Hệ thống kiểm tra điều kiện (BR-010 – BR-012).
  2. Random theo BR-013 – BR-017.
  3. Lưu kết quả; trừ số lượng nếu là quà giới hạn; cấp 1 mã nếu là quà "hiện mã" (BR-026).
  4. Hiển thị quà kèm hiệu ứng mở hộp:
     - quà "hiện mã" → hiện mã (BR-022);
     - quà "trao tận tay" → hiện thông báo liên hệ ban tổ chức (BR-027);
     - câu đố / thử thách / câu hỏi thật lòng → hiện ô trả lời (UC-007).
- **Alternative:**
  - A1: hôm nay đã mở → hiện lại đúng quà đã trúng.
  - A2: bấm ô đã mở của ngày trước → xem lại quà (FR-012 – M, D-066).
- **Exception:**
  - E1: ô tương lai → khóa, hiện "Mở vào ngày dd/mm".
  - E2: ô đã lỡ → hiện "Đã lỡ".
  - E3: kho không còn quà hợp lệ → BR-016.
  - E4: hai thiết bị bấm cùng lúc → BR-018.
  - E5: ô 25/12 → hiển thị đặc biệt, không mở quà (FR-016).
  - E6: ô trước ngày go-live → không click được (BR-028).
- **Ghi chú:** FR-012 đã là Must (D-066) nên người trúng quà "hiện mã" xem lại được mã bất cứ lúc nào; ghi chú "nhắc lưu mã" của v1.0 không còn cần thiết.

### UC-005 Quản lý quà online · M
- **Actor:** Admin, Super Admin · **Trigger:** vào trang quản trị quà
- **Main flow:** thêm hoặc sửa quà: loại, tiêu đề, nội dung, link / ảnh, (câu đố) đáp án, (bài hát) URL hoặc file nhạc, số lượng, trọng số; với voucher / thẻ: chọn cách trao và (nếu "hiện mã") nhập danh sách mã → lưu → quà có trong random từ lần mở kế tiếp. Ô xem trước hiển thị đúng ngày hôm nay giờ VN (CHG-010).
- **Exception:**
  - E1: thiếu thông tin bắt buộc theo loại quà → báo lỗi. Tiêu đề bắt buộc với mọi loại · Chuyện hài / Câu đố / Thử thách / Thật lòng / Làm theo ý mình / Chúc may mắn / Quà tặng: nội dung bắt buộc (Quà tặng: ảnh tùy chọn) · Ảnh meme: ảnh bắt buộc · Link / Bài hát: URL bắt buộc (bài hát: hoặc file nhạc tải lên) · Voucher / Thẻ điện thoại: cách trao bắt buộc, nếu "hiện mã" thì ≥ 1 mã (D-069).
  - E4: danh sách mã có dòng trống hoặc mã trùng → bỏ dòng trống, bỏ mã trùng và báo "n mã hợp lệ · n mã trùng" (D-069).
  - E5: xóa quà → chỉ khi chưa ai trúng, có hộp xác nhận; quà đã có người trúng chỉ ẩn được (D-062).
  - E2: giảm số lượng xuống thấp hơn số đã phát → không cho lưu.
  - E3: quà "hiện mã" → số lượng luôn bằng số mã chưa cấp; muốn tăng số lượng thì phải nhập thêm mã.

### UC-006 Cấp / thu quyền Admin · S
- **Actor:** Super Admin · **Main flow:** chọn tài khoản → bật / tắt vai trò Admin.

### UC-007 Trả lời câu đố / thử thách / câu hỏi thật lòng · M
- **Actor:** Participant · **Precondition:** đã trúng quà thuộc một trong ba loại này · **Trigger:** mở quà hoặc xem lại quà
- **Main flow:** nhập câu trả lời → lưu. Với câu đố có đáp án: sau khi trả lời (hoặc khi hết hạn) hiện đáp án + câu chúc mừng (BR-031).
- **Alternative:** A1: không trả lời (không bắt buộc). A2: sửa câu trả lời trước hết 25/12.
- **Exception:** E1: sau 25/12 → chỉ xem, không sửa.

### UC-008 Xem câu trả lời · S
- **Actor:** Admin, Super Admin · **Main flow:** xem danh sách câu trả lời theo quà. Super Admin thấy tên người trả lời; admin thường không thấy (BR-024).

### UC-009 Sửa hồ sơ · S
- **Actor:** Participant · **Main flow:** mở "Cài đặt tài khoản" → sửa ảnh, tag sở thích (tối đa 5), mô tả thêm, hoặc đặt lại mật khẩu → lưu (BR-005, BR-006). Tên hiển thị = tên đăng nhập, không sửa được.

### UC-010 Tắt / bật tài khoản · S
- **Actor:** Super Admin · **Trigger:** vào "Người dùng" ở khu Quản trị
- **Main flow:** chọn tài khoản → "Tắt tài khoản" (có hộp xác nhận) hoặc "Bật lại" → hệ thống áp dụng BR-030, ghi audit `user.deactivate` / `user.activate`. Tài khoản bị tắt hiển thị nhãn "Đã tắt", tên gạch ngang, ẩn nút cấp quyền Admin.
- **Exception:** E1: chọn Super Admin hoặc chính mình → `400`; Admin thường gọi API → `403`.

### UC-011 Chia sẻ ở Quảng trường và nhận lượt thưởng · M (Phase 2 – CHG-021)
1. Người tham gia mở tab "Quảng trường" → đi tới Hòm thư (hoặc chọn Hòm thư trong panel Địa điểm / chip thưởng / Prompt của cây).
2. Viết nội dung 5–300 ký tự; chọn người chúc: "Ẩn danh" (mặc định) hoặc "Hiện tên" + nhập tên (≤ 30 ký tự, có dòng xem trước "Sẽ hiện: «Tên»") → "Treo lên cây".
3. Hệ thống lưu bài (kèm tên nếu có, không kèm tài khoản), chọn ngẫu nhiên hình vật trang trí, treo lên cây (hoạt ảnh).
4. Nếu là bài hợp lệ đầu tiên hôm nay → +1 lượt mở quà, thẻ thành công có nút "Mở quà ở Lịch Advent"; nếu đã nhận → báo "đã nhận lượt thưởng hôm nay".
- Ngoại lệ: nội dung trống / quá ngắn / quá dài → báo lỗi, không lưu; tên quá 30 ký tự hoặc có xuống dòng → báo lỗi dưới ô tên, không lưu; lỗi mạng → giữ nguyên nội dung, cho thử lại.

## 7. User Journey

**Người tham gia**

1. Nhận địa chỉ web trong LAN từ ban tổ chức, mở trên điện thoại hoặc máy tính.
2. Đọc popup thể lệ (FR-031), rồi nhập tên + mật khẩu ở màn "Vào chơi": lần đầu tự tạo tài khoản (UC-001), các lần sau là đăng nhập (UC-002). Ảnh và sở thích bổ sung sau nếu muốn (UC-009).
3. Vào Màn hình Lịch: thấy đủ ô 01 → 25/12; các ô trước ngày go-live và các ô đã qua màu xám (FR-010).
4. Mỗi ngày, kể cả cuối tuần, mở ô hôm nay để nhận 1 quà (UC-004): đọc nội dung, xem mã, hoặc trả lời câu hỏi (UC-007).
5. Quên mật khẩu → liên hệ ban tổ chức (UC-003).
6. Ngày 25/12: ô Giáng sinh hiện "Ghép quà lúc 11:11" (kết quả ghép quà thuộc R3).

**Super Admin**

1. Đăng nhập lần đầu bằng tài khoản tạo sẵn (không còn bước hoàn thiện hồ sơ – BR-008 đã bỏ).
2. Đặt ngày bắt đầu lịch = ngày go-live (FR-028).
3. Nhập kho quà online: loại, nội dung, số lượng, trọng số, cách trao, danh sách mã (UC-005).
4. Cấp quyền Admin cho người hỗ trợ (UC-006).
5. Trong sự kiện: xem ai trúng gì và trao quà tận tay (FR-024), đặt lại mật khẩu khi có người quên (UC-003), xem câu trả lời (UC-008).

**Admin**

1. Đăng nhập bằng tài khoản người tham gia đã được cấp quyền.
2. Nhập / sửa / ẩn quà online (UC-005); xem câu trả lời không kèm tên (UC-008).

## 8. State Transitions

| Đối tượng | Trạng thái và chuyển đổi |
|---|---|
| Ô ngày (theo từng người) | Các ngày trước go-live: `Không có quà` (cố định, màu xám, không click được) · Từ ngày go-live: `Chưa đến` → `Mở được` (00:00 của ngày đó) → `Đã mở` (người dùng mở); `Mở được` → `Đã lỡ` (qua 23:59:59 mà chưa mở, màu xám) · Ô 25/12: `Ngày Giáng sinh` (không mở quà) |
| Quà online | `Đang hiện` ↔ `Đã ẩn` (admin) · `Đang hiện` → `Hết` (số lượng về 0) · `Hết` → `Đang hiện` (admin tăng số lượng hoặc nhập thêm mã) |
| Mã quà ("hiện mã") | `Chưa cấp` → `Đã cấp` (gắn với người trúng, không đổi lại được) |
| Quà "trao tận tay" (Super Admin) | `Chưa trao` ↔ `Đã trao` (có "Hoàn tác" ngay sau khi đánh dấu) – D-061 |
| Tài khoản | `Đang hoạt động` ↔ `Đã tắt` (Super Admin – BR-030, D-078); tắt không xóa dữ liệu |
| Lịch (toàn hệ thống) | `Chưa đặt ngày bắt đầu` → `Đã đặt, chưa tới ngày` (đổi được) → `Đã bắt đầu` (khóa) → `Sau 25/12` (chỉ xem) – D-065 |
| Câu trả lời | `Chưa trả lời` → `Đã trả lời` (sửa được đến hết 25/12) → `Đã khóa` (sau 25/12) |

## 9. Data Requirements (business level)

| Dữ liệu | Thông tin cần lưu |
|---|---|
| Tài khoản | Tên đăng nhập (= tên hiển thị), mật khẩu (hash), ảnh (tùy chọn), tag sở thích (tối đa 5, tùy chọn), mô tả thêm (tùy chọn), vai trò (Participant / Admin / Super Admin), ngày tạo, thời điểm tắt tài khoản (rỗng = đang hoạt động) |
| Danh sách tag | 17 tag cố định (Phụ lục A), dùng chung cho R1 – R3 |
| Quà online | Loại (12 loại), tiêu đề, nội dung / link / ảnh / file nhạc, đáp án (câu đố), cách trao (với voucher / thẻ), số lượng (giới hạn / không), số đã phát, trọng số, trạng thái, người tạo |
| Mã quà | Mã, thuộc quà nào, trạng thái, người được cấp, thời điểm cấp |
| Kết quả mở quà | Tài khoản, ngày, quà trúng (bản lưu nội dung lúc trúng – BR-019), mã được cấp (nếu có), câu trả lời (nếu có), thời điểm mở, thời điểm trả lời, thời điểm và người đánh dấu "Đã trao" (FR-029). **Mỗi (tài khoản, ngày) có 1 kết quả; nhiều kết quả / ngày chỉ khi `DAILY_DRAW_LIMIT` > 1 hoặc có lượt thưởng (BR-010, BR-041 → BR-043; CHG-021 / CHG-022)** |
| Bài chia sẻ (Phase 2) | Mã ngẫu nhiên (UUID), nội dung (5–300 ký tự), hình + màu vật trang trí, thời điểm gửi, **tên hiển thị `signature` (≤ 30 ký tự; null = ẩn danh)**. **Không lưu người viết** (BR-034 – đích của CHG-026, Proposed; bản chạy hiện tại vẫn lưu tài khoản ở bài nhận lượt thưởng để chặn trùng, không hiển thị, không trả ra API / quản trị / sao lưu – D-090) |
| Lượt thưởng (Phase 2) | Tài khoản + ngày đã nhận lượt thưởng (đích CHG-026: bảng riêng, không gắn bài, không lưu giờ); kết quả mở quà có số thứ tự lượt trong ngày (`draw_no`) và cờ "lượt thưởng" (`is_bonus`) |
| Cấu hình | Ngày bắt đầu lịch (trong DB) · `SIGNUP_OPEN` đóng / mở tạo tài khoản (biến môi trường `.env`, cần khởi động lại API) |
| Nhật ký quản trị (DATA-01 · S) | Ai thêm / sửa / ẩn quà, ai đặt lại mật khẩu, ai cấp quyền, lúc nào (D-054) |

## 10. Non-functional Requirements

| ID | Requirement | Nguồn |
|---|---|---|
| NFR-001 | Truy cập bằng trình duyệt trên máy tính và điện thoại trong cùng LAN; giao diện responsive | D-002, D-054 |
| NFR-002 | Phục vụ ổn định dưới 20 người dùng đồng thời | D-009 |
| NFR-003 | Múi giờ hệ thống: Asia/Ho_Chi_Minh. Ngày tính bằng UTC+7 cố định theo **giờ thật của máy chủ** (D-073), không phụ thuộc múi giờ cài trên máy chủ; máy chủ phải bật đồng bộ giờ | D-054, D-073 |
| NFR-004 | Mật khẩu lưu dạng hash; không lưu hoặc hiển thị mật khẩu gốc | D-054 (cùng BR-002) |
| NFR-005 | Tự sao lưu dữ liệu mỗi ngày trong thời gian sự kiện | D-054 |
| NFR-006 | Giao diện tiếng Việt | D-054 |
| NFR-007 | Máy chủ chạy liên tục 24/7 từ go-live đến 25/12 | D-045, D-053, D-054 |

## 11. Exception Handling & Edge Cases

| # | Tình huống | Xử lý | Nguồn |
|---|---|---|---|
| EC-01 | Các ngày trước go-live | Ô xám, không click được, không có quà (BR-028) | D-052 |
| EC-02 | Cuối tuần / ngày nghỉ | Mở bình thường; bỏ lỡ là mất | D-045, D-033 |
| EC-03 | Bấm mở lúc 23:59:59 nhưng hệ thống lưu sau 00:00 | Tính theo thời điểm bấm | D-054 |
| EC-04 | Kho quà hết hoàn toàn | BR-016 | D-054 |
| EC-05 | Admin sửa / ẩn quà mà đã có người trúng | BR-019; ẩn thay vì xóa (FR-022) | D-054 |
| EC-06 | Một người tạo nhiều tài khoản | Chấp nhận rủi ro (D-051); Super Admin tắt tài khoản thừa (BR-030) | D-051, D-078 |
| EC-13 | Gõ nhầm tên khi đăng nhập lúc `SIGNUP_OPEN=true` | Hệ thống tạo tài khoản mới; BTC đóng tạo tài khoản khi đã đủ người (BR-003) và tắt tài khoản thừa | D-076, D-077 |
| EC-07 | Người dùng quên mật khẩu | UC-003 | D-030 |
| EC-08 | Mở cùng lúc trên 2 thiết bị | BR-018 | D-054 |
| EC-09 | Máy chủ lỗi / tắt cả một ngày | Mọi người mất quà ngày đó; không mở lại | D-053 |
| EC-10 | Quà "hiện mã" hết mã | Hết số lượng → tự rút khỏi random (BR-014, BR-026) | D-034, D-054 |
| EC-11 | Ảnh quá lớn hoặc sai định dạng khi đổi ảnh đại diện / tải ảnh quà | Báo lỗi, giữ các thông tin khác (BR-006) | D-054 |
| EC-12 | Không có tag phù hợp | Chọn "Khác" và viết mô tả thêm (BR-007) | D-054 |

## 12. Acceptance Criteria

| ID | Given | When | Then |
|---|---|---|---|
| AC-001 | Tên "an" đã tồn tại | Nhập "An" với mật khẩu sai | Báo "Tên này đã có người dùng hoặc sai mật khẩu…", không tạo tài khoản mới; nhập đúng mật khẩu thì đăng nhập vào tài khoản "an" (`created=false`) |
| AC-002 | `SIGNUP_OPEN=true`; tên "Minh Anh" chưa có | Nhập "Minh Anh" + mật khẩu hợp lệ, không có ảnh và sở thích | Tạo tài khoản + đăng nhập (`created=true`); ảnh, sở thích không bắt buộc. Chọn 6 tag ở Cài đặt tài khoản → bị từ chối, chỉ rõ phần cần sửa |
| AC-003 | Đã đăng nhập, hôm nay chưa mở | Bấm ô hôm nay | Nhận đúng 1 quà; ô chuyển "Đã mở" |
| AC-004 | Hôm nay đã mở | Refresh hoặc đăng nhập trên máy khác | Thấy lại đúng quà đã trúng, không random lại |
| AC-005 | Ô hôm qua (kể cả thứ Bảy / Chủ nhật) chưa mở | Bấm ô đó | Hiện "Đã lỡ", không random |
| AC-006 | Ngày bắt đầu lịch là 03/12 | Mở Màn hình Lịch | Hiện đủ ô 01 → 25/12; ô 01/12, 02/12 màu xám như ngày đã qua, bấm vào không có phản hồi, không nhận được quà |
| AC-007 | Hôm nay là 25/12 | Bấm ô 25/12 | Không mở quà; hiện nội dung đặc biệt của ngày Giáng sinh |
| AC-008 | Voucher còn 1 suất | Người A trúng | Voucher về 0 và không còn xuất hiện cho người khác |
| AC-009 | Quà "hiện mã" có 3 mã | 3 người lần lượt trúng | Mỗi người nhận 1 mã khác nhau; người thứ 4 không thể trúng quà đó |
| AC-010 | Người A đã có thẻ "làm theo ý mình" | A mở các ngày sau | A không bao giờ trúng thêm thẻ đó |
| AC-011 | Chỉ còn 2 quà hợp lệ: X trọng số 1, Y trọng số 3 | Admin xem tỷ lệ | Trang admin hiện X ≈ 25%, Y ≈ 75% |
| AC-012 | A mở trên 2 tab cùng lúc | Bấm mở ở cả 2 tab | Chỉ có 1 kết quả được lưu |
| AC-013 | A trúng "câu hỏi thật lòng" và đã trả lời | Super Admin, admin thường và người B cùng xem | Super Admin thấy câu trả lời kèm tên A; admin thường thấy câu trả lời không kèm tên; B không thấy |
| AC-014 | Đăng nhập bằng tài khoản admin thường | Vào trang quản trị | Quản lý được quà online; không thấy ai trúng quà gì; mã voucher bị che |
| AC-015 | Super Admin đặt mật khẩu tạm cho B | B đăng nhập bằng mật khẩu tạm | Đăng nhập thành công (và đổi được mật khẩu khi FR-005 đã có) |
| AC-016 | Admin sửa nội dung quà X mà A đã trúng | A xem lại quà | A thấy nội dung lúc trúng |
| AC-017 | Quà "trao tận tay" mà A đã trúng | Super Admin đánh dấu "Đã trao", sau đó bấm "Hoàn tác" | Dòng chuyển "Đã trao" và rời bộ lọc "Chưa trao"; Hoàn tác đưa về "Chưa trao"; admin thường không thấy trang này |
| AC-018 | Quà X đã có người trúng, quà Y chưa ai trúng | Admin xóa X, rồi xóa Y | X bị từ chối (chỉ ẩn được); Y xóa được sau khi xác nhận |
| AC-019 | Lịch đã bắt đầu từ 03/12 (hôm nay ≥ 03/12) | Super Admin đổi ngày bắt đầu | Bị từ chối: "Lịch đã bắt đầu từ 03/12 – không thể đổi." |
| AC-020 | `SIGNUP_OPEN=false`, tên "Moi" chưa có | Nhập "Moi" + mật khẩu | `403 SIGNUP_CLOSED`, không tạo tài khoản; người đã có tài khoản vẫn đăng nhập được; `GET /api/auth/me` luôn trả `signupOpen` |
| AC-021 | Super Admin tắt tài khoản B | B dùng cookie cũ, rồi đăng nhập lại | Cookie cũ `401`; đăng nhập `403 ACCOUNT_DEACTIVATED`; B vẫn nằm trong danh sách admin với `deactivatedAt`; lịch sử của B còn nguyên. Bật lại → B đăng nhập được. Tắt Super Admin / chính mình → `400`; Admin thường gọi → `403` |
| AC-022 | Câu đố X có đáp án; A trúng X, chưa trả lời | A xem thẻ quà, rồi gửi câu trả lời | Trước khi trả lời API trả `solution: null`; sau khi trả lời (hoặc hết hạn) hiện đáp án + câu chúc mừng |
| AC-023 | Admin tải file mp3 hợp lệ ≤ 20 MB cho quà "Bài hát" | Admin lưu quà; người chơi mở quà | Người chơi nghe bằng trình phát trên web; file sai định dạng (theo nội dung file) bị từ chối |
| AC-024 | A chưa gửi bài hôm nay | A gửi bài hợp lệ ở Quảng trường | Bài lên cây; A được +1 lượt; Lịch cho mở thêm 1 quà hôm nay |
| AC-025 | A đã nhận lượt thưởng hôm nay | A gửi bài thứ hai | Bài lên cây; không cộng lượt; thông báo "đã nhận lượt thưởng hôm nay" |
| AC-026 | Có bài của A trên cây | Bất kỳ ai, kể cả Super Admin, xem cây / Bộ sưu tập / trang quản trị / API / file sao lưu | Không thấy tài khoản của A (kể cả `author_user_id`); chỉ thấy "Ẩn danh" hoặc tên A tự nhập cho bài đó (AC-032) |
| AC-027 | A nhập 3 ký tự hoặc 320 ký tự | Bấm "Treo lên cây" | Báo lỗi thân thiện; không lưu; không cộng lượt |
| AC-028 | A chưa nhận thưởng, mở 2 tab | Gửi bài ở cả 2 tab cùng lúc | Cả 2 bài có thể lên cây nhưng A chỉ được +1 lượt |
| AC-029 | `DAILY_DRAW_LIMIT=3`, A chưa mở hôm nay | A mở 3 lần | Có 3 kết quả cố định; lần thứ 4 báo "Hôm nay bạn đã mở hết lượt"; ô hôm nay hiện ×3 |
| AC-030 | `DAILY_DRAW_LIMIT=2`, A đã nhận lượt thưởng | A mở hết lượt | Có tối đa 3 kết quả (2 cơ bản + 1 thưởng, thưởng ghi "Lượt thưởng") |
| AC-031 | Không khai báo `DAILY_DRAW_LIMIT` | Chạy như R1 | Mỗi ngày 1 lượt; giao diện không đổi |
| AC-032 | A mở form gửi bài | A không chọn gì → gửi; hoặc chọn "Hiện tên", nhập "Team Dev" (có thể kèm khoảng trắng thừa) → gửi; hoặc chọn "Hiện tên" nhưng để trống → gửi | Lần 1 và 3: bài hiện "Ẩn danh"; lần 2: bài hiện "Team Dev" ở thẻ đọc, thẻ xem nhanh, Bộ sưu tập, thẻ thành công; tìm "dev" trong Bộ sưu tập ra bài đó; mở form lần sau luôn mặc định "Ẩn danh"; bài cũ trước CHG-024 vẫn "Ẩn danh"; lượt thưởng không đổi |
| AC-033 | A nhập tên 31 ký tự, hoặc tên có xuống dòng | Bấm "Treo lên cây" | Báo lỗi dưới ô tên (lỗi hiện ngay khi nhập sai); không lưu bài; không cộng lượt |
| AC-034 | A chưa bốc hôm nay; B đã trúng "Voucher 50k" | A mở Lịch | Dải chạy "B đã trúng Voucher 50k. Còn bạn thì sao…" + icon mặt cười |
| AC-035 | A vừa trúng "Thẻ làm theo ý mình" | A về Lịch | Dải vàng "Chúc mừng bạn đã bốc trúng Thẻ làm theo ý mình nhé. Ngày mai lại bốc quà tiếp nè!" |
| AC-036 | Hôm nay chưa ai trúng quà thật; hôm qua C trúng quà | A mở Lịch | Dải nêu "Hôm qua C đã trúng …"; không bao giờ nêu chính A, tài khoản đã tắt hay quà "Chúc may mắn" |
| AC-037 | Ngày 25/12 hoặc `WINNER_TICKER_ENABLED=false` | Mở Lịch | Không có dải |
| AC-038 | A đã mở 6 quà, B đã mở 3 quà | A mở Giỏ quà (kể cả gọi API kèm id của B) | Chỉ thấy đúng 6 quà của A, mới nhất trước; không bao giờ thấy quà của B |
| AC-039 | A trúng "Voucher Highlands 50.000đ" có mã | A mở Giỏ quà | Thẻ hiện mã và nút "Sao chép"; bấm → chép đúng mã, thẻ không mở; mở thẻ thấy cùng mã |
| AC-040 | A trúng "Chúc may mắn" ngày 04/12 | A mở Giỏ quà | Không có ở tab "Quà"; có ở tab "Lời chúc may mắn (1)"; không tính vào số món quà / huy hiệu |
| AC-041 | A chưa mở quà nào | A mở Giỏ quà | "Giỏ quà đang trống…" + nút "Mở quà hôm nay" về Lịch; nút giỏ trên header không có huy hiệu |
| AC-042 | Thông báo "Giỏ quà" (10 → 13/12), A chưa xem | A vào Lịch ngày 11/12, bấm "Đóng", rồi tải lại trang | Popup hiện 1 lần; sau khi đóng không hiện lại |
| AC-043 | `ANNOUNCEMENT_POPUP_ENABLED=false` | A vào Lịch trong khoảng ngày của thông báo | Không có popup |
| AC-044 | Hai thông báo cùng còn hạn, A chưa xem cả hai | A vào Lịch, đóng popup; vào lại lần sau | Lần 1 chỉ hiện thông báo có `from` mới nhất; lần sau hiện thông báo còn lại |
| AC-045 | Lần đầu A mở web (POP-001 hiện), hoặc A vào bằng deep link `/?day=08` | A đóng POP-001 / thẻ quà rồi ở lại Lịch | Không có POP-002 trong lượt vào này |
| AC-046 | A mở form SCR-016, nhập "test test" / "zakakdfs" / "aaaaaaa" (CHG-031) | Bấm "Treo lên cây" | Báo "🚨 Phát hiện nội dung có dấu hiệu nhập cho có. Yêu cầu thêm chút tâm huyết!" dưới ô nhập; không lưu; không cộng lượt. "Chúc team pass test cuối năm", "Tết vui vẻ", "🎄❤️🎄🎁⭐" vẫn gửi được |
| AC-047 | A (tên "Minh Anh") | Đổi tên thành "Tuyết Nhi" | Header, menu hiện "Tuyết Nhi"; toast nhắc đăng nhập bằng tên mới; đăng xuất rồi đăng nhập bằng "Tuyết Nhi" được, bằng "Minh Anh" thì báo sai tên / mật khẩu; dải tuần lộc lượt sau ghi "Tuyết Nhi" |
| AC-048 | Có tài khoản tên "Quốc Bảo" | A đổi tên thành "quốc bảo" | 409, "Tên «quốc bảo» đã có người dùng. Chọn tên khác nhé.", không lưu. A vừa đổi khỏi "Minh Anh" → B đổi thành "Minh Anh" được (không giữ chỗ) |
| AC-049 | — | A lưu tên trống / "A" / "@@Santa" | Lỗi tương ứng dưới ô, không lưu |
| AC-050 | A chưa trả lời | Chọn "Không đồng ý" trong POP-003, "Đổi tên ngay", đổi tên | Lưu `no`; đổi tên được; SCR-007 hiện "Thành viên thường" + "Đổi ý ›" (không có câu mô tả) |
| AC-051 | A chọn "Đồng ý" ở máy 1 | Mở SCR-007 ở máy 2 | "Premium" + "Đã hứa tặng 1 thẻ ước vào kho quà.", không có nút; kho có đúng 1 thẻ `giver_user_id = A` |
| AC-052 | Bất kỳ ai, đã hay chưa xem tin 10/12 | Vào Lịch từ 12/12 | POP-003 có 2 trang; tin `2026-12-10-gio-qua` không hiện ở bất kỳ lượt vào nào |
| AC-053 | A đã tặng thẻ | Gọi `PUT /api/profile/premium {choice:"no"}` / bấm "Không đồng ý" | 409 `PREMIUM_LOCKED` / nút bị khóa; vẫn Premium. B đang "no" → chọn Đồng ý → thành Premium, thêm thẻ |
| AC-054 | Lưu lựa chọn lỗi mạng | A đóng POP-003 | Popup đóng, ghi đã xem; SCR-007 hiện "Chưa trả lời"; không có thẻ trong kho |
| AC-055 | 17/12, A đã bốc 14, 15, 16 | A vào Lịch | Mỗi lượt của dải: băng trúng quà → khoảng trống → băng câu chuyên cần (icon hộp quà, không emoji); thẻ chuỗi 3/9, chấm 17 nét đứt |
| AC-056 | A không bốc ngày 16/12 | A vào Lịch 17/12 | Thẻ "Chuỗi đứt ngày 16/12…"; dải không còn câu chuyên cần |
| AC-057 | A bốc đủ 9 ngày làm việc, lỡ 05, 06, 13, 19/12 | A vào Lịch 25/12 lúc 10:30 | 4 ô viền vàng nhãn "11:11", banner báo trước; bấm ô → toast "Mở bù lúc 11:11…" |
| AC-058 | Như AC-057 | 11:32 A bấm ô 05/12 | OVL-001 → thẻ "Mở bù · Quà ngày 05/12"; ô 05 thành "đã mở bù"; nút "Mở bù tiếp · còn 3" |
| AC-059 | A đã mở bù 05/12 ở tab 1 | A bấm ô 05/12 ở tab 2 | Trả đúng quà cũ, không tạo lượt mới |
| AC-060 | Như AC-057 | A bấm ô 10/12 (thứ Năm) ngày 25/12 | Toast "Đã lỡ – chỉ thứ Bảy, Chủ nhật mới được mở bù." |
| AC-061 | B đứt chuỗi | B vào Lịch 25/12 sau 11:11 | Không banner, không ô "Mở bù"; `POST /api/calendar/makeup` trả `MAKEUP_NOT_ELIGIBLE` |
| AC-062 | A còn ô chưa mở bù | 26/12 A vào Lịch | Ô đó là "Đã lỡ"; API trả `MAKEUP_CLOSED` |
| AC-063 | `WEEKEND_MAKEUP_ENABLED=false` | Bất kỳ ngày nào | Không câu nhắc, không thẻ chuỗi, không mở bù |
| AC-064 | A ("Tuyết Nhi") đã tặng thẻ; ngày 15/12 | B bốc trúng thẻ | Thẻ quà + Giỏ quà của B: "Tuyết Nhi có thể không biến bạn thành tỷ phú, nhưng sẽ cố gắng giúp một điều ước nhỏ thành hiện thực." + chip "Danh tính: công bố 25/12" + "Danh tính thật sẽ được công bố vào ngày 25/12…"; response không chứa id / tên cũ của A |
| AC-065 | Như trên | A đổi tên thành "Bông Tuyết" ngày 20/12 | Giỏ quà của B hiện "Bông Tuyết có thể không biến bạn thành tỷ phú, nhưng sẽ cố gắng giúp một điều ước nhỏ thành hiện thực." |
| AC-066 | Như trên | B mở Giỏ quà ngày 25/12 (trước và sau 11:11) | Thẻ giữ nguyên, không có câu "… chính là …"; Super Admin thấy A là người tặng ở Kho quà |
| AC-067 | A đã tặng thẻ; C đã có 1 thẻ ước | A, C bốc quà nhiều lần | Không lần nào A trúng thẻ của A; C không trúng thêm thẻ ước nào |
| AC-068 | Ngày 14/12, B chưa nhận lượt thưởng | Lịch; B gửi 2 lời chúc | Banner "… +2 lượt mở quà (duy nhất hôm nay)"; lời chúc thứ nhất +2 lượt (`drawLimitToday` tăng 2), lời chúc thứ hai không cộng. Ngày 15/12: banner "+1 … hôm nay", thưởng +1 |
| AC-069 | A mở 2 tab | Bấm "Đồng ý" ở cả 2 tab gần như cùng lúc | Chỉ 1 thẻ trong kho; cả 2 tab hiện Premium |
| AC-070 | Có tài khoản đang hoạt động và tài khoản đã tắt | Admin bấm "Phát số" | Người đang hoạt động nhận số 01…N không trùng; tài khoản tắt không có số; phát lại khi không ai thiếu số → bị từ chối |
| AC-071 | Đã phát số, chưa quay; có tài khoản mới | "Phát thêm số" | Người mới nhận N+1…, số cũ không đổi; sau lượt quay đầu → bị từ chối |
| AC-072 | A đã có số, chưa ghi | A vào Lịch | POP-004 hiện; số chỉ thấy khi giữ; "Đã ghi số" → không tự hiện nữa trên mọi thiết bị; Lịch có nút "Số quà của tôi" |
| AC-073 | Đã phát số | Admin mở bảng đối chiếu / đọc API | Chỉ có số · mã và danh sách tên chưa xem; không có cặp tên – số, không có id tài khoản |
| AC-074 | Còn ≥ 2 người | Quay người nhận rồi tải lại trang | Lượt đang chờ còn nguyên; quay số cho đúng người đó |
| AC-075 | N người có số | Quay hết N lượt | Mỗi người đúng 1 số, mỗi số đúng 1 lần, không ai nhận số của mình |
| AC-076 | Đã có kết quả quay | Super Admin "Làm lại từ đầu" | Kết quả bị xóa, số giữ nguyên; Admin thường không có nút, API trả 403 |
| AC-077 | Thiếu `EXCHANGE_SECRET` | Admin mở trang Đổi quà | Banner báo lỗi, nút phát số bị khóa; API trả `EXCHANGE_NOT_CONFIGURED` |
| AC-078 | A là thành viên, chưa ai nhận | A mở Lịch, đóng popup, tải lại | Popup hiện đúng 1 lần |
| AC-079 | A và B cùng đang thấy popup | Cả hai bấm nhận | Chỉ người tới trước thắng; người sau thấy "Chậm mất rồi!" kèm tên người thắng |
| AC-080 | Admin / Super Admin | Mở Lịch | Không có popup; API nhận trả 403 |
| AC-081 | Đã có người nhận | Super Admin mở trang Người dùng | Người thắng có nhãn "Người thừa kế"; vai trò không tự đổi |

AC-047 → AC-069 (CHG-029, CHG-030) có test tự động trong `tests/chg029-030.test.ts` cho phần máy chủ (đổi tên, Premium, thẻ ước, ×2 ngày 14/12, chuỗi, mở bù); AC-052 trong `tests/announcement.test.ts`. Giao diện (POP-003, khối Tên của bạn, DLG-011 / DLG-012, ô mở bù, câu nhắc trên dải) chưa duyệt tay trên trình duyệt.

AC-017 → AC-019 có test liên quan trong `tests/admin.test.ts` ("FR-024 / DQ-01", "DQ-02", "FR-028 / DQ-05"); AC-001, AC-002, AC-020, AC-021 trong `tests/auth.test.ts` ("Tạm đóng tạo tài khoản mới", "Tắt tài khoản (xóa mềm)"); AC-022 trong `tests/calendar.test.ts` ("Câu đố: đáp án chỉ hiện…"); AC-023 trong `tests/admin.test.ts` ("Bài hát: tải file mp3 lên…"). Chưa có test tự động cho giao diện nút "Hoàn tác" và nút Tắt / Bật tài khoản. AC-024 → AC-028, AC-030, AC-032, AC-033 (CHG-021 / CHG-024) có test trong `tests/plaza.test.ts`; AC-029 → AC-031 (CHG-022) trong `tests/multi-draw.test.ts`. Giao diện Quảng trường (form chọn người chúc, hiển thị tên, tìm theo tên) được duyệt tay trên trình duyệt (desktop + mobile 375 px), chưa có test tự động.

AC-070 → AC-077 (CHG-037) có test tự động phần máy chủ trong `tests/exchange.test.ts`; thao tác nhấn giữ và vòng quay duyệt tay trên trình duyệt.

AC-078 → AC-081 (CHG-038) có test tự động phần máy chủ trong `tests/heir.test.ts`; giao diện POP-005 đã xem trên trình duyệt.

## 13. Priority Matrix (D-056)

Must = bắt buộc có ngày go-live · Should = được ra muộn vài ngày sau go-live nếu thiếu thời gian. Mục không được nêu tên khi chốt được xếp theo nhóm chức năng chứa nó.

| Mức | ID | Chức năng | Ghi chú |
|---|---|---|---|
| **Must** | FR-001, FR-002, FR-003, FR-004 | Đăng nhập / tạo tài khoản, sở thích, đăng xuất, ghi nhớ đăng nhập | FR-004 thuộc nhóm "đăng nhập" |
| **Must** | FR-006 | Super Admin đặt lại mật khẩu | |
| **Must** | FR-010, FR-011, FR-013, FR-014, FR-016 | Màn hình Lịch và mở quà | FR-013, FR-014, FR-016 thuộc nhóm "Lịch và mở quà" |
| **Must** | FR-012, FR-015 | Xem lại quà, ô trả lời | FR-012 nâng lên Must (D-066): sửa câu trả lời và xem lại mã voucher cần mở lại quà ngày trước |
| **Must** | FR-017, FR-024, FR-026 | Hiện mã / trao tận tay | FR-024 cần để biết ai nhận quà tận tay |
| **Must** | FR-020, FR-021, FR-022 | Quản lý quà online | |
| **Must** | FR-028 | Đặt ngày bắt đầu lịch | |
| Should | FR-005 | Tự đổi mật khẩu | Trước khi có: dùng tạm mật khẩu do Super Admin cấp |
| Should | FR-008 | Cấp / thu quyền Admin | Trước khi có: chỉ Super Admin nhập quà |
| Should | FR-009 | Sửa hồ sơ | Nên có trước khi mở góp quà ở R2 (sở thích dùng để ghép quà) |
| Should | FR-023 | Thống kê đã phát / còn lại | |
| Should | FR-027 | Xem câu trả lời | Câu trả lời vẫn được lưu từ ngày go-live |
| Should | FR-007, FR-033 | Tắt / bật tài khoản, đóng / mở tạo tài khoản | Thêm sau bàn giao theo yêu cầu PO (CHG-015, CHG-016) |
| Should | FR-029 → FR-032 | "Đã trao", đếm ngược 11:11, popup thể lệ, nhạc nền | Bổ sung từ thiết kế (mục 4.4) |
| Should | FR-041, FR-042, FR-043 | Dải thông báo trúng quà, Giỏ quà, popup thông báo | CHG-025, CHG-027, CHG-028 – branch `winner_ticker`, release trước Phase 2 |
| Should | DATA-01 | Nhật ký quản trị | Thao tác trước khi có nhật ký sẽ không được ghi lại. Chỉ lưu, không có màn xem ở R1 (D-063) |
| ❌ | FR-025 | Đánh dấu ngày nghỉ | D-045 |

NFR-001 – NFR-007 áp dụng từ ngày go-live.

## 14. Chuyển sang release sau

| Mã | Vấn đề | Hướng xử lý |
|---|---|---|
| C-3 | "Chia sẻ mạng xã hội" trong khi web chỉ chạy LAN | Chỉ có thể xuất ảnh – phân tích khi làm phần chia sẻ |
| C-6 | Time Capsule mở 25/12/2027 nhưng chỉ dùng cho Noel 2026 (D-014) | Xem lại phạm vi Time Capsule |
| C-11 | Giữ bí mật người tặng (D-039) nhưng trao quà vật lý trực tiếp 25/12 (D-017) | R3: đề xuất nộp quà cho ban tổ chức trước, quà được dán mã |
| — | Cách kết hợp điểm tag và điểm từ khóa khi ghép quà (D-043) | R3 |
| — | Ngày cụ thể của R2, R3 | BA cho R2 |

---

## Phụ lục A – Danh sách tag (D-055)

| STT | Tag | Ví dụ quà (≤ 100.000đ) |
|---|---|---|
| 1 | Đồ ăn vặt | Bánh kẹo, hạt dinh dưỡng, snack |
| 2 | Cà phê – trà | Cà phê gói / phin, trà túi lọc, ca cao |
| 3 | Sách – truyện | Sách, truyện tranh, sách tô màu |
| 4 | Văn phòng phẩm | Sổ tay, bút đẹp, sticker, giấy note |
| 5 | Đồ dùng bàn làm việc | Cốc, bình giữ nhiệt nhỏ, giá đỡ điện thoại, đèn mini |
| 6 | Cây cảnh | Sen đá, cây mini để bàn, terrarium |
| 7 | Trang trí – decor | Đèn led, khung ảnh, đồ trang trí Noel |
| 8 | Nến thơm – tinh dầu | Nến thơm, sáp thơm, tinh dầu |
| 9 | Làm đẹp – chăm sóc cá nhân | Son dưỡng, mặt nạ, kem tay |
| 10 | Phụ kiện thời trang | Tất, khăn, kẹp tóc, móc khóa |
| 11 | Phụ kiện công nghệ | Cáp sạc, đế sạc, lót chuột, ốp điện thoại |
| 12 | Thể thao – sức khỏe | Dây nhảy, bóng bóp tay, khăn thể thao |
| 13 | Đồ chơi – giải trí | Rubik, puzzle, board game mini, đồ chơi xả stress |
| 14 | Gấu bông – đồ cute | Gấu bông nhỏ, gối ôm mini, đồ cute |
| 15 | Handmade – DIY | Bộ tự làm, len, tô tượng, tranh tô số |
| 16 | Vui nhộn – troll | Quà hài hước, đồ "troll" vui vẻ |
| 17 | Khác | Dùng khi không có tag phù hợp (kèm mô tả thêm) |

## Phụ lục B – Decision Log

Toàn bộ quyết định, Change Request, rủi ro đã chấp nhận và vấn đề còn mở: [`DECISION_LOG.md`](DECISION_LOG.md). Bản Excel `ChristmasWorld_BA_Tracker_v6.xlsx` chỉ có đến D-056; từ D-057 chỉ có bản Markdown.

## Phụ lục C – Trạng thái triển khai (07/12/2026)

Nguồn: [`tech/PROGRESS.md`](tech/PROGRESS.md). Kiểm tra tự động: typecheck sạch + 38 test Vitest (kiểm tra lại 07/12/2026 trên nhánh `develop`: AC-001 → AC-016, AC-020 → AC-023, DQ-01 / 02 / 05, mở quà đồng thời, phân quyền, tắt / bật tài khoản, mở lại DB từ bản git clone). Kiểm tra trực quan trên trình duyệt: [`design/DESIGN_VALIDATION_REPORT.md`](design/DESIGN_VALIDATION_REPORT.md) mục 6.

| Nhóm | Requirement | Trạng thái |
|---|---|---|
| Tài khoản & hồ sơ | FR-001 → FR-009, FR-033 | Đã code + test (đăng nhập = đăng ký, đóng tạo tài khoản, tắt / bật). Chưa có test giao diện cho nút Tắt / Bật và chưa xem trực quan SCR-007 (Cài đặt tài khoản) bản mới. SCR-002, SCR-003 đã bỏ |
| Lịch & mở quà | FR-010 → FR-017, FR-030 | Đã code + test. Đã xem: Lịch 390 / 1440, mở quà, deep link. Chưa xem: hiệu ứng mở hộp (trình duyệt kiểm tra bật "giảm chuyển động") |
| Quản trị | FR-020 → FR-024, FR-026 → FR-029 | Đã code + test. Đã xem: Kho quà, thêm quà voucher, Ai trúng gì, Người dùng, Cài đặt. Chưa xem: Câu trả lời, upload ảnh meme, khu Quản trị trên mobile, 768 px |
| Khác | FR-031, FR-032, DATA-01, NFR-005 | POP-001 đã xem (bản trước đăng nhập: ảnh `screens-r1.1/`). Nhạc: file đặt ở `data/music` (không nằm trong repo; clone mới chưa có file nên nút tự ẩn). Nhật ký chỉ lưu. Sao lưu JSON 03:00 (chưa có lệnh khôi phục – C-25) |
| Vận hành | NFR-001 → NFR-007 | **Mặc định trong repo:** PGlite `data/pglite`, API 3100, web 5173. **Máy chạy thật của PO** (theo `CHANGELOG.md` CHG-001): PostgreSQL local `christmas_world`, API 3101, web 5180, `SIGNUP_OPEN=false` – cấu hình này chưa nằm trong repo (C-27). Chưa có thông tin máy chủ sự kiện (C-26) |
