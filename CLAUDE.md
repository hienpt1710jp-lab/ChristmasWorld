# ChristmasWorld – ghi chú cho Claude

## Change Management (bắt buộc)
Với mọi yêu cầu đổi Business Requirement, Business Rules, UI/UX, Technical Design, Database hoặc API:
1. **Không sửa tài liệu gốc / code ngay.** Ghi Change Request vào `docs/CHANGE_REQUESTS.md` (Change ID `CHG-XXX` duy nhất, số kế tiếp ghi ở cuối file đó).
2. Phân tích Before / After, tài liệu – chức năng – màn hình – thành phần kỹ thuật bị ảnh hưởng, Impact Analysis và rủi ro.
3. Trình bày phương án và **chờ user xác nhận**. Không tự đánh dấu `Approved` / `Implemented` khi chưa có xác nhận tương ứng.
4. Sau khi được duyệt và triển khai xong: đặt CR thành `Implemented`, ghi `docs/CHANGELOG.md`, cập nhật `docs/DECISION_LOG.md` nếu có quyết định mới / đổi quyết định cũ, chỉ sửa **phần tài liệu gốc bị ảnh hưởng** (không viết lại cả tài liệu), rà các tài liệu liên quan không mâu thuẫn.
Việc thuần vận hành (sửa lỗi chính tả, restart server, backup) không cần CR nhưng vẫn ghi CHANGELOG nếu đổi dữ liệu / cấu hình.

## ⚠️ TUYỆT ĐỐI KHÔNG ĐỔI CỔNG
Project luôn chạy với đúng 2 cổng này từ đầu dự án; mọi người đã dùng link theo cổng này:

- **API: 3101** (`PORT=3101` trong `.env`)
- **Web (Vite): 5180** (chạy `npx vite --port 5180 --host`)

Quy tắc:
- Không đổi `PORT` trong `.env`, không đổi cổng Vite, không đổi proxy trong `vite.config.ts`.
- Nếu cổng bị chiếm: tìm và tắt tiến trình đang chiếm, KHÔNG chuyển sang cổng khác.
- Khi restart server phải chạy lại đúng 2 cổng trên, rồi kiểm tra cả `http://localhost:3101/api/auth/me` và `http://localhost:5180/` trả về 200.
- Không chạy `npm run dev` nếu nó làm web lên cổng khác 5180 (cổng 5173 bị WSL/Docker chiếm, 3100 bị app khác chiếm).
