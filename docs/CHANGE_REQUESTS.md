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
| CHG-020 | Đồng bộ tài liệu gốc (Decision Log, Requirements, Tech, README) và phần design còn lại với bản dựng | **Approved** (đã triển khai, chờ xác nhận) | Xem chi tiết bên dưới |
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

## CHG-020 – Đồng bộ tài liệu gốc và phần design còn lại với bản dựng
- Trạng thái: **Approved** (user yêu cầu trực tiếp 07/12/2026: "check lại thay đổi trong branch develop và update tài liệu, design") · Triển khai xong phần tài liệu, **chờ user xác nhận hoàn tất** trước khi chuyển `Implemented`.
- Loại: BR / UI / TECH (chỉ tài liệu)
- Lý do: sau CHG-001 → CHG-019, `DECISION_LOG.md`, `R1_REQUIREMENTS.md`, `tech/*` và `README.md` còn mô tả đăng ký 3 bước, cổng 3100 / 5173, 11 loại quà, 33 test; đồng thời nhiều chỗ bản dựng đã khác spec 1.0 mà chưa ghi lại (FR-029 → FR-032, quy tắc ảnh GIF, ngày bắt đầu lịch, giờ thật, DB trong git).
- Before: `SYSTEM_CHANGE_SPEC.md` mục 10 liệt kê các tài liệu gốc còn mâu thuẫn "chờ duyệt".
- After:
  - `DECISION_LOG.md`: D-060 → D-079 (D-057 → D-059 đã dùng cho CHG-017 / CHG-019); ghi chú lại D-020, D-028, D-029, D-050, D-051; thêm C-24 → C-27 (C-27 = repo lệch môi trường thật của PO).
  - `R1_REQUIREMENTS.md` v1.2: FR đăng nhập / hồ sơ / người dùng, 12 loại quà, FR-029 → FR-032, BR-009, BR-028, BR-029, UC, AC.
  - `tech/TECH_PLAN.md`, `BUILD_GUIDE.md`, `PROGRESS.md`, `README.md`: API đăng nhập, `SIGNUP_OPEN`, migration 0001 / 0002, `seed-luck`, 38 test, quy tắc cổng 3101 / 5180 và PostgreSQL local so với mặc định trong repo, Change Management.
  - `design/*`: chỉ bổ sung phần CHG-019 chưa có (ghi chú bản dựng, deep link `/?day=dd`, GIF, ngày bắt đầu không chọn được ngày đã qua, khối "Giờ máy chủ", nhạc ở `data/music`); không vẽ lại ảnh.
- Ảnh hưởng – tài liệu: các file trên. **Không đổi code, DB, API, cấu hình.**
- Ảnh hưởng – chức năng / màn hình / kỹ thuật: không.
- Impact Analysis & rủi ro:
  - Tài liệu ghi cổng 3101 / 5180 và PostgreSQL local là môi trường của PO, nhưng repo vẫn mặc định 3100 / 5173 / PGlite (**C-27**) – tài liệu ghi rõ cả hai, không sửa cấu hình (đổi cấu hình cần CR riêng; `CLAUDE.md` cấm đổi cổng). **PO chọn "Giữ nguyên" 09/12/2026 (D-080)** → không lập CHG-021, C-27 đóng.
  - Các quyết định D-070 → D-072 và D-076 → D-079 ở trạng thái *Implemented – chờ xác nhận*: nếu user không đồng ý thì phải sửa lại cả code và tài liệu.
- Phương án thay thế: chỉ ghi chú vào `SYSTEM_CHANGE_SPEC.md` mà không sửa tài liệu gốc (bị loại vì gốc vẫn mâu thuẫn).
- Hoàn tác: `git revert` commit tài liệu; bản gốc trước CHG-020 ở commit `5ec90ad`.

**CHG-014** đã gỡ (đổi nhạc nền không ghi log) – số này **không dùng lại**.

Số CHG kế tiếp: **CHG-021**.
