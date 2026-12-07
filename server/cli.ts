// Lệnh quản trị: npm run db:migrate | npm run backup | npm run reset-admin [-- <mật-khẩu-mới>] | npm run seed-demo
import { eq } from "drizzle-orm";
import { loadConfig } from "./config";
import { openDatabase } from "./db/client";
import { users } from "./db/schema";
import { runBackup } from "./lib/backup";
import { destroyOtherSessions } from "./lib/auth";
import { hashPassword, randomPassword } from "./lib/password";
import { ensureSuperAdmin } from "./lib/seed";
import { initClock } from "./lib/clock";
import { seedDemo } from "./lib/demo";
import { seedLuckGifts } from "./lib/seed-luck";

async function main() {
  const [cmd, arg] = process.argv.slice(2);
  const config = loadConfig();
  const database = await openDatabase({ databaseUrl: config.databaseUrl, dataDir: config.dataDir });
  try {
    if (cmd === "migrate") {
      await database.migrate();
      console.log(`Đã chạy migration (${database.driver}).`);
    } else if (cmd === "backup") {
      const file = await runBackup(database.db, config.dataDir, config.backupKeep);
      console.log(`Đã sao lưu: ${file}`);
    } else if (cmd === "reset-admin") {
      await database.migrate();
      await ensureSuperAdmin(database.db, config.superAdminUsername, config.superAdminPassword);
      const [sa] = await database.db.select().from(users).where(eq(users.role, "super_admin")).limit(1);
      const pw = arg ?? randomPassword(12);
      await database.db.update(users).set({ passwordHash: await hashPassword(pw) }).where(eq(users.id, sa.id));
      await destroyOtherSessions(database.db, sa.id, null);
      console.log(`Đã đặt lại mật khẩu Super Admin "${sa.username}": ${pw}`);
    } else if (cmd === "seed-luck") {
      await database.migrate();
      await ensureSuperAdmin(database.db, config.superAdminUsername, config.superAdminPassword);
      const r = await seedLuckGifts(database.db);
      console.log(`Kho quà "Chúc may mắn": thêm ${r.added}, đã có sẵn ${r.skipped}.`);
    } else if (cmd === "seed-demo") {
      if (config.env === "production" && arg !== "--force") {
        throw new Error("seed-demo chỉ dùng cho dev/diễn tập. Thêm --force nếu thực sự muốn chạy khi NODE_ENV=production.");
      }
      initClock(config.fakeNow);
      await database.migrate();
      await ensureSuperAdmin(database.db, config.superAdminUsername, config.superAdminPassword);
      const pw = process.env.DEMO_PASSWORD?.trim() || randomPassword(10);
      const log = await seedDemo(database.db, config.dataDir, pw);
      for (const l of log) console.log(`• ${l}`);
      if (log.some((l) => l.includes("demo @"))) console.log(`Mật khẩu tài khoản demo: ${process.env.DEMO_PASSWORD ? "(DEMO_PASSWORD trong .env)" : pw}`);
    } else {
      console.log("Dùng: tsx server/cli.ts <migrate|backup|reset-admin [mật-khẩu]|seed-luck|seed-demo>");
      process.exitCode = 1;
    }
  } finally {
    await database.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
