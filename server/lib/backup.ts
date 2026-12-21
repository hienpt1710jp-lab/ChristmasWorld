import fs from "node:fs/promises";
import path from "node:path";
import { gzipSync } from "node:zlib";
import type { FastifyBaseLogger } from "fastify";
import type { DB } from "../db/client";
import { auditLogs, dailyOpens, exchangeDraws, exchangeNumbers, expenses, giftCodes, gifts, posts, settings, users } from "../db/schema";
import { vnParts } from "../../shared/calendar";
import { now } from "./clock";

/** NFR-005: xuất toàn bộ bảng ra JSON nén – chạy được với PostgreSQL lẫn PGlite */
export async function runBackup(db: DB, dataDir: string, keep: number): Promise<string> {
  const dump = {
    version: 1,
    createdAt: new Date().toISOString(),
    tables: {
      users: await db.select().from(users),
      settings: await db.select().from(settings),
      gifts: await db.select().from(gifts),
      gift_codes: await db.select().from(giftCodes),
      daily_opens: await db.select().from(dailyOpens),
      // Bài Quảng trường luôn ẩn danh (BR-034): chọn từng cột, KHÔNG xuất author_user_id / bonus_day
      posts: await db
        .select({
          id: posts.id,
          content: posts.content,
          ornamentShape: posts.ornamentShape,
          ornamentColor: posts.ornamentColor,
          signature: posts.signature, // CHG-024: tên người chúc tự nhập – nội dung công khai
          createdAt: posts.createdAt,
        })
        .from(posts)
        .orderBy(posts.createdAt, posts.id),
      // CHG-035: chi phí ban tổ chức
      expenses: await db.select().from(expenses),
      // CHG-037: số đổi quà chỉ kèm mã băm (không có user id); xếp theo số để thứ tự dòng không gợi ra ai
      exchange_numbers: await db.select().from(exchangeNumbers).orderBy(exchangeNumbers.number),
      exchange_draws: await db.select().from(exchangeDraws).orderBy(exchangeDraws.seq),
      audit_logs: await db.select().from(auditLogs),
    },
  };
  const dir = path.join(dataDir, "backups");
  await fs.mkdir(dir, { recursive: true });
  const p = vnParts(now());
  const pad = (n: number) => String(n).padStart(2, "0");
  const name = `backup-${p.year}${pad(p.month)}${pad(p.day)}-${pad(p.hour)}${pad(p.minute)}${pad(p.second)}.json.gz`;
  const file = path.join(dir, name);
  await fs.writeFile(file, gzipSync(JSON.stringify(dump)));

  const all = (await fs.readdir(dir)).filter((f) => f.startsWith("backup-") && f.endsWith(".json.gz")).sort();
  for (const old of all.slice(0, Math.max(0, all.length - keep))) {
    await fs.rm(path.join(dir, old), { force: true });
  }
  return file;
}

/** Lịch chạy sao lưu 03:00 giờ VN mỗi ngày (kiểm tra mỗi phút) */
export function scheduleDailyBackup(db: DB, dataDir: string, keep: number, log: FastifyBaseLogger): () => void {
  let lastRunDay = "";
  const timer = setInterval(async () => {
    const p = vnParts(now());
    const dayKey = `${p.year}-${p.month}-${p.day}`;
    if (p.hour === 3 && lastRunDay !== dayKey) {
      lastRunDay = dayKey;
      try {
        const f = await runBackup(db, dataDir, keep);
        log.info({ file: f }, "Đã sao lưu dữ liệu hằng ngày");
      } catch (err) {
        log.error({ err }, "Sao lưu hằng ngày thất bại");
      }
    }
  }, 60_000);
  timer.unref();
  return () => clearInterval(timer);
}
