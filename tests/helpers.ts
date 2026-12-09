import os from "node:os";
import path from "node:path";
import fs from "node:fs";
import sharp from "sharp";
import type { FastifyInstance } from "fastify";
import { buildApp } from "../server/app";
import { parseConfig, type Config } from "../server/config";
import { openDatabase, type Database } from "../server/db/client";
import { users } from "../server/db/schema";
import { resetLoginLimiter } from "../server/lib/auth";
import { setNow } from "../server/lib/clock";
import { hashPassword } from "../server/lib/password";
import { setStartDay } from "../server/lib/settings";

export interface TestCtx {
  app: FastifyInstance;
  database: Database;
  config: Config;
  close(): Promise<void>;
}

/** `env`: ghi đè cấu hình, VD { DAILY_DRAW_LIMIT: "3", SHARE_BONUS_DRAWS_PER_DAY: "0" } (CHG-021 / CHG-022) */
export async function createTestApp(env: Record<string, string> = {}): Promise<TestCtx> {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "cw-test-"));
  const config = parseConfig({ NODE_ENV: "test", DATA_DIR: dataDir, EVENT_YEAR: "2026", ...env });
  const database = await openDatabase({ databaseUrl: null, dataDir: "memory://" });
  await database.migrate();
  const app = await buildApp({ database, config, serveWeb: false });
  await app.ready();
  resetLoginLimiter();
  return {
    app,
    database,
    config,
    async close() {
      await app.close();
      await database.close();
      fs.rmSync(dataDir, { recursive: true, force: true });
    },
  };
}

/** Giả lập giờ VN, VD vnTime("2026-12-08 09:00") */
export function setVnTime(s: string) {
  setNow(`${s.replace(" ", "T")}:00+07:00`);
}

export async function setStart(ctx: TestCtx, day: number) {
  await setStartDay(ctx.database.db, day, null);
}

let counter = 0;

/** Tạo nhanh tài khoản có hồ sơ đầy đủ, trả về cookie phiên */
export async function createUser(
  ctx: TestCtx,
  opts: { username?: string; role?: "participant" | "admin" | "super_admin"; password?: string } = {},
): Promise<{ id: string; username: string; cookie: string }> {
  const username = opts.username ?? `user${++counter}`;
  const password = opts.password ?? "secret123";
  const [u] = await ctx.database.db
    .insert(users)
    .values({
      username,
      usernameLower: username.toLowerCase(),
      passwordHash: await hashPassword(password),
      displayName: `Người ${username}`,
      avatarPath: "avatars/test.webp",
      interestTags: ["snacks"],
      role: opts.role ?? "participant",
    })
    .returning();
  const cookie = await login(ctx, username, password);
  return { id: u.id, username, cookie };
}

export async function login(ctx: TestCtx, username: string, password: string): Promise<string> {
  const res = await ctx.app.inject({ method: "POST", url: "/api/auth/login", payload: { username, password } });
  if (res.statusCode !== 200) throw new Error(`login failed ${res.statusCode} ${res.body}`);
  return extractCookie(res.headers["set-cookie"]);
}

export function extractCookie(setCookie: string | string[] | undefined): string {
  const arr = Array.isArray(setCookie) ? setCookie : setCookie ? [setCookie] : [];
  const c = arr.find((x) => x.startsWith("cw_session="));
  if (!c) throw new Error("no session cookie");
  return c.split(";")[0];
}

export async function pngBuffer(size = 64): Promise<Buffer> {
  return sharp({ create: { width: size, height: size + 10, channels: 3, background: "#D7353B" } }).png().toBuffer();
}

/** Tạo body multipart/form-data cho app.inject */
export function multipart(fields: Record<string, string>, file?: { field: string; filename: string; type: string; data: Buffer }) {
  const boundary = `----cw${Math.random().toString(16).slice(2)}`;
  const chunks: Buffer[] = [];
  for (const [k, v] of Object.entries(fields)) {
    chunks.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="${k}"\r\n\r\n${v}\r\n`));
  }
  if (file) {
    chunks.push(
      Buffer.from(
        `--${boundary}\r\nContent-Disposition: form-data; name="${file.field}"; filename="${file.filename}"\r\nContent-Type: ${file.type}\r\n\r\n`,
      ),
    );
    chunks.push(file.data);
    chunks.push(Buffer.from("\r\n"));
  }
  chunks.push(Buffer.from(`--${boundary}--\r\n`));
  return { payload: Buffer.concat(chunks), headers: { "content-type": `multipart/form-data; boundary=${boundary}` } };
}

export async function createGift(ctx: TestCtx, cookie: string, body: Record<string, unknown>): Promise<string> {
  const res = await ctx.app.inject({
    method: "POST",
    url: "/api/admin/gifts",
    headers: { cookie },
    payload: { content: "", url: null, imagePath: null, delivery: null, quantityMode: "unlimited", quantityLimit: null, weight: 1, status: "visible", newCodes: "", ...body },
  });
  if (res.statusCode !== 200) throw new Error(`createGift ${res.statusCode} ${res.body}`);
  return res.json().id;
}

/** Mở quà. Có `drawNo` → xin đúng lượt đó (idempotent theo lượt); không có → lượt kế tiếp */
export async function openToday(ctx: TestCtx, cookie: string, day: number, drawNo?: number) {
  return ctx.app.inject({ method: "POST", url: "/api/calendar/open", headers: { cookie }, payload: drawNo == null ? { day } : { day, drawNo } });
}
