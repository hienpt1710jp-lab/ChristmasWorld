# Christmas World – R1 Design Discovery (Phase 2.1)

| | |
|---|---|
| Phiên bản | **0.3 – Đã xác nhận (30/11) · chuyển Phase 2.2** |
| Ngày | 30/11/2026 |
| Nguồn | `R1_REQUIREMENTS.md` v1.0 (Finalized) · `R1_DESIGN_BRIEF.md` v1.0 · `DECISION_LOG.md` (D-001 → D-056) · `ChristmasWorld_BA_Tracker_v6.xlsx` · ảnh style tham khảo (chat 30/11) |
| Phạm vi | Release 1: Tài khoản · Màn hình Lịch · Quản trị quà online |
| Hạn | Go-live trễ nhất **06/12/2026** (D-026) – còn 6 ngày |
| Bước tiếp theo | Bạn xác nhận Discovery (mục 11) → Phase 2.2 Design Direction |

**Ký hiệu**

- **R** = Required – có trong Requirement / Business Rule đã xác nhận.
- **P** = Proposed – đề xuất của Designer, chỉ áp dụng khi bạn duyệt.
- **A** = Assumption – giả định để thiết kế được; tôi sẽ đi theo nếu bạn không phản đối.
- **M / S** = Must / Should theo Priority Matrix (D-056).

---

## 1. Product Concept

Christmas World là web Giáng sinh **nội bộ** cho dưới 20 đồng nghiệp (D-009, D-010), chạy trên máy chủ trong **mạng LAN** (D-002), từ 01/12 đến 25/12/2026. Mục tiêu duy nhất: **vui vẻ, giải trí** (D-012).

Release 1 là một **lịch Advent kỹ thuật số**: mỗi người tạo tài khoản, rồi mỗi ngày mở đúng một ô để nhận một món quà online bất ngờ (câu đố, meme, voucher, thử thách…). Ban tổ chức nạp và điều tiết kho quà phía sau.

**Vòng lặp cốt lõi cần thiết kế tốt nhất:** *Tò mò mỗi sáng → tìm thấy ô hôm nay ngay → hồi hộp mở hộp → bất ngờ, bật cười → (trả lời / lưu mã) → muốn quay lại ngày mai.*

**Đặc điểm ảnh hưởng trực tiếp đến thiết kế**

| Đặc điểm | Hệ quả thiết kế |
|---|---|
| Dùng chủ yếu trên điện thoại, mỗi ngày 1 lần, phiên rất ngắn (< 1 phút) | Mobile-first; ô hôm nay phải thấy ngay không cần cuộn; ít bước |
| Bỏ lỡ là mất, không ngoại lệ (BR-012) | Trạng thái ô phải rõ, không gây hiểu lầm "lỗi hệ thống" |
| Kết quả cố định (BR-010, BR-018) | Mọi lần vào lại đều hiện đúng quà; không có thao tác "mở lại" |
| Quy mô nhỏ (< 20 người) | Bảng quản trị đơn giản, không cần phân trang phức tạp |
| Chạy LAN, không phụ thuộc CDN (DB-03) | Font, icon, minh họa phải đóng gói cùng web |
| Hạn rất gấp (6 ngày) | Ưu tiên component tái sử dụng; thiết kế màn Must trước |

## 2. Nhóm người dùng & quyền

### 2.1 Nhóm người dùng

| Nhóm | Mô tả | Thiết bị chính | Nhu cầu chính | Nguồn |
|---|---|---|---|---|
| **Khách** (chưa đăng nhập) | Người nhận link web từ ban tổ chức | Điện thoại | Tạo tài khoản nhanh, đăng nhập 1 lần | UC-001, UC-002 |
| **Người tham gia** | Đồng nghiệp đã có tài khoản | Điện thoại (chủ yếu), máy tính | Mở quà hôm nay, trả lời, lưu mã, xem lại | FR-010 → FR-017 |
| **Admin** | Người tham gia + quyền quản trị quà | Máy tính (gợi ý brief) | Nhập / sửa / ẩn quà, xem câu trả lời ẩn danh | D-041, BR-020 |
| **Super Admin** | Người tổ chức (bạn); tài khoản tạo sẵn | Máy tính + điện thoại | Toàn quyền: cài đặt, người dùng, ai trúng gì, trao quà | D-022, ROLE-02 |

Admin và Super Admin **vẫn là người tham gia** (ROLE-01, BR-021): họ dùng chung Màn hình Lịch, chỉ có thêm lối vào khu Quản trị.

### 2.2 Ma trận quyền theo màn hình

| Màn hình | Khách | Người tham gia | Admin | Super Admin |
|---|---|---|---|---|
| SCR-001 Đăng nhập · SCR-002 Đăng ký | ✔ | – | – | – |
| SCR-003 Hoàn thiện hồ sơ lần đầu | – | – | – | ✔ (bắt buộc, 1 lần) |
| SCR-004 → SCR-007 (Lịch, quà, hồ sơ) | – | ✔ | ✔ | ✔ |
| SCR-008 Kho quà · SCR-009 Thêm / sửa quà | – | – | ✔ (mã bị che) | ✔ (thấy đủ mã) |
| SCR-010 Câu trả lời | – | – | ✔ (không kèm tên) | ✔ (kèm tên) |
| SCR-011 Ai trúng quà gì | – | – | ✘ | ✔ |
| SCR-012 Người dùng | – | – | ✘ | ✔ |
| SCR-013 Cài đặt | – | – | ✘ | ✔ |

Nguồn: BR-020, BR-022, BR-024, AC-013, AC-014.

## 3. Design Scope

### 3.1 Trong phạm vi R1

| Nhóm | Nội dung | Ưu tiên |
|---|---|---|
| Xác thực | Đăng nhập, đăng ký 3 bước, quên mật khẩu (thông tin), hoàn thiện hồ sơ Super Admin | M |
| Lịch | 25 ô 01 → 25/12 với 6 trạng thái; mở quà; hiệu ứng mở hộp; 11 biến thể thẻ quà; ô trả lời | M |
| Người tham gia | Xem lại quà đã mở · Hồ sơ (sửa hồ sơ, đổi mật khẩu) | S |
| Quản trị quà | Kho quà, thêm / sửa quà theo loại, trọng số + % ước tính, ẩn / hiện, cách trao + danh sách mã | M |
| Quản trị Super Admin | Ai trúng quà gì + lọc trao tận tay · Người dùng (đặt lại mật khẩu – M, cấp / thu quyền – S) · Cài đặt ngày bắt đầu | M / S |
| Thống kê & câu trả lời | Cột đã phát / còn lại · Màn Câu trả lời | S |
| Trạng thái chung | Loading, Empty, Error, Success cho mọi màn; lỗi kết nối; toast | M |
| Design System | Tokens, components, motion, responsive 1440 / 1280 / 768 / 390 / 360 | M |

### 3.2 Ngoài phạm vi R1 (không thiết kế)

- **Release sau:** Cây giáng sinh, Gửi thư / chat ẩn danh, Bầu trời sao, Ghép quà 11:11, Quả cầu ký ức, Time Capsule, xuất ảnh / chia sẻ.
- **Won't Have:** khóa / xóa tài khoản, mở bù ngày lỡ, mở lại ngày máy chủ lỗi, đánh dấu ngày nghỉ, màn quản lý tag.
- **Không có trong Requirement nên không tự thêm:** Admin Dashboard tổng quan (khu Quản trị mở thẳng vào Kho quà), thông báo đẩy, trang liên hệ, mạng xã hội.
- **Bổ sung đã được bạn duyệt (30/11):** đánh dấu "Đã trao" (DQ-01), xóa quà chưa ai trúng (DQ-02), đếm ngược tới 11:11 ngày 25/12 (DQ-04), Xem lại quà nâng lên Must (DQ-06) – xem mục 8.0.

Design System và điều hướng sẽ chừa chỗ cho các khu vực R2 / R3 để không phải làm lại (theo gợi ý brief).

### 3.3 Phân tích ảnh style tham khảo

| Học theo | Không mang vào |
|---|---|
| Minh họa phẳng (flat vector) nhiều lớp: núi, rừng thông, đồi tuyết – tạo chiều sâu mà vẫn gọn | Chữ "Happy New Year 2023", năm sai |
| Bảng màu xanh đêm → xanh băng + trắng tuyết; đỏ / vàng chỉ làm điểm nhấn nhỏ (quà, ngôi sao) – đúng tinh thần "không lạm dụng đỏ / xanh lá" | Hàng icon mạng xã hội (web chỉ chạy LAN – C-3) |
| Tiêu đề chữ viết tay (script) tạo cảm xúc lễ hội | Biển "CONTACT" (không có trang liên hệ trong Requirement) |
| Vật trang trí treo (quả châu) làm khung cho con số – ý tưởng hay cho ô lịch và cho đồng hồ đếm ngược tới 11:11 ngày 25/12 (đã duyệt – DQ-04) | |
| Viền tuyết phía trên, bông tuyết rải rác – không khí rõ mà không rối | Chữ trắng đặt trên vùng xanh nhạt của núi (độ tương phản thấp) |

**Rủi ro khi đi theo ảnh này:**

- Font script chỉ dùng cho tiêu đề ngắn; phải kiểm tra dấu tiếng Việt (ơ, ư, ạ, ễ…) và đóng gói offline.
- Minh họa toàn màn hình nặng trên điện thoại tầm trung (DB-05) → dùng SVG tối ưu, ít lớp chuyển động.
- Bố cục "landing page" một màn hình không chứa nổi 25 ô trên điện thoại 360px → cảnh minh họa nên là phông nền / khung, lưới ô là cấu trúc chính.

Ảnh tham khảo sẽ là đầu vào chính cho một trong các hướng ở Phase 2.2.

## 4. Screen Inventory

Tôi dùng mã **SCR-xxx** theo yêu cầu của bạn và giữ mã của brief (S-xx, A-xx) ở cột riêng để đối chiếu.

### 4.1 Màn hình

| Screen ID | Màn hình | Mã brief | Dạng | Ai dùng | Ưu tiên | Requirement | Trạng thái / biến thể cần thiết kế |
|---|---|---|---|---|---|---|---|
| SCR-001 | Đăng nhập | S-02 | Page | Khách | M | FR-003, FR-004, UC-002 | Mặc định · Đang gửi · Lỗi chung "Sai tên đăng nhập hoặc mật khẩu" · Lỗi kết nối |
| SCR-002 | Đăng ký (3 bước: Tài khoản → Ảnh → Sở thích) | S-01 | Page – stepper | Khách | M | FR-001, FR-002, UC-001, BR-001 → BR-003, BR-005 → BR-007 | Từng bước · Lỗi E1 – E4 tại ô · Đang tải ảnh / xem trước ảnh đã cắt vuông · Đã chọn 5 tag (tag còn lại mờ) · Đang tạo · Thành công |
| SCR-003 | Hoàn thiện hồ sơ lần đầu | S-03 | Page – cổng bắt buộc | Super Admin | M | BR-008, ROLE-02 | Dùng lại form hồ sơ: **tên hiển thị + ảnh + sở thích** · Lỗi · Thành công |
| SCR-004 | Màn hình Lịch (Home) | S-04 | Page | Mọi tài khoản | M | FR-010, FR-011, FR-014, FR-016, BR-010 → BR-012, BR-025, BR-028 | 6 trạng thái ô · Đếm ngược tới 11:11 ngày 25/12 (DQ-04) · Loading · Lỗi tải · Chưa đặt ngày bắt đầu (A) · Sau 25/12 |
| SCR-005 | Mở quà / Thẻ quà | S-05 | Overlay (toàn màn hình trên mobile, modal trên desktop) | Mọi tài khoản | M | FR-011, FR-013, FR-015, FR-017, UC-004, UC-007, BR-016, BR-018, BR-022, BR-026, BR-027 | Đang mở (hiệu ứng, bỏ qua được) · **11 biến thể thẻ** · Ô trả lời: chưa trả lời / đã lưu / đã khóa · Đã sao chép mã · Lỗi mở quà + Thử lại |
| SCR-006 | Xem lại quà đã mở | S-06 | Overlay (dùng lại SCR-005) | Mọi tài khoản | **M** (nâng từ S – DQ-06) | FR-012, BR-019, BR-023 | Không hiệu ứng · Nội dung lúc trúng · Ô trả lời sửa được / đã khóa |
| SCR-007 | Hồ sơ cá nhân: Sửa hồ sơ · Đổi mật khẩu | S-07 | Page – 2 phần | Mọi tài khoản | S | FR-005, FR-009, UC-009 | Lỗi validate · Sai mật khẩu hiện tại · Lưu thành công |
| SCR-008 | Kho quà online | A-01 | Page – bảng / danh sách | Admin, SA | M (cột đã phát / còn lại: S) | FR-020 → FR-023, BR-016, BR-017 | Empty (chưa có quà) · Loading · Banner kho hết · Badge Đang hiện / Đã ẩn / Hết · Xóa chỉ khi chưa ai trúng (DQ-02) · Lỗi |
| SCR-009 | Thêm / sửa quà | A-02 | Page (P: drawer trên desktop) | Admin, SA | M | FR-020, FR-021, FR-026, UC-005, BR-017, BR-019, BR-022, BR-026 | Trường đổi theo loại quà · Hiện mã / Trao tận tay · Mã che (Admin) / đầy đủ (SA) · Lỗi E1 – E3 · Đang lưu · Đã lưu |
| SCR-010 | Câu trả lời | A-06 | Page | Admin, SA | S | FR-027, UC-008, BR-024 | Kèm tên (SA) / ẩn tên (Admin) · Empty · Loading |
| SCR-011 | Ai trúng quà gì | A-03 | Page | SA | M | FR-024, BR-022 | Danh sách theo ngày · Lọc "Trao tận tay" + "Chưa trao" · Ô đánh dấu "Đã trao" (DQ-01, S) · Empty · Loading |
| SCR-012 | Người dùng | A-04 | Page | SA | M (đặt lại mật khẩu) · S (cấp / thu quyền) | FR-006, FR-008, UC-003, UC-006 | Danh sách · Tìm kiếm · Không có kết quả |
| SCR-013 | Cài đặt | A-05 | Page | SA | M | FR-028, BR-028 | Chưa đặt · Đã đặt · Đổi ngày (xác nhận) · Lỗi |
| SCR-014 | Trang lỗi chung: 404 · Không có quyền · Mất kết nối máy chủ | – | Page | Mọi người | **P** | NFR-001, BR-020 (gián tiếp) | 3 biến thể, luôn có nút quay về |

### 4.2 Dialog, overlay, phản hồi

| ID | Tên | Thuộc màn | Dạng | Ưu tiên | Requirement |
|---|---|---|---|---|---|
| DLG-001 | Quên mật khẩu – "Liên hệ ban tổ chức để đặt lại mật khẩu" | SCR-001 | Dialog / bottom sheet | M | UC-002 A1 |
| DLG-002 | Thông báo ô: "Mở vào ngày dd/mm" · "Đã lỡ" | SCR-004 | Popover cạnh ô (mobile: toast) | M | UC-004 E1, E2 |
| DLG-003 | Ngày Giáng sinh – ô 25/12, "Ghép quà lúc 11:11" | SCR-004 | Dialog | M | FR-016, AC-007 |
| OVL-001 | Hiệu ứng mở hộp quà (1 – 2 giây, chạm để bỏ qua) | SCR-005 | Overlay | M | UC-004 bước 4 |
| DLG-004 | Đặt lại mật khẩu – nhập mật khẩu tạm | SCR-012 | Dialog | M | FR-006, UC-003 |
| DLG-005 | Cấp / thu quyền Admin – xác nhận | SCR-012 | Dialog | S (bước xác nhận: P) | FR-008, UC-006 |
| DLG-006 | Xác nhận đổi ngày bắt đầu lịch | SCR-013 | Dialog | P | FR-028 |
| DLG-007 | Rời trang khi form chưa lưu | SCR-002, SCR-007, SCR-009 | Dialog | P | – |
| DLG-008 | Xác nhận xóa quà (chỉ khi chưa ai trúng) | SCR-008 | Dialog | M (DQ-02) | FR-022 |
| CMP-TOAST | Toast: Đã lưu · Đã sao chép mã · Lỗi kết nối… | Toàn cục | Toast | M | – |
| CMP-BANNER | Banner "Kho quà đã hết – mọi người đang nhận ‘Chúc may mắn lần sau’" | SCR-008 | Banner | M | BR-016 |

### 4.3 Thành phần toàn cục

| ID | Thành phần | Mô tả |
|---|---|---|
| GL-01 | Header người tham gia | Logo "Christmas World" (→ Lịch) · ảnh + tên hiển thị · menu: Hồ sơ · Quản trị (chỉ Admin / SA) · Đăng xuất |
| GL-02 | Khung Quản trị | Điều hướng riêng: Kho quà · Câu trả lời · (chỉ SA) Ai trúng quà gì · Người dùng · Cài đặt · "← Về Lịch" |
| GL-03 | Hết phiên / mất đăng nhập | Quay về SCR-001, sau khi đăng nhập trở lại đúng trang trước đó (P) |

### 4.4 Màn hình có điều kiện hiển thị

| Màn / thành phần | Điều kiện | Nguồn |
|---|---|---|
| SCR-003 | Chỉ Super Admin, khi hồ sơ chưa đủ tên / ảnh / sở thích; chưa xong thì không vào được màn khác | BR-008 |
| Mục "Quản trị" trong menu | Vai trò Admin hoặc Super Admin | ROLE-01 |
| SCR-011, SCR-012, SCR-013 | Chỉ Super Admin; Admin vào bằng URL → SCR-014 "Không có quyền" | BR-020, AC-014 |
| Mã voucher trong SCR-009 / SCR-011 | Admin: `****1234` sau khi lưu · SA: đầy đủ | BR-022 |
| Cột tên trong SCR-010 | Chỉ Super Admin | BR-024 |
| Trạng thái từng ô SCR-004 | Theo ngày hiện tại (UTC+7), ngày bắt đầu lịch, lịch sử mở của người dùng | FR-010, BR-011, BR-028 |
| Biến thể thẻ SCR-005 | Theo loại quà, cách trao, trạng thái câu trả lời, ngày (sau 25/12 khóa trả lời) | FR-013, BR-023 |
| Nút "Cấp / thu quyền Admin" | Ẩn khi FR-008 (S) chưa phát hành | D-056 |
| Ô "Đã mở" của ngày trước | Luôn mở SCR-006 (FR-012 nâng lên Must) | DQ-06 |
| Nút "Xóa" quà | Bật khi số đã phát = 0; khi đã có người trúng: vô hiệu + giải thích "chỉ ẩn được" | FR-022, DQ-02 |
| Đồng hồ đếm ngược | Đến 11:11 ngày 25/12; sau thời điểm đó hiển thị theo R3 (xem A ở mục 8.4) | DQ-04 |
| Banner kho hết (SCR-008) | Không còn quà hợp lệ nào trong random | BR-016 |

## 5. Sitemap

```
Christmas World (web LAN)
├── Xác thực – Khách
│   ├── SCR-001 Đăng nhập ─── DLG-001 Quên mật khẩu
│   ├── SCR-002 Đăng ký (Tài khoản → Ảnh → Sở thích)
│   └── SCR-003 Hoàn thiện hồ sơ lần đầu  [chỉ Super Admin]
├── Người tham gia – mọi tài khoản
│   ├── SCR-004 Lịch  [Home]
│   │   ├── SCR-005 Mở quà / Thẻ quà  (OVL-001 hiệu ứng mở hộp)
│   │   ├── SCR-006 Xem lại quà  [M – DQ-06]
│   │   ├── DLG-002 Thông báo ô: Chưa đến / Đã lỡ
│   │   └── DLG-003 Ngày Giáng sinh (25/12)
│   └── SCR-007 Hồ sơ: sửa hồ sơ · đổi mật khẩu  [S]
├── Quản trị – Admin + Super Admin
│   ├── SCR-008 Kho quà  [trang đầu khu Quản trị]
│   │   ├── SCR-009 Thêm / sửa quà
│   │   └── DLG-008 Xác nhận xóa quà (chỉ khi chưa ai trúng)
│   └── SCR-010 Câu trả lời  [S]
├── Quản trị – chỉ Super Admin
│   ├── SCR-011 Ai trúng quà gì
│   ├── SCR-012 Người dùng ─── DLG-004 Đặt lại mật khẩu · DLG-005 Cấp / thu quyền [S]
│   └── SCR-013 Cài đặt – ngày bắt đầu lịch
└── Khác
    ├── SCR-014 Trang lỗi chung  [P]
    └── (R2+) Cây giáng sinh · Gửi thư · Ghép quà 25/12 – chừa chỗ trong điều hướng
```

Bản trực quan: trang **2.1 Discovery** trên canvas Design.

### 5.1 Mô hình điều hướng (P – chốt chi tiết ở Wireframe)

| Khu vực | Điện thoại (390 / 360) | Tablet (768) | Máy tính (1280 / 1440) |
|---|---|---|---|
| Người tham gia | Thanh trên cùng: logo + avatar; avatar mở bottom sheet (Hồ sơ · Quản trị · Đăng xuất). R1 chỉ có 1 khu vực nên **không dùng bottom tab bar**; khi R2 thêm Cây giáng sinh / Thư sẽ chuyển thành tab bar 3 mục | Như điện thoại, menu dạng dropdown | Header ngang, menu avatar dạng dropdown; chừa chỗ cho mục điều hướng R2 |
| Quản trị | Thanh trên + nút mở drawer điều hướng; bảng chuyển thành danh sách thẻ | Drawer hoặc tab ngang | Sidebar trái cố định + nội dung; "← Về Lịch" ở đầu sidebar |

### 5.2 Gợi ý route cho Developer (P)

| Route | Màn |
|---|---|
| `/login` · `/register` · `/onboarding` | SCR-001 · SCR-002 · SCR-003 |
| `/` | SCR-004 (SCR-005 / SCR-006 mở dạng overlay, có thể deep link `/?day=08`) |
| `/profile` | SCR-007 |
| `/admin/gifts` · `/admin/gifts/new` · `/admin/gifts/:id` | SCR-008 · SCR-009 |
| `/admin/answers` · `/admin/winners` · `/admin/users` · `/admin/settings` | SCR-010 · SCR-011 · SCR-012 · SCR-013 |

## 6. User Flow sơ bộ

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

## 8. Requirement chưa đủ để thiết kế · mâu thuẫn · phụ thuộc

### 8.0 Quyết định đã chốt (30/11/2026)

| ID | Quyết định | Ảnh hưởng thiết kế | Việc BA cần cập nhật |
|---|---|---|---|
| DQ-01 | Thêm đánh dấu **"Đã trao"** cho quà trao tận tay – mức **Should** | SCR-011: cột / checkbox "Đã trao", bộ lọc "Chưa trao" | Thêm FR mới (gợi ý FR-029) + trạng thái "Chưa trao → Đã trao" vào mục 8 State Transitions |
| DQ-02 | **Có nút Xóa** quà, chỉ khi chưa ai trúng, có xác nhận | SCR-008 + DLG-008 | Làm rõ FR-022 / UC-005 |
| DQ-04 | **Đếm ngược tới 11:11 ngày 25/12** trên Màn hình Lịch (chỉ hiển thị) | SCR-004: thêm khối đếm ngược; gắn với ô 25/12 | Thêm vào FR-010 / FR-016 hoặc ghi nhận là UI enhancement |
| DQ-06 | **FR-012 Xem lại quà nâng lên Must** | SCR-006 thiết kế và phát hành cùng SCR-005 | Cập nhật Priority Matrix (mục 13) + Decision Log |
| DQ-03 | Nhật ký quản trị **chỉ lưu**, không có màn xem ở R1 | Không thêm màn | – |
| DQ-05 | Ngày bắt đầu lịch chọn trong 01 → 24/12; **chỉ đổi được khi ngày đang đặt chưa tới**, sau đó khóa; chưa đặt → mọi ô "Chưa đến" + dòng "Lịch sắp bắt đầu" | SCR-013 + DLG-006; trạng thái "chưa đặt" ở SCR-004 | Làm rõ FR-028 |

DQ-03, DQ-05: tự chốt theo đề xuất (30/11) vì quá 1 phút không có phản hồi – theo hướng dẫn của bạn.

### 8.1 Cần bạn quyết định – ảnh hưởng phạm vi hoặc số màn hình

| ID | Vấn đề | Lựa chọn | Đề xuất của tôi |
|---|---|---|---|
| ✔ DQ-01 | FR-024 nói "lọc được các quà trao tận tay **cần trao**", nhưng không có trạng thái "Đã trao" (mục 8 State Transitions). Không có trạng thái thì bộ lọc chỉ cho ra *mọi* quà trao tận tay, không biết món nào đã trao | (a) Chỉ lọc theo cách trao – đúng Requirement hiện tại · (b) Thêm ô đánh dấu "Đã trao" cho Super Admin – là chức năng mới, cần BA bổ sung | (b), mức Should: 1 checkbox mỗi dòng, ít công nhưng giúp bạn không trao trùng / sót |
| ✔ DQ-02 | FR-022 "quà đã có người trúng thì chỉ ẩn, **không xóa**" ngụ ý quà chưa ai trúng thì xóa được; nhưng brief (A-01) chỉ có Sửa và Ẩn / Hiện | (a) Có nút Xóa, chỉ khi chưa ai trúng, kèm xác nhận · (b) Không có xóa – chỉ ẩn | (a) – dọn được quà nhập nhầm; nút Xóa bị vô hiệu kèm giải thích khi đã có người trúng |
| ✔ DQ-03 | DATA-01 Nhật ký quản trị (S) chỉ yêu cầu **lưu**, không nói có màn xem hay không | (a) Chỉ lưu, không có UI ở R1 · (b) Thêm màn "Nhật ký" cho Super Admin | (a) – kịp go-live; dữ liệu vẫn đủ để thêm màn sau |
| ✔ DQ-04 | Ảnh tham khảo có **đồng hồ đếm ngược**, Requirement không có | (a) Không có · (b) Đếm ngược tới lần mở quà kế tiếp (00:00) khi hôm nay đã mở · (c) Đếm ngược tới 11:11 ngày 25/12 | (b) – thuần hiển thị, không đổi nghiệp vụ, tạo lý do quay lại mỗi ngày |
| ✔ DQ-05 | FR-028 chưa có quy tắc: chọn được ngày nào (01 → 24/12?), **đổi được sau khi lịch đã bắt đầu không**, và lịch hiển thị gì khi chưa đặt ngày | — | Cho chọn 01 → 24/12; chỉ đổi được khi ngày đang đặt chưa tới, sau đó khóa; chưa đặt → mọi ô "Chưa đến" + dòng "Lịch sắp bắt đầu" |
| ✔ DQ-06 | **Phụ thuộc chéo ưu tiên:** BR-023 / FR-015 (Must) cho sửa câu trả lời đến hết 25/12, nhưng muốn mở lại quà ngày trước để sửa thì cần FR-012 Xem lại quà (Should). Tương tự mã voucher: nếu chưa có FR-012, đóng thẻ là mất đường xem lại mã | (a) Giữ ưu tiên; khi FR-012 chưa có thì ô "Đã mở" ngày trước chỉ báo "Bạn đã mở quà ngày này" · (b) Nâng FR-012 lên Must | Thiết kế SCR-006 ngay vì chỉ dùng lại thẻ của SCR-005 (gần như không tốn thêm công); việc phát hành cùng FR-015 do bạn quyết |

### 8.2 Thiếu quy tắc chi tiết – tôi đề xuất giá trị, bạn chỉ cần xác nhận

| ID | Thiếu | Giá trị đề xuất (A) |
|---|---|---|
| DQ-07 | Định dạng tên đăng nhập, độ dài các trường | Tên đăng nhập 3 – 30 ký tự: chữ không dấu, số, `.` `_`; tên hiển thị 1 – 30 ký tự (có dấu); mô tả sở thích ≤ 200; câu trả lời ≤ 500 |
| DQ-08 | Trường bắt buộc theo từng loại quà (UC-005 E1 nói "theo loại" nhưng chưa liệt kê) | Tiêu đề bắt buộc với mọi loại · Chuyện hài / Câu đố / Thử thách / Thật lòng / Làm theo ý mình / Chúc may mắn: nội dung bắt buộc · Ảnh meme: ảnh bắt buộc · Link / Bài hát: URL bắt buộc · Voucher / Thẻ điện thoại: cách trao bắt buộc; nếu hiện mã thì ≥ 1 mã |
| DQ-09 | "Tiêu đề" quà hiển thị cho người trúng hay chỉ để admin nhận biết | Hiển thị trên thẻ quà (admin tự đặt sao cho không lộ đáp án) |
| DQ-10 | Ảnh quà (meme): định dạng, dung lượng | Như ảnh đại diện: JPG / PNG ≤ 5 MB, không cắt vuông. GIF động chưa hỗ trợ |
| DQ-11 | Danh sách mã: xử lý mã trùng, mã nhập sai | Tự bỏ dòng trống và báo mã trùng trước khi lưu; R1 chỉ **thêm** mã (mã chưa cấp nhập sai → ẩn quà, tạo quà mới). Nếu bạn muốn xóa mã chưa cấp, đó là chức năng mới |
| DQ-12 | BR-016 "báo cho admin" – qua kênh nào | Banner trên SCR-008 + chấm báo trên mục "Quản trị" trong menu (không có email / thông báo đẩy) |
| DQ-13 | Câu đố có đáp án không | Không có trường đáp án ở R1 (đúng Requirement). Nếu muốn hé lộ đáp án là chức năng mới |
| DQ-14 | Thẻ "làm theo ý mình" có luồng sử dụng không | Chỉ hiển thị thẻ (thiết kế "xịn" hơn vì hiếm); người trúng tự dùng ngoài đời |

### 8.3 Điểm không nhất quán – đã xử lý theo thứ tự ưu tiên nguồn (bạn chỉ cần biết)

| Điểm | Xử lý |
|---|---|
| Brief: S-03 "dùng lại bước Ảnh + Sở thích"; BR-008: hoàn thiện **tên, ảnh, sở thích** | Theo BR-008 – SCR-003 có cả tên hiển thị |
| D-052: ô trước go-live "xám giống ngày đã qua"; DB-06: "trạng thái ô không chỉ phân biệt bằng màu" | Theo D-052 – hai trạng thái giống nhau về hình (cố ý); phân biệt bằng hành vi bấm và nhãn cho trình đọc màn hình. P: một dòng chú thích dưới lịch "Ô xám: ngày đã qua" |
| FR-013 liệt kê 7 nhóm hiển thị; D-020 / brief liệt kê 11 loại | Form admin dùng 11 loại theo D-020 (voucher và thẻ điện thoại tách riêng, mỗi loại có 2 cách trao); thẻ quà có 11 biến thể theo brief |
| Brief: 3 breakpoint (390 / 768 / 1440); prompt Phase 2: 5 breakpoint | Theo prompt Phase 2 (bao trùm brief): 1440 · 1280 · 768 · 390 · 360 |
| Prompt ví dụ có "Gift Pool", "Gift Matching", "Admin Dashboard" | Không có trong R1 (Gift Pool / ghép quà thuộc R2 – R3; Dashboard không có trong Requirement) → không thiết kế |

### 8.4 Giả định thiết kế khác (A)

- Ảnh đại diện tự cắt vuông ở giữa; chỉ xem trước kết quả, không có công cụ cắt thủ công (BR-006).
- Không có ô "Ghi nhớ đăng nhập" – luôn ghi nhớ (FR-004, gợi ý brief).
- Super Admin không bị buộc đổi mật khẩu mặc định (không có trong Requirement).
- % ước tính ở SCR-008 tính trên toàn kho đang hiện; có chú thích "thực tế có thể khác với từng người" (BR-015, BR-017).
- Sau 25/12: web vẫn mở, chỉ xem; ô trả lời khóa.
- "Liên hệ ban tổ chức" là câu chung, không hiển thị tên / số điện thoại cụ thể.
- Quà link / bài hát mở tab mới; cần Internet trên máy người dùng (DB-04).
- Đếm ngược (DQ-04) chạy theo giờ máy chủ UTC+7, không theo giờ máy người dùng. Khi về 0 lúc 11:11 ngày 25/12: hiện "Đến giờ ghép quà!" cho tới khi R3 gắn kết quả vào ô 25/12. **Rủi ro:** nếu R3 chưa kịp, đồng hồ về 0 mà không có gì xảy ra – cần R3 đúng hạn.

## 9. Phản biện UX

1. **Ô hôm nay phải luôn tìm thấy ngay.** Brief gợi ý trên máy tính đặt các ô trong một "không gian Giáng sinh". Đẹp nhưng dễ biến việc tìm ô thành trò chơi tìm đồ. Tôi đề xuất lưới ô là cấu trúc chính ở mọi kích thước, cảnh minh họa làm nền / khung – sẽ trình bày cụ thể ở Phase 2.2.
2. **Ô trước go-live bấm không phản hồi** (AC-006) dễ bị hiểu là web lỗi. Tôi giữ đúng AC, chỉ thêm chú thích nhỏ dưới lịch (P).
3. **Mã voucher:** với FR-012 đã là Must, người trúng luôn xem lại được mã; vẫn giữ nút Sao chép và lời nhắc lưu mã cho chắc chắn.
4. **Đăng ký 6 trường + ảnh + tag là dài nhất trong cả sản phẩm** – nơi dễ bỏ cuộc nhất trước ngày go-live (G-04 yêu cầu 100% đăng nhập được). Stepper 3 bước, kiểm tra lỗi ngay tại bước, giữ dữ liệu khi lỗi.
5. **Trọng số khó hiểu với admin không chuyên.** Hiện song song "trọng số 3 · ≈ 75%" và cập nhật % khi gõ, thay vì chỉ một con số.
6. **Rủi ro tiến độ:** 7 phase, mỗi phase chờ xác nhận, trong khi hạn go-live còn 6 ngày. Đề xuất: Phase 2.2 làm Direction trên **màn Lịch + thẻ quà** (như brief bước 1); sau khi chốt, gộp Wireframe + UI cho các màn **Must** trước, màn Should đi sau.

## 10. Đối chiếu Requirement → Màn hình

| Requirement | Màn hình | | Requirement | Màn hình |
|---|---|---|---|---|
| FR-001, FR-002 | SCR-002 (FR-002 cả SCR-003, SCR-007) | | FR-017 | SCR-005, SCR-006 |
| FR-003 | SCR-001, GL-01 (Đăng xuất) | | FR-020, FR-021 | SCR-009 (% ở SCR-008) |
| FR-004 | Hành vi phiên – không có UI | | FR-022 | SCR-008 |
| FR-005 | SCR-007 | | FR-023 | SCR-008 (cột) |
| FR-006 | SCR-012 + DLG-004 | | FR-024 | SCR-011 |
| FR-008 | SCR-012 + DLG-005 | | FR-026 | SCR-009 |
| FR-009 | SCR-007 | | FR-027 | SCR-010 |
| FR-010, FR-014 | SCR-004 | | FR-028 | SCR-013 |
| FR-011 | SCR-004 → OVL-001 → SCR-005 | | BR-008 | SCR-003 |
| FR-012 | SCR-006 | | BR-016 | CMP-BANNER + thẻ "Chúc may mắn" |
| FR-013, FR-015 | SCR-005, SCR-006 | | UC-002 A1 | DLG-001 |
| FR-016 | SCR-004 + DLG-003 | | DATA-01 | Không có UI – chờ DQ-03 |
| DQ-01 (FR mới – S) | SCR-011 | | DQ-04 (đếm ngược) | SCR-004 |

Tất cả FR Must / Should đều có màn hình hoặc hành vi tương ứng; FR-007, FR-025 là Won't Have.

## 11. Bước tiếp theo

1. Bạn xác nhận: Product Concept, Design Scope, Screen Inventory (14 màn + 9 dialog / overlay), Sitemap, User Flow.
2. Phản hồi nếu không đồng ý đề xuất cho **DQ-03, DQ-05** (mục 8.1) hoặc giá trị nào ở mục 8.2 / 8.4.
3. BA cập nhật `R1_REQUIREMENTS.md` / `DECISION_LOG.md` theo mục 8.0 (tôi không tự sửa tài liệu BA).
4. Sau khi xác nhận: Phase 2.2 – 2 – 3 hướng thiết kế (một hướng phát triển từ ảnh tham khảo), thể hiện trên màn Lịch + thẻ quà ở 390 px; tách tài liệu này thành `DESIGN_OVERVIEW.md`, `SITEMAP.md`, `USER_FLOW.md`.
