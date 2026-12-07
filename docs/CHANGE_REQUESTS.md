# Christmas World – Change Requests

Mọi thay đổi liên quan **Business Requirement, Business Rules, UI/UX Design, Technical Design, Database hoặc API** phải đi qua file này **trước khi sửa tài liệu gốc hoặc code**.

## Quy trình
1. **Ghi nhận** Change Request mới ở cuối file này, Change ID `CHG-XXX` duy nhất (tăng dần, không dùng lại), trạng thái `Proposed`.
2. **Phân tích**: Before / After; tài liệu, chức năng, màn hình, thành phần kỹ thuật bị ảnh hưởng; Impact Analysis và rủi ro.
3. **Trình bày phương án và chờ user xác nhận** → `Approved` (hoặc `Rejected`). Chỉ user mới được duyệt.
4. **Triển khai** → khi thực sự hoàn tất (code + kiểm thử + tài liệu) và user xác nhận → `Implemented`.
5. Sau khi triển khai: ghi `CHANGELOG.md`; cập nhật `DECISION_LOG.md` nếu có quyết định mới / đổi quyết định cũ; chỉ sửa **phần tài liệu gốc bị ảnh hưởng**, kiểm tra các tài liệu liên quan không mâu thuẫn nhau.

Trạng thái: `Proposed` → `Approved` → `Implemented` · hoặc `Rejected` · `Withdrawn`. Không được ghi `Approved` / `Implemented` nếu chưa có xác nhận tương ứng của user.

## Mẫu

```
## CHG-XXX – Tiêu đề ngắn
- Trạng thái: Proposed | Ngày đề xuất: dd/mm/yyyy | Người yêu cầu: …
- Loại: BR / UI / TECH / DB / API
- Lý do / yêu cầu:
- Before:
- After:
- Ảnh hưởng – tài liệu:
- Ảnh hưởng – chức năng / màn hình:
- Ảnh hưởng – kỹ thuật (code, DB, API, dữ liệu):
- Impact Analysis & rủi ro:
- Phương án (và phương án thay thế nếu có):
- Xác nhận của user: (chưa có)
- Kế hoạch kiểm thử / hoàn tác:
```

## Danh mục

| ID | Tiêu đề | Trạng thái | Ghi chú |
|---|---|---|---|
| CHG-019 | Đồng bộ tài liệu thiết kế UI/UX | **Approved** (đã triển khai, chờ xác nhận) | Xem chi tiết bên dưới |
| CHG-001 → CHG-018 | Các thay đổi 01–03/12/2026 (xem `CHANGELOG.md`) | **Chờ xác nhận hồi tố** | Triển khai theo yêu cầu trực tiếp của user trước khi có quy trình này; chưa có Change Request chi tiết. Khi user xác nhận sẽ chuyển sang `Implemented`. |

## Chi tiết Change Request

## CHG-019 – Đồng bộ tài liệu thiết kế UI/UX với thiết kế mới nhất
- Trạng thái: **Approved** (user yêu cầu trực tiếp 03/12/2026) · Triển khai xong phần tài liệu, **chờ user xác nhận hoàn tất** trước khi chuyển `Implemented`.
- Loại: UI/UX Design (tài liệu)
- Lý do: Design documents phải phản ánh thiết kế mới nhất đã duyệt; không dùng design cũ đã bị thay thế làm căn cứ triển khai.
- Before: `docs/design/*` còn mô tả Đăng ký 3 bước, Onboarding, POP-001 sau đăng nhập, Hồ sơ có tên hiển thị, 11 loại quà…
- After: cập nhật phần bị ảnh hưởng của `SCREEN_SPECIFICATION`, `USER_FLOW`, `SITEMAP`, `COMPONENT_SPECIFICATION`, `ui-reference/README`; đánh dấu file thiết kế cũ là **Superseded**; thêm ảnh thiết kế mới `ui-reference/screens-r1.1/` chụp từ bản chạy thật; `SYSTEM_CHANGE_SPEC.md` ghi nội dung, lý do, phạm vi từng đợt.
- Ảnh hưởng: chỉ tài liệu; không đổi code, DB, API.
- Rủi ro: ảnh chụp là trạng thái app lúc 03/12; wireframe (`WF-*`) và HTML canvas cũ không được vẽ lại.
- Hoàn tác: các file cũ được giữ nguyên, chỉ gắn nhãn Superseded.

**CHG-014** đã gỡ (đổi nhạc nền không ghi log) – số này **không dùng lại**.

Số CHG kế tiếp: **CHG-020**.
