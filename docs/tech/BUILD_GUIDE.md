# Christmas World – Hướng dẫn build & cài đặt trên máy khác

| | |
|---|---|
| Phiên bản | 1.0 – 01/12/2026 |
| Áp dụng | Windows 10/11 (chính) · Linux / macOS (tương tự) |
| Kiến trúc | Xem [`TECH_PLAN.md`](TECH_PLAN.md) |

Ứng dụng là **một tiến trình Node.js** phục vụ cả giao diện lẫn API, dữ liệu lưu trong PostgreSQL (khuyến nghị) hoặc PGlite (PostgreSQL nhúng – không cần cài gì thêm).

---

## 1. Chuẩn bị máy

| Phần mềm | Bắt buộc? | Ghi chú |
|---|---|---|
| **Node.js ≥ 24** (LTS) | Có | Tải bản LTS tại nodejs.org. Đã kiểm tra trên Node 26. Kiểm tra: `node -v` |
| Git | Không | Chỉ cần nếu lấy mã nguồn bằng `git clone` |
| PostgreSQL 17 | Khuyến nghị cho máy chủ sự kiện | Bỏ qua nếu dùng PGlite |
| Kết nối Internet | Chỉ lúc cài | Để `npm ci` tải thư viện. Khi chạy **không cần Internet** |

Dung lượng: ~400 MB cho `node_modules` + dữ liệu (ảnh, sao lưu).

## 2. Lấy mã nguồn

Cách A – sao chép thư mục: chép toàn bộ thư mục `christmas-world` sang máy mới, **trừ** `node_modules/`, `dist/`, `data/` và `.env` (các thư mục này sinh lại được; `.env` chứa mật khẩu của máy cũ).

Cách B – Git (repo **private** `hienpt1710jp-lab/ChristmasWorld`, cần đăng nhập GitHub có quyền):

```powershell
git clone https://github.com/hienpt1710jp-lab/ChristmasWorld.git christmas-world
```

> Repo có sẵn `.env` và `data/` **của máy dev** (theo yêu cầu, để mang nguyên trạng sang máy khác):
> - `.env` đang là cấu hình dev: `NODE_ENV=development`, `PORT=3100`, `FAKE_NOW=…` (giả lập ngày 08/12). Trên máy chủ sự kiện phải sửa theo mục 4 (`NODE_ENV=production`, `PORT=3000`, xóa `FAKE_NOW`, đổi `SUPER_ADMIN_PASSWORD`).
> - `data/` chứa dữ liệu demo (PGlite + ảnh đại diện). Muốn bắt đầu sạch cho sự kiện thật: xóa thư mục `data/` trước lần chạy đầu.
> - Mỗi lần chạy server, file trong `data/pglite/` thay đổi → `git status` sẽ báo sửa. Chỉ commit `data/` khi đã **dừng server** (tránh chép dữ liệu đang ghi dở).
> - Repo phải giữ **private**: `.env` và `data/` có mật khẩu và tài khoản.

## 3. Cài thư viện

```powershell
cd christmas-world
```

```powershell
npm ci
```

> `npm ci` cài đúng phiên bản trong `package-lock.json`. Nếu báo thiếu lock file thì dùng `npm install`.
> npm 11 có thể cảnh báo "install scripts not yet covered by allowScripts" cho `esbuild` – dự án đã khai báo cho phép trong `package.json`, cảnh báo không ảnh hưởng.

## 4. Cấu hình `.env`

Nếu chưa có `.env` (Cách A):

```powershell
Copy-Item .env.example .env
```

Mở `.env` (lấy từ Git thì sửa file có sẵn) và sửa:

| Biến | Giá trị cho máy chủ sự kiện | Ý nghĩa |
|---|---|---|
| `NODE_ENV` | `production` | Tắt các tính năng chỉ dùng khi dev (VD `FAKE_NOW`) |
| `HOST` | `0.0.0.0` | Cho phép máy khác trong LAN truy cập |
| `PORT` | `3000` | Cổng web |
| `DATABASE_URL` | xem mục 5 | Bỏ trống = dùng PGlite |
| `DATA_DIR` | `./data` | Nơi lưu ảnh, sao lưu, nhạc, log (và PGlite) |
| `EVENT_YEAR` | `2026` | Năm của mùa Giáng sinh |
| `SUPER_ADMIN_USERNAME` | VD `santa` | Tài khoản Super Admin tạo sẵn ở lần chạy đầu |
| `SUPER_ADMIN_PASSWORD` | mật khẩu mạnh của bạn | Bỏ trống → hệ thống tự sinh và **in ra màn hình 1 lần** |
| `SESSION_DAYS` | `120` | Số ngày ghi nhớ đăng nhập |
| `BACKUP_KEEP` | `30` | Số bản sao lưu JSON giữ lại |

> Giá trị trong `.env` **được ưu tiên** hơn biến môi trường cùng tên của hệ điều hành.

## 5. Cơ sở dữ liệu

### 5a. PGlite (nhanh nhất – dùng thử, diễn tập)

Để trống `DATABASE_URL`. Dữ liệu nằm ở `data/pglite/`. Chỉ **một** tiến trình được mở thư mục này cùng lúc (không chạy `npm start` và `npm run dev` song song trên cùng `data/`).

### 5b. PostgreSQL 17 (khuyến nghị cho sự kiện 24/7)

Mở **SQL Shell (psql)** hoặc pgAdmin bằng tài khoản `postgres`, chạy (đổi mật khẩu):

```sql
CREATE USER christmas WITH PASSWORD 'doi-mat-khau-nay';
CREATE DATABASE christmas_world OWNER christmas ENCODING 'UTF8';
```

Trong `.env`:

```
DATABASE_URL=postgres://christmas:doi-mat-khau-nay@127.0.0.1:5432/christmas_world
```

Bảng được tạo tự động (migration) khi khởi động lần đầu. Có thể chạy trước bằng `npm run db:migrate`.

## 6. Build & chạy

```powershell
npm run build
```

```powershell
npm start
```

Màn hình hiện `Christmas World đang chạy: http://localhost:3000 · DB: postgres …`. Lần chạy đầu, nếu `SUPER_ADMIN_PASSWORD` trống, dòng `*** Đã tạo Super Admin … mật khẩu tự sinh: … ***` sẽ hiện – hãy ghi lại.

Kiểm tra nhanh: mở `http://localhost:3000/api/health` → `{"ok":true,…}`.

## 7. Cho máy khác trong LAN truy cập

1. Xem IP máy chủ:

   ```powershell
   ipconfig
   ```

   Lấy dòng `IPv4 Address` của card mạng LAN / Wi-Fi (VD `192.168.1.20`).
2. Mở cổng trong Windows Firewall (PowerShell **Run as Administrator**):

   ```powershell
   New-NetFirewallRule -DisplayName "Christmas World" -Direction Inbound -Protocol TCP -LocalPort 3000 -Action Allow -Profile Private,Domain
   ```

3. Trên điện thoại / laptop cùng mạng: mở `http://192.168.1.20:3000`.
4. **Đặt IP tĩnh** cho máy chủ (hoặc DHCP reservation trên router) để link không đổi trong suốt sự kiện.

## 8. Chạy 24/7 và tự khởi động (NFR-007)

**Windows – Task Scheduler**

1. Tắt chế độ ngủ: Settings → System → Power & sleep → Sleep: *Never*. Bật đồng bộ giờ: Settings → Time & language → *Set time automatically*.
2. Mở **Task Scheduler** → *Create Task…*
   - General: tên `Christmas World`, chọn *Run whether user is logged on or not*, *Run with highest privileges*.
   - Triggers: *At startup*.
   - Actions: *Start a program* → Program: `powershell.exe` · Arguments: `-ExecutionPolicy Bypass -File "D:\duong-dan\christmas-world\scripts\start-server.ps1"`.
   - Settings: bỏ chọn *Stop the task if it runs longer than…*.
3. `scripts/start-server.ps1` tự chạy lại server sau 5 giây nếu bị dừng; log ở `data/logs/`.

**Linux – systemd** (`/etc/systemd/system/christmas-world.service`):

```ini
[Unit]
Description=Christmas World
After=network.target postgresql.service

[Service]
WorkingDirectory=/opt/christmas-world
ExecStart=/usr/bin/node dist/server/index.js
Restart=always
RestartSec=5
User=christmas

[Install]
WantedBy=multi-user.target
```

Sau đó: `sudo systemctl enable --now christmas-world`.

## 9. Việc cần làm ngay sau khi cài

1. Đăng nhập bằng Super Admin → **Hoàn thiện hồ sơ** (tên, ảnh, sở thích – BR-008).
2. Quản trị → **Cài đặt** → đặt **ngày bắt đầu lịch** (01 → 24/12).
3. Quản trị → **Kho quà** → thêm quà online (trọng số, số lượng, danh sách mã voucher…).
4. Quản trị → **Người dùng** → cấp quyền Admin cho người hỗ trợ (nếu cần).
5. Gửi link `http://<IP>:3000` cho mọi người tự đăng ký.

**Nhạc nền (GL-04):** chép file `.mp3` / `.ogg` có giấy phép vào `data/music/` – không cần build lại. Không có file nào thì nút nhạc tự ẩn.

## 10. Sao lưu & khôi phục (NFR-005)

| Cách | Lệnh / vị trí |
|---|---|
| Tự động | Mỗi ngày 03:00 (giờ VN) → `data/backups/backup-YYYYMMDD-HHmmss.json.gz` (giữ `BACKUP_KEEP` bản) |
| Thủ công | `npm run backup` |
| PostgreSQL (khuyến nghị thêm) | `pg_dump -U christmas -Fc christmas_world -f christmas-YYYYMMDD.dump` – đặt lịch hằng ngày bằng Task Scheduler |
| Ảnh đại diện / ảnh quà | Sao chép thư mục `data/uploads/` |
| PGlite | Dừng server rồi sao chép cả thư mục `data/` |

Khôi phục PostgreSQL: `pg_restore -U christmas -d christmas_world --clean christmas-YYYYMMDD.dump`. Bản JSON dùng để tra cứu / khôi phục thủ công (chưa có lệnh nhập tự động).

## 11. Cập nhật phiên bản mới

1. Sao lưu (mục 10).
2. Dừng server (Task Scheduler → *End*, hoặc Ctrl+C).
3. Thay mã nguồn mới (giữ nguyên `.env` và `data/`).
4. Chạy lần lượt:

   ```powershell
   npm ci
   ```

   ```powershell
   npm run build
   ```

5. Khởi động lại – migration mới (nếu có) tự chạy.

## 12. Phát triển (dev)

| Việc | Lệnh |
|---|---|
| Chạy dev (API + Vite, tự reload) | `npm run dev` → mở `http://localhost:5173` |
| Dữ liệu demo (quà mẫu, 2 người tham gia) | `npm run seed-demo` (mật khẩu demo: `DEMO_PASSWORD` trong `.env`) |
| Giả lập ngày tháng 12 | `.env`: `NODE_ENV=development` + `FAKE_NOW=2026-12-08T09:00:00+07:00` |
| Test (Vitest, DB in-memory) | `npm test` |
| Kiểm tra kiểu | `npm run typecheck` |
| Sinh migration sau khi sửa `server/db/schema.ts` | `npm run db:generate` |

Khi dev, API chạy ở `PORT` trong `.env` (VD `3100`) và Vite ở `5173` (proxy `/api`, `/uploads`, `/music` sang API).

## 13. Xử lý sự cố

| Hiện tượng | Cách xử lý |
|---|---|
| `EADDRINUSE` – cổng đã bị dùng | Đổi `PORT` trong `.env` hoặc tắt chương trình đang dùng cổng đó |
| Máy khác không vào được | Kiểm tra cùng mạng, firewall (mục 7), `HOST=0.0.0.0`, đúng IP |
| `npm ci` lỗi khi cài `sharp` | Cập nhật Node lên bản LTS mới; xóa `node_modules` rồi `npm ci` lại |
| Báo lỗi PGlite / dữ liệu bị khóa | Có 2 tiến trình cùng mở `data/pglite` – dừng bớt một |
| Quên mật khẩu Super Admin | Dừng server, chạy `npm run reset-admin` (in mật khẩu mới) hoặc `npm run reset-admin -- <mật-khẩu>` |
| Ô lịch mở sai ngày | Giờ máy chủ sai – bật đồng bộ giờ; trang Quản trị → Cài đặt hiển thị giờ máy chủ |
| "Yêu cầu không hợp lệ" khi bấm nút | Truy cập qua proxy / tên miền khác làm lệch header `Origin`/`Host` – truy cập trực tiếp `http://<IP>:<PORT>` |
