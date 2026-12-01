# Christmas World – R1 User Flow

| | |
|---|---|
| Phiên bản | 1.0 – 30/11/2026 (tách từ `DESIGN_DISCOVERY.md` v0.3) |
| Canvas | Trang **2.1 Discovery** |

## User Flow

### UF-01 Vào hệ thống: đăng ký, đăng nhập, Super Admin lần đầu

```mermaid
flowchart LR
  A([Mở địa chỉ web trong LAN]) --> D1{Còn phiên đăng nhập? FR-004}
  D1 -- Có --> CAL[SCR-004 Lịch]
  D1 -- Không --> L[SCR-001 Đăng nhập]
  L -- Quên mật khẩu? --> F[DLG-001 Liên hệ ban tổ chức]
  L --> D2{Đúng thông tin?}
  D2 -- Không: lỗi chung E1 --> L
  D2 -- Có --> D3{Super Admin chưa có hồ sơ? BR-008}
  D3 -- Có --> P[SCR-003 Hoàn thiện hồ sơ] --> CAL
  D3 -- Không --> CAL
  L -- Tạo tài khoản --> R1[SCR-002 B1 Tài khoản] --> R2[B2 Ảnh] --> R3[B3 Sở thích 1–5 tag]
  R3 --> D4{Hợp lệ?}
  D4 -- Không: lỗi E1–E4, giữ dữ liệu --> R1
  D4 -- Có --> OK[Tạo tài khoản + tự đăng nhập] --> CAL
```

- P: kiểm tra trùng tên đăng nhập (E1) ngay khi rời Bước 1, để người dùng không phải quay lại từ Bước 3.
- P: trên máy tính, 3 bước có thể hiện trên một trang chia 3 phần; trên điện thoại là stepper.

### UF-02 Mở quà hằng ngày (luồng quan trọng nhất)

```mermaid
flowchart TD
  CAL[SCR-004 Lịch] --> C{Bấm ô nào?}
  C -- Trước go-live --> N0[Không phản hồi · BR-028, AC-006]
  C -- Đã qua, chưa mở --> N1[DLG-002 Đã lỡ]
  C -- Tương lai --> N2[DLG-002 Mở vào ngày dd/mm]
  C -- 25/12 --> N3[DLG-003 Ghép quà lúc 11:11]
  C -- Ngày trước, đã mở --> RV[SCR-006 Xem lại quà · M]
  C -- Hôm nay, đã mở --> G2[SCR-005 hiện lại quà, không hiệu ứng]
  C -- Hôm nay, chưa mở --> O[Gửi yêu cầu mở quà]
  O --> K{Kết quả}
  K -- Lỗi mạng --> E[Báo lỗi + Thử lại · chưa tạo kết quả] --> O
  K -- Đã có kết quả ở tab khác · BR-018 --> G2
  K -- Thành công --> RND[Random + lưu cố định · BR-013 → BR-019 · trừ số lượng BR-014 · cấp mã BR-026 · kho hết → Chúc may mắn lần sau]
  RND --> ANI[OVL-001 Hiệu ứng mở hộp · bỏ qua được] --> G[SCR-005 Thẻ quà]
  G --> T{Loại quà}
  T -- Câu đố / Thử thách / Thật lòng --> Q[Ô trả lời → Lưu · sửa đến hết 25/12]
  T -- Voucher / thẻ: hiện mã --> M[Mã + Sao chép + nhắc lưu mã]
  T -- Voucher / thẻ: trao tận tay --> H[Liên hệ ban tổ chức để nhận quà]
  T -- Loại khác --> V[Đọc nội dung / mở link tab mới]
  Q & M & H & V --> X[Đóng → Lịch, ô hôm nay = Đã mở]
```

- A: nếu đang mở web qua 00:00, lịch tự cập nhật trạng thái ô (ô hôm qua chưa mở → Đã lỡ, ô mới → Mở được).
- A: bấm lúc 23:59:59 mà máy chủ lưu sau 00:00 vẫn tính ngày cũ (EC-03) – không cần UI riêng.

### UF-03 Trả lời câu đố / thử thách / câu hỏi thật lòng

`Thẻ quà (SCR-005 hoặc SCR-006)` → nhập câu trả lời (không bắt buộc) → **Lưu** → trạng thái "Đã lưu" + toast → sửa được đến hết 25/12 → sau 25/12: "Đã khóa", chỉ xem (UC-007, BR-023). Thẻ "Câu hỏi thật lòng" có ghi chú "Chỉ ban tổ chức xem được câu trả lời".

### UF-04 Quên mật khẩu (Người tham gia ↔ Super Admin)

`SCR-001 → DLG-001` → người dùng báo trực tiếp ban tổ chức (ngoài hệ thống) → SA vào `SCR-012`, tìm tài khoản → `DLG-004` nhập mật khẩu tạm (≥ 6 ký tự) → SA báo trực tiếp → người dùng đăng nhập bằng mật khẩu tạm → (S) `SCR-007` tự đổi mật khẩu (UC-003, BR-004, AC-015).

### UF-05 Super Admin thiết lập trước sự kiện

Đăng nhập tài khoản tạo sẵn → `SCR-003` hoàn thiện hồ sơ → `SCR-013` đặt ngày bắt đầu lịch → `SCR-008 / SCR-009` nhập kho quà → (S) `SCR-012` cấp quyền Admin → gửi địa chỉ web cho mọi người.

### UF-06 Admin / Super Admin quản lý quà

```mermaid
flowchart LR
  CAL[SCR-004] -- menu Quản trị --> K[SCR-008 Kho quà]
  K -- Thêm / Sửa --> F[SCR-009 chọn loại + nội dung]
  K -- Ẩn / Hiện --> K
  K -- Xóa · chỉ khi chưa ai trúng --> DEL[DLG-008 Xác nhận xóa] --> K
  F --> V{Voucher / thẻ điện thoại?}
  V -- Có --> W[Chọn cách trao: Hiện mã → dán danh sách mã · Trao tận tay]
  V -- Không --> Q[Số lượng + trọng số · hiện % ước tính]
  W --> Q
  Q --> OK{Hợp lệ? UC-005 E1–E3}
  OK -- Không --> F
  OK -- Có --> S[Lưu → SCR-008 + toast · vào random từ lần mở kế tiếp]
```

### UF-07 Super Admin trao quà tận tay

`SCR-011 Ai trúng quà gì` → lọc "Trao tận tay" + "Chưa trao" → xem người trúng · quà · ngày → trao trực tiếp ngoài hệ thống → đánh dấu "Đã trao" (DQ-01, S) → dòng đó rời khỏi bộ lọc "Chưa trao".

### UF-08 Xem câu trả lời

`Quản trị → SCR-010` → xem theo từng quà → SA thấy tên người trả lời, Admin không thấy (BR-024, AC-013).

## 7. Quan hệ giữa các màn hình

| Từ | Đến | Hành động | Ghi chú |
|---|---|---|---|
| SCR-001 | SCR-002 | "Tạo tài khoản" | |
| SCR-001 | DLG-001 | "Quên mật khẩu?" | |
| SCR-001 | SCR-003 / SCR-004 | Đăng nhập thành công | SCR-003 chỉ khi SA chưa có hồ sơ |
| SCR-002 | SCR-004 | Tạo tài khoản thành công (tự đăng nhập) | |
| SCR-002 | SCR-001 | "Đã có tài khoản? Đăng nhập" | P |
| SCR-003 | SCR-004 | Lưu hồ sơ | |
| SCR-004 | SCR-005 / SCR-006 / DLG-002 / DLG-003 | Bấm ô | Theo trạng thái ô |
| SCR-005 / SCR-006 | SCR-004 | Đóng | Lịch cập nhật trạng thái ô |
| GL-01 | SCR-007 · SCR-008 · SCR-001 | Hồ sơ · Quản trị · Đăng xuất | Quản trị chỉ Admin / SA |
| GL-02 | SCR-008 → SCR-013 · SCR-004 | Điều hướng Quản trị · Về Lịch | SCR-011 → 013 chỉ SA |
| SCR-008 | SCR-009 | Thêm quà · Sửa | |
| SCR-009 | SCR-008 | Lưu · Hủy | Hủy khi có thay đổi → DLG-007 (P) |
| SCR-012 | DLG-004 · DLG-005 | Đặt lại mật khẩu · Cấp / thu quyền | |
| SCR-014 | SCR-004 hoặc SCR-001 | "Về trang chính" | P |

Mọi màn đều có đường quay về Lịch; không có ngõ cụt.
