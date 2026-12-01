# Christmas World – Release 1 Requirements (Fast-track)

| | |
|---|---|
| Phiên bản | **1.0 – Finalized** |
| Ngày | 30/11/2026 |
| Phạm vi | Tài khoản · Màn hình Lịch · Admin quản lý quà online |
| Go-live | Sớm nhất có thể, **trễ nhất 06/12/2026** (D-026) |
| Trạng thái | Finalized – sẵn sàng cho UI/UX Design và Technical Design |
| Decision Log | [`DECISION_LOG.md`](DECISION_LOG.md) (D-001 → D-056) |

**Cách đọc:** cột *Nguồn* là mã quyết định trong Decision Log (D-054 = mục BA đề xuất đã được bạn duyệt). *Ưu tiên*: **M** = Must (bắt buộc có ngày go-live) · **S** = Should (được ra muộn vài ngày sau go-live nếu thiếu thời gian) · ❌ = Won't Have.

> Bản rút gọn theo hướng Fast-track (D-025): đủ để design và code R1, không phải PRD đầy đủ của cả dự án.

**Thay đổi so với v0.2**

- Lịch hiện đủ ô 01 → 25/12; ô trước ngày go-live màu xám như ngày đã qua, không click được (D-052, thay D-044).
- Máy chủ lỗi cả ngày: chấp nhận mất quà ngày đó, không mở lại (D-053).
- Toàn bộ 38 mục BA đề xuất được duyệt (D-054); danh sách 17 tag được chốt (D-055 – Phụ lục A).
- Thêm Priority Matrix Must / Should (D-056 – mục 13) và User Journey (mục 7).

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

- Đăng ký (tên hiển thị, ảnh, sở thích – bắt buộc), đăng nhập, đăng xuất, sửa hồ sơ, đổi mật khẩu
- Màn hình Lịch 01 → 25/12: mở quà, trả lời câu đố / thử thách / câu hỏi thật lòng, xem lại quà đã mở
- Quản lý quà online: loại, nội dung, số lượng, tỷ lệ trúng, cách trao, danh sách mã; xem câu trả lời
- Super Admin: đặt lại mật khẩu, cấp / thu quyền Admin, đặt ngày bắt đầu lịch, xem ai trúng quà gì

**Release sau** (BA tiếp tục phân tích song song)

Gửi thư / chat ẩn danh · Bầu trời sao · Cây giáng sinh (góp quà vật lý, mô tả quà, điều ước) · Ghép quà 11:11 ngày 25/12 · Quả cầu ký ức · Time Capsule · Xuất ảnh / chia sẻ.

**Won't Have**

| Mục | Nguồn |
|---|---|
| ❌ Khóa / xóa tài khoản | D-051 |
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
| **Participant** (Người tham gia) | Đồng nghiệp, tự đăng ký tài khoản trong LAN | D-010, D-027, D-029 |
| **Admin** | Người tham gia được cấp thêm quyền admin. Nhập / quản lý quà online cho Lịch; chỉ thấy thông tin ẩn danh | D-022, D-041 |
| **Super Admin** | Bạn. Toàn quyền; vẫn tham gia nhận quà và chấp nhận biết kết quả của chính mình | D-022, D-023, D-040 |
| **System** | Mở ô ngày theo giờ, random quà | — |

- **ROLE-01** Admin và Super Admin là tài khoản người tham gia có thêm vai trò, không phải tài khoản riêng. (D-054)
- **ROLE-02** Tài khoản Super Admin được tạo sẵn khi cài đặt hệ thống. (D-054)

## 4. Functional Requirements

### 4.1 Tài khoản & hồ sơ

| ID | Requirement | Actor | Ưu tiên | Nguồn |
|---|---|---|---|---|
| FR-001 | Đăng ký tài khoản: tên đăng nhập, mật khẩu, nhập lại mật khẩu, tên hiển thị, ảnh đại diện, sở thích – tất cả bắt buộc | Participant | M | D-027, D-028, D-029, D-050 |
| FR-002 | Sở thích = chọn 1–5 tag từ danh sách chung (Phụ lục A) + ô "mô tả thêm về sở thích" không bắt buộc | Participant | M | D-043, D-050, D-055, D-054 |
| FR-003 | Đăng nhập / đăng xuất | Participant | M | D-028 |
| FR-004 | Ghi nhớ đăng nhập trên thiết bị, không phải đăng nhập lại mỗi ngày | Participant | M | D-054 |
| FR-005 | Tự đổi mật khẩu khi đã đăng nhập | Participant | S | D-054 |
| FR-006 | Đặt lại mật khẩu cho người quên mật khẩu – chỉ Super Admin | Super Admin | M | D-030, D-054 |
| FR-007 | ~~Khóa / xóa tài khoản~~ | — | ❌ | D-051 |
| FR-008 | Cấp / thu quyền Admin cho một tài khoản | Super Admin | S | D-054 |
| FR-009 | Sửa hồ sơ (tên hiển thị, ảnh, sở thích) sau khi đăng ký | Participant | S | D-054 |

### 4.2 Màn hình Lịch

| ID | Requirement | Actor | Ưu tiên | Nguồn |
|---|---|---|---|---|
| FR-010 | Lịch hiển thị đủ các ô từ 01/12 đến 25/12. Trạng thái ô: Không có quà (trước go-live) / Chưa đến / Mở được / Đã mở / Đã lỡ / Ngày Giáng sinh (25/12) | Participant | M | D-032, D-033, D-046, D-052 |
| FR-011 | Mở quà ngày hôm nay (từ ngày go-live đến 24/12): hệ thống random 1 quà online và lưu cố định | Participant | M | D-032, D-046 |
| FR-012 | Xem lại quà đã mở ở các ngày trước | Participant | S | D-054 |
| FR-013 | Hiển thị quà theo loại: văn bản, link, ảnh, bài hát (link), voucher / thẻ điện thoại, thẻ "làm theo ý mình", "chúc may mắn lần sau" | Participant | M | D-020, D-031 |
| FR-014 | Ô đã qua mà chưa mở → "Đã lỡ", không mở được; áp dụng mọi ngày kể cả cuối tuần | System | M | D-033, D-045 |
| FR-015 | Quà loại câu đố / thử thách / câu hỏi thật lòng có ô để người trúng nhập câu trả lời | Participant | M | D-049 |
| FR-016 | Ô 25/12 hiển thị đặc biệt (biểu tượng Giáng sinh + "Ghép quà lúc 11:11"), không mở quà; R3 sẽ gắn kết quả ghép quà vào ô này | Participant | M | D-046, D-054 |
| FR-017 | Người trúng quà "hiện mã" xem được mã voucher / thẻ của mình | Participant | M | D-048, D-054 |

### 4.3 Quản lý quà online

| ID | Requirement | Actor | Ưu tiên | Nguồn |
|---|---|---|---|---|
| FR-020 | Thêm / sửa quà online: loại, tiêu đề, nội dung, link hoặc ảnh, số lượng (giới hạn hoặc không giới hạn) | Admin, Super Admin | M | D-021, D-041 |
| FR-021 | Đặt tỷ lệ trúng (trọng số) cho từng quà | Admin, Super Admin | M | D-047, D-054 |
| FR-022 | Ẩn / hiện quà; quà đã có người trúng thì chỉ ẩn, không xóa | Admin, Super Admin | M | D-054 |
| FR-023 | Xem số đã phát / còn lại của từng quà | Admin, Super Admin | S | D-054 |
| FR-024 | Xem ai trúng quà gì; lọc được các quà "trao tận tay" cần trao | Super Admin | M | D-022, D-054 |
| FR-025 | ~~Đánh dấu ngày nghỉ~~ | — | ❌ | D-045 |
| FR-026 | Với voucher / thẻ điện thoại: chọn cách trao "Hiện mã trên web" (nhập danh sách mã) hoặc "Trao tận tay" | Admin, Super Admin | M | D-048, D-054 |
| FR-027 | Xem câu trả lời của người trúng câu đố / thử thách / câu hỏi thật lòng | Admin, Super Admin | S | D-049, D-054 |
| FR-028 | Thiết lập ngày bắt đầu lịch (= ngày go-live) | Super Admin | M | D-052, D-054 |

## 5. Business Rules

### 5.1 Tài khoản

| ID | Rule | Nguồn |
|---|---|---|
| BR-001 | Tên đăng nhập là duy nhất, không phân biệt hoa / thường | D-054 |
| BR-002 | Mật khẩu tối thiểu 6 ký tự; lưu dạng hash – không ai xem được, kể cả admin | D-054 |
| BR-003 | Ai trong mạng LAN cũng tự đăng ký được; không có duyệt, khóa hay xóa tài khoản | D-029, D-051 |
| BR-004 | Quên mật khẩu: Super Admin đặt mật khẩu tạm và báo trực tiếp cho người dùng | D-030, D-054 |
| BR-005 | Đăng ký bắt buộc: tên hiển thị, ảnh, sở thích. Sở thích: chọn từ 1 đến 5 tag | D-050, D-054 |
| BR-006 | Ảnh đại diện: JPG hoặc PNG, tối đa 5 MB; hệ thống tự cắt vuông và thu nhỏ | D-054 |
| BR-007 | Danh sách tag cố định (17 tag – Phụ lục A), luôn có tag "Khác"; dùng chung cho sở thích (R1), điều ước và mô tả quà (R2). Không có màn hình quản lý tag | D-043, D-054, D-055 |
| BR-008 | Super Admin lần đầu đăng nhập phải hoàn thiện hồ sơ (tên, ảnh, sở thích) như mọi người | D-054 |

### 5.2 Màn hình Lịch & quà online

| ID | Rule | Nguồn |
|---|---|---|
| BR-010 | Mỗi tài khoản mở tối đa 1 quà / ngày. Kết quả cố định: refresh, đổi trình duyệt hay đổi thiết bị vẫn thấy đúng quà đó | D-032 |
| BR-011 | Ngày tính theo giờ Việt Nam (UTC+7): ô mở lúc 00:00 và hết hạn lúc 23:59:59 cùng ngày | D-054 |
| BR-012 | Chỉ mở được ô của hôm nay. Ô tương lai bị khóa. Ô đã qua mà chưa mở thành "Đã lỡ" – không có ngoại lệ, kể cả cuối tuần hay ngày máy chủ lỗi | D-033, D-045, D-053 |
| BR-013 | Random chỉ chọn trong các quà đang hiện và còn số lượng | D-034 |
| BR-014 | Quà giới hạn: mỗi lần có người trúng thì trừ 1; về 0 thì tự rút khỏi random | D-034 |
| BR-015 | Thẻ "làm theo ý mình": mỗi tài khoản trúng tối đa 1 thẻ; ai đã có thẻ thì thẻ bị loại khỏi random của người đó | D-035 |
| BR-016 | Nếu không còn quà hợp lệ nào, hệ thống trả "Chúc may mắn lần sau" và báo cho admin | D-054 |
| BR-017 | Mỗi quà có trọng số (số nguyên ≥ 1, mặc định 1). Xác suất trúng = trọng số của quà / tổng trọng số các quà còn hợp lệ với người đó lúc mở. Trang admin hiện % ước tính | D-047, D-054 |
| BR-018 | Bấm mở cùng lúc từ 2 tab / 2 thiết bị vẫn chỉ tạo đúng 1 kết quả | D-054 |
| BR-019 | Người trúng giữ nội dung quà tại thời điểm trúng; admin sửa quà sau đó không làm đổi quà đã trúng | D-054 |
| BR-020 | Admin thường chỉ quản lý quà online; không xem được ai trúng gì, không xem quà vật lý và điều ước | D-022, D-041 |
| BR-021 | Admin vẫn mở quà như người tham gia, dù biết nội dung kho quà | D-023 |
| BR-022 | Mã voucher / thẻ chỉ người trúng và Super Admin xem đầy đủ; sau khi lưu, admin thường chỉ thấy mã đã che (VD: ****1234) | D-048, D-054 |
| BR-023 | Ô trả lời không bắt buộc; trả lời và sửa được đến hết 25/12; người tham gia khác không xem được câu trả lời | D-049, D-054 |
| BR-024 | Super Admin xem câu trả lời kèm tên người trả lời; admin thường xem câu trả lời không kèm tên | D-049, D-022, D-054 |
| BR-025 | Ô 25/12 không có quà random; quà random chỉ từ ngày go-live đến 24/12 | D-046 |
| BR-026 | Quà "hiện mã": admin nhập danh sách mã; số lượng = số mã chưa cấp; mỗi người trúng nhận 1 mã riêng, không trùng | D-048, D-054 |
| BR-027 | Quà "trao tận tay": người trúng thấy thông báo "Liên hệ ban tổ chức để nhận quà" | D-048, D-054 |
| BR-028 | Ngày bắt đầu lịch = ngày go-live, do Super Admin thiết lập. Các ô trước ngày này hiển thị xám giống ngày đã trôi qua, không click được, không có quà | D-052, D-054 |

## 6. Use Cases

### UC-001 Đăng ký tài khoản · M
- **Actor:** Participant · **Precondition:** truy cập web trong LAN, chưa đăng nhập · **Trigger:** bấm "Tạo tài khoản"
- **Main flow:**
  1. Nhập tên đăng nhập, mật khẩu, nhập lại mật khẩu, tên hiển thị.
  2. Chọn ảnh đại diện (chụp hoặc chọn từ máy).
  3. Chọn 1–5 tag sở thích; có thể viết thêm mô tả.
  4. Hệ thống kiểm tra theo BR-001, BR-002, BR-005, BR-006.
  5. Tạo tài khoản, tự đăng nhập, chuyển đến Màn hình Lịch.
- **Exception:**
  - E1: tên đăng nhập đã tồn tại → báo lỗi, giữ các ô đã nhập (trừ mật khẩu).
  - E2: mật khẩu quá ngắn hoặc nhập lại không khớp → báo lỗi tại ô.
  - E3: ảnh sai định dạng hoặc quá lớn → báo lỗi, giữ các thông tin khác.
  - E4: thiếu ảnh, chưa chọn tag hoặc chọn quá 5 tag → không cho tạo, chỉ rõ phần cần sửa.

### UC-002 Đăng nhập · M
- **Actor:** Participant · **Trigger:** mở web khi chưa đăng nhập
- **Main flow:** nhập tên đăng nhập và mật khẩu → vào Màn hình Lịch. Riêng Super Admin lần đầu: hoàn thiện hồ sơ trước (BR-008).
- **Alternative:** A1: quên mật khẩu → hiện hướng dẫn "Liên hệ ban tổ chức để đặt lại mật khẩu".
- **Exception:** E1: sai thông tin → báo chung "Sai tên đăng nhập hoặc mật khẩu" (không nói rõ sai phần nào).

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
  - A2: bấm ô đã mở của ngày trước → xem lại quà (FR-012 – S).
- **Exception:**
  - E1: ô tương lai → khóa, hiện "Mở vào ngày dd/mm".
  - E2: ô đã lỡ → hiện "Đã lỡ".
  - E3: kho không còn quà hợp lệ → BR-016.
  - E4: hai thiết bị bấm cùng lúc → BR-018.
  - E5: ô 25/12 → hiển thị đặc biệt, không mở quà (FR-016).
  - E6: ô trước ngày go-live → không click được (BR-028).
- **Ghi chú:** khi FR-012 (xem lại) chưa có, màn hình quà "hiện mã" nên nhắc người trúng lưu lại mã ngay.

### UC-005 Quản lý quà online · M
- **Actor:** Admin, Super Admin · **Trigger:** vào trang quản trị quà
- **Main flow:** thêm hoặc sửa quà: loại, tiêu đề, nội dung, link / ảnh, số lượng, trọng số; với voucher / thẻ: chọn cách trao và (nếu "hiện mã") nhập danh sách mã → lưu → quà có trong random từ lần mở kế tiếp.
- **Exception:**
  - E1: thiếu thông tin bắt buộc theo loại quà (VD: quà link mà không có link) → báo lỗi.
  - E2: giảm số lượng xuống thấp hơn số đã phát → không cho lưu.
  - E3: quà "hiện mã" → số lượng luôn bằng số mã chưa cấp; muốn tăng số lượng thì phải nhập thêm mã.

### UC-006 Cấp / thu quyền Admin · S
- **Actor:** Super Admin · **Main flow:** chọn tài khoản → bật / tắt vai trò Admin.

### UC-007 Trả lời câu đố / thử thách / câu hỏi thật lòng · M
- **Actor:** Participant · **Precondition:** đã trúng quà thuộc một trong ba loại này · **Trigger:** mở quà hoặc xem lại quà
- **Main flow:** nhập câu trả lời → lưu.
- **Alternative:** A1: không trả lời (không bắt buộc). A2: sửa câu trả lời trước hết 25/12.
- **Exception:** E1: sau 25/12 → chỉ xem, không sửa.

### UC-008 Xem câu trả lời · S
- **Actor:** Admin, Super Admin · **Main flow:** xem danh sách câu trả lời theo quà. Super Admin thấy tên người trả lời; admin thường không thấy (BR-024).

### UC-009 Sửa hồ sơ · S
- **Actor:** Participant · **Main flow:** sửa tên hiển thị, ảnh, tag sở thích, mô tả thêm → lưu (vẫn áp dụng BR-005, BR-006).

## 7. User Journey

**Người tham gia**

1. Nhận địa chỉ web trong LAN từ ban tổ chức, mở trên điện thoại hoặc máy tính.
2. Tạo tài khoản: tên đăng nhập, mật khẩu, tên hiển thị, ảnh, 1–5 tag sở thích (UC-001).
3. Vào Màn hình Lịch: thấy đủ ô 01 → 25/12; các ô trước ngày go-live và các ô đã qua màu xám (FR-010).
4. Mỗi ngày, kể cả cuối tuần, mở ô hôm nay để nhận 1 quà (UC-004): đọc nội dung, xem mã, hoặc trả lời câu hỏi (UC-007).
5. Quên mật khẩu → liên hệ ban tổ chức (UC-003).
6. Ngày 25/12: ô Giáng sinh hiện "Ghép quà lúc 11:11" (kết quả ghép quà thuộc R3).

**Super Admin**

1. Đăng nhập lần đầu bằng tài khoản tạo sẵn và hoàn thiện hồ sơ (BR-008).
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
| Câu trả lời | `Chưa trả lời` → `Đã trả lời` (sửa được đến hết 25/12) → `Đã khóa` (sau 25/12) |

## 9. Data Requirements (business level)

| Dữ liệu | Thông tin cần lưu |
|---|---|
| Tài khoản | Tên đăng nhập, mật khẩu (hash), tên hiển thị, ảnh, tag sở thích (1–5), mô tả thêm (tùy chọn), vai trò (Participant / Admin / Super Admin), ngày tạo |
| Danh sách tag | 17 tag cố định (Phụ lục A), dùng chung cho R1 – R3 |
| Quà online | Loại, tiêu đề, nội dung / link / ảnh, cách trao (với voucher / thẻ), số lượng (giới hạn / không), số đã phát, trọng số, trạng thái, người tạo |
| Mã quà | Mã, thuộc quà nào, trạng thái, người được cấp, thời điểm cấp |
| Kết quả mở quà | Tài khoản, ngày, quà trúng (bản lưu nội dung lúc trúng – BR-019), mã được cấp (nếu có), câu trả lời (nếu có), thời điểm mở, thời điểm trả lời. **Mỗi (tài khoản, ngày) chỉ có 1 kết quả** |
| Cấu hình | Ngày bắt đầu lịch |
| Nhật ký quản trị (DATA-01 · S) | Ai thêm / sửa / ẩn quà, ai đặt lại mật khẩu, ai cấp quyền, lúc nào (D-054) |

## 10. Non-functional Requirements

| ID | Requirement | Nguồn |
|---|---|---|
| NFR-001 | Truy cập bằng trình duyệt trên máy tính và điện thoại trong cùng LAN; giao diện responsive | D-002, D-054 |
| NFR-002 | Phục vụ ổn định dưới 20 người dùng đồng thời | D-009 |
| NFR-003 | Múi giờ hệ thống: Asia/Ho_Chi_Minh | D-054 |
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
| EC-06 | Một người tạo nhiều tài khoản | Chấp nhận rủi ro | D-051 |
| EC-07 | Người dùng quên mật khẩu | UC-003 | D-030 |
| EC-08 | Mở cùng lúc trên 2 thiết bị | BR-018 | D-054 |
| EC-09 | Máy chủ lỗi / tắt cả một ngày | Mọi người mất quà ngày đó; không mở lại | D-053 |
| EC-10 | Quà "hiện mã" hết mã | Hết số lượng → tự rút khỏi random (BR-014, BR-026) | D-034, D-054 |
| EC-11 | Ảnh quá lớn hoặc sai định dạng khi đăng ký | Báo lỗi, giữ các thông tin khác (BR-006) | D-054 |
| EC-12 | Không có tag phù hợp | Chọn "Khác" và viết mô tả thêm (BR-007) | D-054 |

## 12. Acceptance Criteria

| ID | Given | When | Then |
|---|---|---|---|
| AC-001 | Tên đăng nhập "an" đã tồn tại | Đăng ký với "An" | Báo lỗi trùng tên, không tạo tài khoản |
| AC-002 | Đang ở form đăng ký | Bỏ trống ảnh, không chọn tag nào hoặc chọn 6 tag | Không tạo được tài khoản; chỉ rõ phần cần sửa |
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

## 13. Priority Matrix (D-056)

Must = bắt buộc có ngày go-live · Should = được ra muộn vài ngày sau go-live nếu thiếu thời gian. Mục không được nêu tên khi chốt được xếp theo nhóm chức năng chứa nó.

| Mức | ID | Chức năng | Ghi chú |
|---|---|---|---|
| **Must** | FR-001, FR-002, FR-003, FR-004 | Đăng ký, sở thích, đăng nhập / đăng xuất, ghi nhớ đăng nhập | FR-004 thuộc nhóm "đăng nhập" |
| **Must** | FR-006 | Super Admin đặt lại mật khẩu | |
| **Must** | FR-010, FR-011, FR-013, FR-014, FR-016 | Màn hình Lịch và mở quà | FR-013, FR-014, FR-016 thuộc nhóm "Lịch và mở quà" |
| **Must** | FR-015 | Ô trả lời | |
| **Must** | FR-017, FR-024, FR-026 | Hiện mã / trao tận tay | FR-024 cần để biết ai nhận quà tận tay |
| **Must** | FR-020, FR-021, FR-022 | Quản lý quà online | |
| **Must** | FR-028 | Đặt ngày bắt đầu lịch | |
| Should | FR-005 | Tự đổi mật khẩu | Trước khi có: dùng tạm mật khẩu do Super Admin cấp |
| Should | FR-008 | Cấp / thu quyền Admin | Trước khi có: chỉ Super Admin nhập quà |
| Should | FR-009 | Sửa hồ sơ | Nên có trước khi mở góp quà ở R2 (sở thích dùng để ghép quà) |
| Should | FR-012 | Xem lại quà đã mở | Trước khi có: người trúng quà "hiện mã" cần lưu lại mã ngay lúc mở |
| Should | FR-023 | Thống kê đã phát / còn lại | |
| Should | FR-027 | Xem câu trả lời | Câu trả lời vẫn được lưu từ ngày go-live |
| Should | DATA-01 | Nhật ký quản trị | Thao tác trước khi có nhật ký sẽ không được ghi lại |
| ❌ | FR-007, FR-025 | Khóa / xóa tài khoản, đánh dấu ngày nghỉ | D-051, D-045 |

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

Toàn bộ quyết định, Change Request, rủi ro đã chấp nhận và vấn đề còn mở: [`DECISION_LOG.md`](DECISION_LOG.md) (cùng nội dung với sheet "Decision Log" trong `ChristmasWorld_BA_Tracker_v5.xlsx`).
