import path from "node:path";
import { fileURLToPath } from "node:url";

// File này nằm ở server/lib/paths.ts (dev) hoặc được bundle vào dist/server/index.js (production):
// cả hai đều sâu 2 cấp so với thư mục gốc dự án.
const here = path.dirname(fileURLToPath(import.meta.url));

export const ROOT_DIR = path.resolve(here, "../..");
export const MIGRATIONS_DIR = path.join(ROOT_DIR, "drizzle");
export const WEB_DIST_DIR = path.join(ROOT_DIR, "dist", "web");
