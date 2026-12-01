import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { drizzle as drizzlePglite, type PgliteDatabase } from "drizzle-orm/pglite";
import { migrate as migratePg } from "drizzle-orm/node-postgres/migrator";
import { migrate as migratePglite } from "drizzle-orm/pglite/migrator";
import pg from "pg";
import { MIGRATIONS_DIR } from "../lib/paths";
import * as schema from "./schema";

/** Cả 2 driver đều là PgDatabase của Drizzle – dùng chung một kiểu cho code nghiệp vụ */
export type DB = PgliteDatabase<typeof schema>;
export type Tx = Parameters<Parameters<DB["transaction"]>[0]>[0];
export type DbOrTx = DB | Tx;

export interface Database {
  db: DB;
  driver: "postgres" | "pglite";
  migrate(): Promise<void>;
  close(): Promise<void>;
}

/** Các thư mục PostgreSQL thường để rỗng – thiếu một cái là PGlite không khởi động được */
const PG_EMPTY_DIRS = [
  "pg_commit_ts",
  "pg_dynshmem",
  "pg_logical/mappings",
  "pg_logical/snapshots",
  "pg_notify",
  "pg_replslot",
  "pg_serial",
  "pg_snapshots",
  "pg_stat",
  "pg_stat_tmp",
  "pg_tblspc",
  "pg_twophase",
  "pg_wal/archive_status",
  "pg_wal/summaries",
];

/**
 * Git không lưu thư mục rỗng → data/pglite lấy từ `git clone` thiếu các thư mục trên.
 * Chỉ tạo lại khi đã có dữ liệu (PG_VERSION); thư mục mới tinh để PGlite tự initdb.
 */
export function restoreEmptyPgDirs(dir: string): void {
  if (!fs.existsSync(path.join(dir, "PG_VERSION"))) return;
  for (const sub of PG_EMPTY_DIRS) fs.mkdirSync(path.join(dir, sub), { recursive: true });
}

/**
 * databaseUrl có giá trị → PostgreSQL (production).
 * Không có → PGlite lưu tại <dataDir>/pglite, hoặc trong bộ nhớ nếu dataDir = "memory://" (test).
 */
export async function openDatabase(opts: { databaseUrl: string | null; dataDir: string | "memory://" }): Promise<Database> {
  if (opts.databaseUrl) {
    const pool = new pg.Pool({ connectionString: opts.databaseUrl, max: 10 });
    // Kiểm tra kết nối sớm để báo lỗi rõ ràng
    const c = await pool.connect();
    c.release();
    const db = drizzlePg(pool, { schema }) as unknown as DB;
    return {
      db,
      driver: "postgres",
      migrate: () => migratePg(db as never, { migrationsFolder: MIGRATIONS_DIR }),
      close: () => pool.end(),
    };
  }

  let client: PGlite;
  if (opts.dataDir === "memory://") {
    client = new PGlite();
  } else {
    const dir = path.join(opts.dataDir, "pglite");
    fs.mkdirSync(dir, { recursive: true });
    restoreEmptyPgDirs(dir);
    client = new PGlite(dir);
  }
  await client.waitReady;
  const db = drizzlePglite(client, { schema });
  return {
    db,
    driver: "pglite",
    migrate: () => migratePglite(db, { migrationsFolder: MIGRATIONS_DIR }),
    close: () => client.close(),
  };
}
