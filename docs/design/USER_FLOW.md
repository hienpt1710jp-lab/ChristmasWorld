# Christmas World – R1 User Flow

| | |
|---|---|
| Phiên bản | 1.1 – 03/12/2026 (CHG-019) · gốc 1.0 – 30/11/2026 (tách từ `DESIGN_DISCOVERY.md` v0.3) |
| Canvas | Trang **2.1 Discovery** |

## User Flow

### UF-01 Vào hệ thống: đăng nhập / tạo tài khoản (đã thay đổi – CHG-006, CHG-015)

```mermaid
flowchart LR
  A([Mở địa chỉ web trong LAN]) --> POP{Lần đầu mở web trên trình duyệt này?}
  POP -- Có --> P1[POP-001 Thể lệ đổi quà · đóng để tiếp tục] --> D1
  POP -- Không --> D1{Còn phiên đăng nhập? FR-004}
  D1 -- Có --> CAL[SCR-004 Lịch]
  D1 -- Không --> L[SCR-001 Vào chơi: Tên + Mật khẩu]
  L -- Quên mật khẩu? --> F[DLG-001 Liên hệ ban tổ chức]
  L --> D2{Tên đã có tài khoản?}
  D2 -- Có, đúng mật khẩu --> D5{Tài khoản bị tắt?}
  D5 -- Có --> X1[Báo "Tài khoản này đã bị tắt" · ở lại SCR-001]
  D5 -- Không --> CAL
  D2 -- Có, sai mật khẩu --> E1[Báo lỗi chung · giữ tên, xóa mật khẩu] --> L
  D2 -- Chưa có --> D3{Đang mở tạo tài khoản? SIGNUP_OPEN}
  D3 -- Không --> X2[Báo "Hiện chưa mở tạo tài khoản mới"] --> L
  D3 -- Có --> D4{Tên + mật khẩu hợp lệ?}
  D4 -- Không --> E2[Lỗi theo trường] --> L
  D4 -- Có --> OK[Tạo tài khoản + tự đăng nhập · toast "Chào mừng {tên}!"] --> CAL
```

- Không còn đăng ký 3 bước, Onboarding, hay cổng hồ sơ cho Super Admin. Ảnh và sở thích bổ sung tùy ý ở SCR-007 (Cài đặt tài khoản).
- Tên đăng nhập = tên hiển thị, không đổi được.
- Người dùng bị tắt (CHG-016) mất phiên ngay ở lần gọi tiếp theo và bị đưa về SCR-001.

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
  T -- Câu đố / Thử thách / Thật lòng --> Q[Ô trả lời → Lưu · sửa đến hết 25/12 · Câu đố: sau khi trả lời hiện Đáp án + lời chúc pháo tay]
  T -- Voucher / thẻ: hiện mã --> M[Mã + Sao chép + nhắc lưu mã]
  T -- Voucher / thẻ: trao tận tay --> H[Liên hệ ban tổ chức để nhận quà]
  T -- Quà tặng --> PR[Xem ảnh + nội dung]
  T -- Bài hát --> SG[Nghe ngay trên web nếu là file / URL âm thanh · hoặc mở link]
  T -- Loại khác --> V[Đọc nội dung / mở link tab mới]
  Q & M & H & V & PR & SG --> X[Đóng → Lịch, ô hôm nay = Đã mở]
```

- A: nếu đang mở web qua 00:00, lịch tự cập nhật trạng thái ô (ô hôm qua chưa mở → Đã lỡ, ô mới → Mở được).
- A: bấm lúc 23:59:59 mà máy chủ lưu sau 00:00 vẫn tính ngày cũ (EC-03) – không cần UI riêng.

### UF-03 Trả lời câu đố / thử thách / câu hỏi thật lòng

`Thẻ quà (SCR-005 hoặc SCR-006)` → nhập câu trả lời (không bắt buộc) → **Lưu** → trạng thái "Đã lưu" + toast → sửa được đến hết 25/12 → sau 25/12: "Đã khóa", chỉ xem (UC-007, BR-023). **Câu đố có đáp án (CHG-008):** đáp án chỉ hiện sau khi người chơi đã trả lời (hoặc khi hết hạn trả lời), kèm câu "Dù đúng hay sai, chúc mừng bạn đã nhận được một tràng pháo tay". Thẻ "Câu hỏi thật lòng" có ghi chú "Chỉ ban tổ chức xem được câu trả lời".

### UF-04 Quên mật khẩu (Người tham gia ↔ Super Admin)

`SCR-001 → DLG-001` → người dùng báo trực tiếp ban tổ chức (ngoài hệ thống) → SA vào `SCR-012`, tìm tài khoản → `DLG-004` nhập mật khẩu tạm (≥ 6 ký tự) → SA báo trực tiếp → người dùng đăng nhập bằng mật khẩu tạm → (S) `SCR-007` tự đặt lại mật khẩu (UC-003, BR-004, AC-015).

### UF-05 Super Admin thiết lập trước sự kiện

Đăng nhập tài khoản tạo sẵn → `SCR-013` đặt ngày bắt đầu lịch → `SCR-008 / SCR-009` nhập kho quà → (S) `SCR-012` cấp quyền Admin → gửi địa chỉ web cho mọi người.

### UF-06 Admin / Super Admin quản lý quà

```mermaid
flowchart LR
  CAL[SCR-004] -- menu Quản trị --> K[SCR-008 Kho quà]
  K -- Thêm / Sửa --> F[SCR-009 chọn loại + nội dung]
  K -- Ẩn / Hiện --> K
  K -- Xóa · chỉ khi chưa ai trúng --> DEL[DLG-008 Xác nhận xóa] --> K
  F --> V{Voucher / thẻ điện thoại?}
  V -- Có --> W[Chọn cách trao: Hiện mã → dán danh sách mã · Trao tận tay]
  V -- Không --> V2[Quà tặng / Meme: tải ảnh · Câu đố: nhập Đáp án · Bài hát: tải file nhạc]
  V2 --> Q[Số lượng + trọng số · hiện % ước tính]
  W --> Q
  Q --> OK{Hợp lệ? UC-005 E1–E3}
  OK -- Không --> F
  OK -- Có --> S[Lưu → SCR-008 + toast · vào random từ lần mở kế tiếp]
```

### UF-09 Tắt / bật tài khoản (mới – CHG-016)

`SCR-012 Người dùng` → "Tắt tài khoản" → `DLG-009` xác nhận → người đó bị đăng xuất mọi thiết bị, không đăng nhập được, dòng hiện badge "Đã tắt"; lịch sử quà giữ nguyên → "Bật lại" → `DLG-009` xác nhận → dùng được ngay. Không tắt được chính mình hoặc Super Admin.

### UF-07 Super Admin trao quà tận tay

`SCR-011 Ai trúng quà gì` → lọc "Trao tận tay" + "Chưa trao" → xem người trúng · quà · ngày → trao trực tiếp ngoài hệ thống → đánh dấu "Đã trao" (DQ-01, S) → dòng đó rời khỏi bộ lọc "Chưa trao".

### UF-08 Xem câu trả lời

`Quản trị → SCR-010` → xem theo từng quà → SA thấy tên người trả lời, Admin không thấy (BR-024, AC-013).

### UF-10 Chia sẻ ở Quảng trường và nhận lượt thưởng (mới – CHG-021)

`SCR-004` tab / banner "Quảng trường" → `SCR-015` → đi tới Hòm thư (hoặc panel Địa điểm, chip "+1 lượt", Prompt cây) → `SCR-016` viết 5–300 ký tự → "Treo lên cây" → hoạt ảnh lá thư gấp lại, quả cầu sáng bay lên cây, vật trang trí xuất hiện → thẻ thành công:
- Bài đầu tiên hôm nay: vé "+1 lượt mở quà hôm nay" → "Mở quà ở Lịch Advent" → `SCR-004` (CTA "Mở thêm 1 quà · lượt thưởng") → `OVL-001` → `SCR-005`.
- Đã nhận trước đó: "đã nhận lượt thưởng hôm nay" → "Viết thêm lời chúc" hoặc "Ở lại ngắm cây".
- Lỗi kiểm tra: báo ngay dưới ô chữ, không gửi. Lỗi mạng: giữ nội dung, "Thử lại".

### UF-11 Đọc lời chúc (mới – CHG-021)

`SCR-015` → "Ngắm cây" (hoặc click vật trang trí) → hover / chạm vật trang trí → `DLG-010` (‹ › đọc tiếp) · hoặc `SCR-017` Bộ sưu tập → tìm / lọc → "Xem trên cây" → camera tới vật trang trí → `DLG-010`.

### UF-12 Popup chức năng mới 12/12 → đổi tên + lời mời Premium thẻ ước (CHG-029)

```mermaid
flowchart TD
  CAL[SCR-004 Lịch] --> C{"Đủ điều kiện BR-051 / BR-052?"}
  C -- Không --> STAY([Ở lại Lịch])
  C -- Có --> P{"POP-003 còn hạn 12 → 24/12 và chưa xem trên trình duyệt này?"}
  P -- Không --> STAY
  P -- Có --> T1["POP-003 trang 1: Viết lời chúc (14/12: +2 lượt)"] --> OF["Trang 2: Đổi tên Premium · PremiumOffer"]
  OF -- "Không đồng ý" --> NO["Lưu choice = no"]
  OF -- "Đồng ý" --> YES["Lưu choice = yes + thêm 1 thẻ 'Làm theo ý mình' vào kho (giver_user_id)"]
  NO --> OF
  YES --> OF
  OF -- "X / Đóng / Esc" --> MK["Ghi đã xem POP-003"] --> STAY
  OF -- "Đổi tên ngay" --> MK2["Ghi đã xem POP-003"] --> PRO["SCR-007 /profile#ten-hien-thi · focus ô tên"]
  MENU["Menu tài khoản → Cài đặt tài khoản"] --> PRO
  PRO --> ED["Gõ tên mới · xem trước"] --> V{"Hợp lệ (BR-054) và không trùng (BR-055)?"}
  V -- Không --> FE[Lỗi dưới ô] --> ED
  V -- Có --> API["PATCH /api/profile/name"]
  API -- OK --> OK["Toast · lần sau đăng nhập bằng tên mới · header, dải tuần lộc, thẻ ước đã tặng dùng tên mới"]
  PRO -- "Thành viên thường: Đổi ý" --> D11["DLG-011: chỉ đổi được sang Đồng ý"] --> PRO
  YES -.-> DRAW["Người khác bốc trúng thẻ (không phải người tặng; chưa có thẻ ước nào)"]
  DRAW --> BK["SCR-005 / SCR-018: '{tên} có thể không biến bạn thành tỷ phú…' · 'Danh tính thật sẽ được công bố vào ngày 25/12'"]
```

- Chọn Có hay Không, hoặc không chọn, đều đổi tên được (BR-057). Đã Đồng ý thì không đổi lại (BR-058).
- Một tên cho cả đăng nhập và hiển thị: đổi tên thì lần sau đăng nhập bằng tên mới, tên cũ không dùng được (BR-056).
- Tên trên thẻ ước luôn là tên hiện tại của người tặng; danh tính thật không hiện trong app, BTC công bố ngày 25/12 (BR-066).

### UF-13 Chuỗi chăm chỉ 14 → 24/12 và mở bù quà cuối tuần ngày 25/12 (CHG-030)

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

### UF-14 Tính năng ẩn "Kiếm băng trong đá" (CHG-034)

```mermaid
flowchart LR
  P[SCR-015 Quảng trường] -- "bấm / chạm tảng đá" --> N{"Đứng cạnh đá?"}
  N -- Không --> W["Nhân vật đi tới cạnh đá"] --> D[DLG-013]
  N -- Có --> D
  P -- "đứng cạnh, E / Enter" --> D
  D -- "bấm ô kiếm" --> L["Mở link ở tab mới (popup vẫn mở)"]
  D -- "✕ / Để sau / Esc / nền tối" --> P
```

- Không có lối vào hiển thị; không lưu trạng thái, lần nào bấm cũng mở.
````

## 7. Quan hệ giữa các màn hình

| Từ | Đến | Hành động | Ghi chú |
|---|---|---|---|
| SCR-001 | DLG-001 | "Quên mật khẩu?" | |
| SCR-001 | SCR-004 | Đăng nhập thành công hoặc tạo tài khoản mới | Không còn SCR-002 / SCR-003 |
| SCR-004 | SCR-005 / SCR-006 / DLG-002 / DLG-003 | Bấm ô | Theo trạng thái ô |
| SCR-005 / SCR-006 | SCR-004 | Đóng | Lịch cập nhật trạng thái ô |
| GL-01 | SCR-007 · SCR-008 · POP-001 · SCR-001 | Cài đặt tài khoản · Quản trị · Thể lệ đổi quà · Đăng xuất | Quản trị chỉ Admin / SA |
| GL-02 | SCR-008 → SCR-013 · SCR-004 | Điều hướng Quản trị · Về Lịch | SCR-011 → 013 chỉ SA |
| SCR-008 | SCR-009 | Thêm quà · Sửa | |
| SCR-009 | SCR-008 | Lưu · Hủy | Hủy khi có thay đổi → DLG-007 (P) |
| SCR-012 | DLG-004 · DLG-005 · DLG-009 | Đặt lại mật khẩu · Cấp / thu quyền · Tắt / bật tài khoản | |
| SCR-014 | SCR-004 hoặc SCR-001 | "Về trang chính" | P |
| SCR-004 ↔ SCR-015 | — | Tab "Lịch Advent" / "Quảng trường"; banner chia sẻ | CHG-021 |
| SCR-015 | SCR-016 | Hòm thư · chip "+1 lượt" · Prompt cây "Viết lời chúc" · thẻ cây trống | Không có nút nổi riêng (D-087) |
| SCR-016 | SCR-015 → SCR-004 | Gửi thành công → thẻ thành công → "Mở quà ở Lịch Advent" | Khi vừa nhận +1 lượt |
| SCR-015 · SCR-017 | DLG-010 | Chạm vật trang trí · "Xem trên cây" | |
| SCR-015 | SCR-017 | Panel Địa điểm "Bộ sưu tập lời chúc" · tab "Lời chúc" (mobile) | |
| SCR-004 | POP-003 | Tự hiện (BR-051 / 052) | 2 trang – CHG-029 |
| POP-003 | SCR-007 | "Đổi tên ngay" | `/profile#ten-hien-thi`, focus ô tên |
| SCR-007 | DLG-011 | "Xem lời mời Premium" / "Đổi ý" | CHG-029; Premium không mở được |
| DLG-011 | SCR-007 | "Xong" · X · Esc · nền tối | PremiumStatus cập nhật |
| SCR-018 | SCR-005 (GiftCard) | "Xem quà" trên thẻ ước của thành viên | GiverBox "Danh tính thật sẽ được công bố vào ngày 25/12" |
| SCR-004 | DLG-012 | Thẻ chuỗi / nút › (desktop) · chip chuỗi (mobile) | CHG-030 |
| SCR-004 | OVL-001 → SCR-005 | 25/12 sau 11:11: ô "Mở bù" · nút "Mở bù quà cuối tuần · còn n" | Chỉ người đủ chuỗi; mỗi ngày cuối tuần đã lỡ 1 lượt |
| SCR-005 | OVL-001 | "Mở bù tiếp · còn n" | Ngày cuối tuần sớm nhất còn lại |

Mọi màn đều có đường quay về Lịch; không có ngõ cụt.
