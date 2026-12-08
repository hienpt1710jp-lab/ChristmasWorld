# Christmas World 🎄

Lịch quà Giáng sinh nội bộ chạy trong mạng LAN (< 20 người, 01 → 25/12/2026): mỗi người mở 1 quà online ngẫu nhiên mỗi ngày; ban tổ chức quản lý kho quà.

- **Stack:** Node.js + TypeScript · Fastify · Drizzle ORM · PostgreSQL / PGlite · React 19 + Vite + Tailwind CSS 4
- **Tài liệu:** [Kế hoạch công nghệ](docs/tech/TECH_PLAN.md) · [Hướng dẫn build & cài đặt](docs/tech/BUILD_GUIDE.md) · [Tiến độ](docs/tech/PROGRESS.md) · [Requirements R1](docs/R1_REQUIREMENTS.md) · [Decision Log](docs/DECISION_LOG.md) · [Design](docs/design/DESIGN_OVERVIEW.md)
- **Quy trình thay đổi:** mọi thay đổi BR / UI / Tech / DB / API ghi [Change Requests](docs/CHANGE_REQUESTS.md), chờ user xác nhận rồi mới sửa tài liệu gốc / code; lịch sử ở [Changelog](docs/CHANGELOG.md); hệ thống sau thay đổi: [System Change Spec](docs/SYSTEM_CHANGE_SPEC.md); quy tắc cho Claude: [`CLAUDE.md`](CLAUDE.md) (**cổng cố định API 3101 / web 5180** trên máy của PO).

## Chạy nhanh

```powershell
npm ci
Copy-Item .env.example .env   # sửa SUPER_ADMIN_PASSWORD, DATABASE_URL (bỏ trống = PGlite), SIGNUP_OPEN (false = đóng tạo tài khoản mới)
npm run build
npm start                     # http://localhost:3000
```

Dev: `npm run dev` (repo: http://localhost:5173; máy của PO: API 3101 + web 5180) · Test: `npm test` (38 test) · Dữ liệu demo: `npm run seed-demo` · Kho "Chúc may mắn": `npm run seed-luck` · Trang quản trị: `/admin`.

> Repo **private** và có sẵn `.env` (cấu hình dev: cổng 3100, PGlite) + `data/` (DB PGlite demo). Trên máy chủ sự kiện sửa `.env` theo `BUILD_GUIDE.md` mục 4; app chạy theo giờ thật của máy chủ.
>
> **Lưu ý:** máy của PO dùng PostgreSQL local, cổng 3101 / 5180 và `SIGNUP_OPEN=false` – các giá trị này chưa nằm trong repo (Decision Log C-27), nên clone mới chỉ có dữ liệu demo cũ.

## Cấu trúc

```
server/   API Fastify (modules: auth, profile, calendar, admin…; lib: clock, session, images, backup…)
shared/   Code dùng chung (tag, loại quà, logic ngày giờ VN, kiểu API)
web/      Giao diện React (Vite root)
drizzle/  Migration SQL (3 bản)
seed/     Dữ liệu mồi (142 câu "Chúc may mắn")
tests/    Vitest – AC-001 → AC-023 (38 test)
docs/     BA · design · tech
```
