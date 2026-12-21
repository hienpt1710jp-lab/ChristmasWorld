# Christmas World – R1 Sitemap

| | |
|---|---|
| Phiên bản | 1.2 – 07/12/2026 (CHG-023: route đã dựng đúng như mục 5.2) · 1.1 – 03/12/2026 (CHG-019) · gốc 1.0 – 30/11/2026 (tách từ `DESIGN_DISCOVERY.md` v0.3) |
| Canvas | Trang **2.1 Discovery** |

## 5. Sitemap

```
Christmas World (web LAN)
├── Xác thực – Khách
│   └── SCR-001 Đăng nhập / Tạo tài khoản ─── DLG-001 Quên mật khẩu
│       (SCR-002 Đăng ký và SCR-003 Hoàn thiện hồ sơ: ĐÃ BỎ – CHG-006)
│   POP-001 Thể lệ đổi quà: hiện đè lên mọi trang ở lần đầu mở web (kể cả khi chưa đăng nhập)
│   GL-04 Nhạc nền + nút bật / tắt: mọi màn; ẩn khi chưa có file trong data/music
├── Người tham gia – mọi tài khoản
│   ├── SCR-004 Lịch  [Home]
│   │   ├── POP-002 Popup thông báo – 1 lần / thông báo  [S – CHG-028]
│   │   ├── POP-003 Popup chức năng mới 12/12 (khung POP-002; 2 trang)  [S – CHG-029]
│   │   ├── DLG-012 Chuỗi chăm chỉ  [S – CHG-030]
│   │   ├── SCR-005 Mở quà / Thẻ quà  (OVL-001 hiệu ứng mở hộp)
│   │   ├── SCR-006 Xem lại quà  [M – DQ-06]
│   │   ├── DLG-002 Thông báo ô: Chưa đến / Đã lỡ
│   │   └── DLG-003 Ngày Giáng sinh (25/12)
│   ├── SCR-007 Cài đặt tài khoản: đổi tên · hồ sơ tùy chọn · đặt lại mật khẩu  [S]
│   │   └── DLG-011 Lời mời Premium  [S – CHG-029]
│   ├── SCR-018 Giỏ quà – mọi quà đã nhận  [S – CHG-027] (mở thẻ = SCR-006)
│   └── SCR-015 Quảng trường Giáng sinh  [Phase 2 – CHG-021]
│       ├── SCR-016 Chia sẻ Giáng sinh của bạn (lá thư)
│       ├── DLG-010 Đọc lời chúc (thẻ treo)
│       └── SCR-017 Bộ sưu tập lời chúc
├── Quản trị – Admin + Super Admin
│   ├── SCR-008 Kho quà  [trang đầu khu Quản trị]
│   │   ├── SCR-009 Thêm / sửa quà
│   │   └── DLG-008 Xác nhận xóa quà (chỉ khi chưa ai trúng)
│   └── SCR-010 Câu trả lời  [S]
├── Quản trị – chỉ Super Admin
│   ├── SCR-011 Ai trúng quà gì
│   ├── SCR-012 Người dùng ─── DLG-004 Đặt lại mật khẩu · DLG-005 Cấp / thu quyền [S] · DLG-009 Tắt / bật tài khoản
│   └── SCR-013 Cài đặt – ngày bắt đầu lịch
└── Khác
    ├── SCR-014 Trang lỗi chung  [P]
    └── (R2+) Cây giáng sinh · Gửi thư · Ghép quà 25/12 – chừa chỗ trong điều hướng  (quan hệ với Quảng trường: chờ PO – C-30)
```

Bản trực quan: trang **2.1 Discovery** trên canvas Design.

### 5.1 Mô hình điều hướng (P – chốt chi tiết ở Wireframe)

| Khu vực | Điện thoại (390 / 360) | Tablet (768) | Máy tính (1280 / 1440) |
|---|---|---|---|
| Người tham gia | Thanh trên cùng: logo + avatar; avatar mở bottom sheet (Cài đặt tài khoản · Quản trị · Thể lệ đổi quà · Đăng xuất). R1 chỉ có 1 khu vực nên **không dùng bottom tab bar**; khi R2 thêm Cây giáng sinh / Thư sẽ chuyển thành tab bar 3 mục | Như điện thoại, menu dạng dropdown | Header ngang, menu avatar dạng dropdown; chừa chỗ cho mục điều hướng R2 |
| Quản trị | Thanh trên + nút mở drawer điều hướng; bảng chuyển thành danh sách thẻ | Drawer hoặc tab ngang | Sidebar trái cố định + nội dung; "← Về Lịch" ở đầu sidebar |

**Phase 2 (CHG-021):** thêm tab **Quảng trường** – desktop: tab ở header ("Lịch Advent" · "Quảng trường"); mobile: thanh tab dưới ("Lịch Advent" · "Quảng trường" · "Lời chúc").

### 5.2 Route (đã dựng đúng như bảng này)

| Route | Màn |
|---|---|
| `/login` | SCR-001 (đăng nhập + tạo tài khoản). `/register` và `/onboarding` **không còn** |
| `/` | SCR-004 (SCR-005 / SCR-006 mở dạng overlay, có thể deep link `/?day=08`) |
| `/profile` | SCR-007 (Cài đặt tài khoản). Neo `/profile#ten-hien-thi` = khối Tên của bạn (đích của POP-003 – CHG-029) |
| `/gifts` | SCR-018 Giỏ quà (CHG-027 – chưa code); lối vào: nút giỏ quà trên header + mục menu tài khoản |
| `/plaza` | SCR-015 (SCR-016 / DLG-010 / SCR-017 mở dạng overlay; deep link `/plaza?wish=<id>` – P) |
| `/admin/gifts` · `/admin/gifts/new` · `/admin/gifts/:id` | SCR-008 · SCR-009 |
| `/admin/answers` · `/admin/winners` · `/admin/users` · `/admin/settings` | SCR-010 · SCR-011 · SCR-012 · SCR-013 |
| `/admin/exchange` | SCR-019 Đổi quà (CHG-037; toàn màn hình, ngoài khung Quản trị; lối vào: menu Quản trị "Đổi quà") |

### 5.3 Cập nhật sau Discovery

- SCR-006 Xem lại quà: **Must** (DQ-06).
- DLG-008 Xác nhận xóa quà dưới SCR-008 (DQ-02).
- SCR-011 có cột / bộ lọc "Đã trao" (DQ-01).
- Menu avatar (UI-Menu) là bottom sheet trên mobile, dropdown trên desktop.
- CHG-028: thêm POP-002 Popup thông báo trên SCR-004 (không có route riêng, không có mục xem lại).
- CHG-027: thêm SCR-018 Giỏ quà (`/gifts`), nút giỏ quà trên header và mục "Giỏ quà" đầu menu avatar.
- Khu Quản trị dưới 1280 px dùng thanh trên + drawer (không dùng "tab ngang" ở bảng 5.1) – CHG-023.
- CHG-029: SCR-007 thêm khối Tên của bạn (neo `#ten-hien-thi`) và DLG-011 Lời mời Premium; POP-003 trên SCR-004 (không route riêng); thẻ ước của thành viên hiện trong SCR-005 / SCR-018 (không màn mới). Không cấp SCR-019 / GL-06 / OVL-002.
- CHG-030: SCR-004 thêm thẻ / chip Chuỗi chăm chỉ, ô Mở bù ngày 25/12, banner + nút mở bù và DLG-012; GL-05 thêm câu nhắc chuyên cần. Không route mới, không API route màn mới (chỉ `POST /api/calendar/makeup`).
- CHG-037: thêm SCR-019 Đổi quà (`/admin/exchange`), POP-004 "Số quà của bạn" trên SCR-004 (không route riêng) và nút số quà dưới nút mở quà.
