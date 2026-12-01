# Christmas World – Tiến độ phát triển (cho phiên làm việc kế tiếp)

> File này để một phiên Claude Code mới (không có lịch sử chat) đọc và làm tiếp. **Cập nhật sau mỗi mốc.**
> Đọc kèm: `TECH_PLAN.md` (kiến trúc, quyết định stack), `BUILD_GUIDE.md`, `../R1_REQUIREMENTS.md`, `../design/SCREEN_SPECIFICATION.md`, `../design/COMPONENT_SPECIFICATION.md`, `../design/DESIGN_SYSTEM.md`, ảnh tham chiếu `../design/ui-reference/screens/*.html`.

Cập nhật lần cuối: 01/12/2026 sáng

## Trạng thái: R1 đã code xong toàn bộ màn Must + Should – chờ diễn tập trên máy chủ thật

## Quy ước
- Stack: Node ≥ 24 + TypeScript · Fastify 5 · Drizzle ORM · PostgreSQL (DATABASE_URL) hoặc PGlite (mặc định, `data/pglite`) · React 19 + Vite 8 + React Router 7 + TanStack Query 5 + Tailwind 4.
- Một package ở thư mục gốc: `server/` · `shared/` · `web/` (Vite root) · `drizzle/` · `tests/` · `scripts/`.
- Git: nhánh `main`, remote `origin` = https://github.com/hienpt1710jp-lab/ChristmasWorld.git (**phải private**). Theo yêu cầu user, repo commit cả `.env` (cấu hình dev) và `data/` (PGlite demo + ảnh) – chỉ commit `data/` khi đã dừng server. `node_modules/`, `dist/` vẫn ignore. Chỉ commit / push khi user yêu cầu. `.gitattributes` ép LF, `data/**` là nhị phân.
- Chữ hiển thị tiếng Việt theo microcopy `SCREEN_SPECIFICATION.md`.
- Sửa schema → `npm run db:generate` (không sửa migration đã phát hành).
- `.env` được ưu tiên hơn biến môi trường cùng tên (`dotenv override`) – vì công cụ preview đặt `PORT=5173`.
- Dev trên máy này: `.env` có `PORT=3100`, **không** đặt `FAKE_NOW` (01/12 user yêu cầu chạy theo giờ thật của máy chủ; tính năng FAKE_NOW vẫn còn trong code cho dev/test, bị bỏ qua khi production), mật khẩu test `SUPER_ADMIN_PASSWORD` / `DEMO_PASSWORD`. Đã chạy `npm run seed-demo` (Super Admin `santa` = "Quốc Bảo", demo `minhanh`, `thuha`, 11 quà). 01/12: đã xóa 9 lượt mở demo của `minhanh`/`thuha` (tạo theo giờ giả lập 08/12), trả mã + `issued_count` về kho, ghi audit `demo.opens_cleared`. Còn 1 lượt của tài khoản `Hien` ngày 08/12 (user tự mở, có câu trả lời) – chờ user quyết. (`seed-demo` chỉ tạo lượt mở cho ngày 03/04/06/07 **trước hôm nay** theo đồng hồ hệ thống – lượt sai trước đó là do seed chạy lúc FAKE_NOW = 08/12.)
- Preview: cấu hình `christmas-world` nằm ở `D:\VibeCode\.claude\launch.json` (gốc phiên), chạy `npm --prefix … run dev`, cổng 5173.

## Đã xong
- [x] Tài liệu: `TECH_PLAN.md`, `BUILD_GUIDE.md`, `README.md`, `scripts/start-server.ps1` (tự khởi động lại).
- [x] Backend: auth/session/guard, đăng ký multipart + sharp, hồ sơ, đổi mật khẩu, lịch + lõi mở quà (`server/modules/gift-engine.ts`), admin quà/câu trả lời/ai trúng/người dùng/cài đặt, nhạc, sao lưu 03:00, nhật ký, CLI (`migrate`, `backup`, `reset-admin`, `seed-demo`).
- [x] Test Vitest 33 ca (AC-001 → AC-016, BR-018 đồng thời, EC-03, phân quyền, DQ-01/02/05).
- [x] Frontend đầy đủ: Login (SCR-001 + DLG-001), Register 3 bước mobile / 1 trang ≥ 768 (SCR-002 + DLG-007), Onboarding (SCR-003), Lịch (SCR-004 + overlay SCR-005/006 + OVL-001 + DLG-003 + đếm ngược + tự làm mới 00:00), Hồ sơ (SCR-007), Lỗi (SCR-014), POP-001, nhạc nền GL-04, Admin shell + Kho quà (SCR-008 + DLG-008) + Form quà có xem trước (SCR-009) + Câu trả lời (SCR-010) + Ai trúng gì có "Đã trao"/Hoàn tác (SCR-011) + Người dùng (SCR-012 + DLG-004/005) + Cài đặt (SCR-013 + DLG-006).
- [x] Đã kiểm tra trên trình duyệt: login 390/1440, POP-001, lịch 390/1440, mở quà, kho quà, thêm quà voucher có mã, ai trúng gì, người dùng, cài đặt, validation đăng ký.
- [x] `npm run build` + `node dist/server/index.js` phục vụ SPA + API + font + ảnh ô lịch.

## Khác biệt có chủ đích so với tài liệu
- Tên đăng nhập 2–30 ký tự (design ghi 3–30) để AC-001 ("an") hợp lệ.
- `gift_codes.seq`: mã nhập trước cấp trước.
- Chưa có file nhạc → nút nhạc tự ẩn (BTC thả file vào `data/music/`).

## Việc tiếp theo (đề xuất)
1. [ ] Chưa kiểm tra trực quan: Register B2/B3 và desktop, Onboarding, Hồ sơ, Answers, form quà meme (upload ảnh), mobile admin (drawer + danh sách thẻ), 768px. Hiệu ứng OVL-001 chưa xem được vì trình duyệt preview bật reduced-motion.
2. [ ] Playwright E2E cho luồng đăng ký → mở quà → admin (TECH_PLAN mục 7).
3. [ ] Diễn tập cài trên máy chủ sự kiện theo `BUILD_GUIDE.md` với PostgreSQL 17 thật (cần mật khẩu postgres của user).
4. [ ] Lệnh khôi phục từ bản sao lưu JSON (hiện chỉ có xuất).
5. [ ] BA cập nhật DQ-01 → DQ-08 + ADR-001 (đổi stack) vào Decision Log (D-057…).
6. [ ] R2 (Cây giáng sinh + Gửi thư) sau khi BA Vòng 5 xong – xem TECH_PLAN mục 6.
