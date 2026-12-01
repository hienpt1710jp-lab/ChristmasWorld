# Christmas World – R1 Sitemap

| | |
|---|---|
| Phiên bản | 1.0 – 30/11/2026 (tách từ `DESIGN_DISCOVERY.md` v0.3) |
| Canvas | Trang **2.1 Discovery** |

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

### 5.3 Cập nhật sau Discovery

- SCR-006 Xem lại quà: **Must** (DQ-06).
- DLG-008 Xác nhận xóa quà dưới SCR-008 (DQ-02).
- SCR-011 có cột / bộ lọc "Đã trao" (DQ-01).
- Menu avatar (UI-Menu) là bottom sheet trên mobile, dropdown trên desktop.
