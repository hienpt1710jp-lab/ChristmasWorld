# Christmas World 🎄

Lịch quà Giáng sinh nội bộ chạy trong mạng LAN (< 20 người, 01 → 25/12/2026): mỗi người mở 1 quà online ngẫu nhiên mỗi ngày; ban tổ chức quản lý kho quà.

- **Stack:** Node.js + TypeScript · Fastify · Drizzle ORM · PostgreSQL / PGlite · React 19 + Vite + Tailwind CSS 4
- **Tài liệu:** [Kế hoạch công nghệ](docs/tech/TECH_PLAN.md) · [Hướng dẫn build & cài đặt](docs/tech/BUILD_GUIDE.md) · [Tiến độ](docs/tech/PROGRESS.md) · [Requirements R1](docs/R1_REQUIREMENTS.md) · [Design](docs/design/DESIGN_OVERVIEW.md)

## Chạy nhanh

```powershell
npm ci
Copy-Item .env.example .env   # sửa SUPER_ADMIN_PASSWORD, DATABASE_URL (bỏ trống = PGlite)
npm run build
npm start                     # http://localhost:3000
```

Dev: `npm run dev` (http://localhost:5173) · Test: `npm test` · Dữ liệu demo: `npm run seed-demo`.

## Cấu trúc

```
server/   API Fastify (modules: auth, profile, calendar, admin…; lib: clock, session, images, backup…)
shared/   Code dùng chung (tag, loại quà, logic ngày giờ VN, kiểu API)
web/      Giao diện React (Vite root)
drizzle/  Migration SQL
tests/    Vitest – AC-001 → AC-016
docs/     BA · design · tech
```
