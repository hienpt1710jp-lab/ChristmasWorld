import fs from "node:fs";
import path from "node:path";
import { buildApp } from "./app";
import { loadConfig } from "./config";
import { openDatabase } from "./db/client";
import { scheduleDailyBackup } from "./lib/backup";
import { initClock, isClockFaked, now } from "./lib/clock";
import { ensureSuperAdmin } from "./lib/seed";

async function main() {
  const config = loadConfig();
  initClock(config.fakeNow);
  fs.mkdirSync(path.join(config.dataDir, "logs"), { recursive: true });

  const logger =
    config.env === "production"
      ? { level: "info", file: path.join(config.dataDir, "logs", "server.log") }
      : { level: "info", transport: undefined };

  const database = await openDatabase({ databaseUrl: config.databaseUrl, dataDir: config.dataDir });
  await database.migrate();

  const app = await buildApp({ database, config, logger });
  const seed = await ensureSuperAdmin(database.db, config.superAdminUsername, config.superAdminPassword);
  if (seed.created) {
    const msg = seed.generatedPassword
      ? `Đã tạo Super Admin "${config.superAdminUsername}" với mật khẩu tự sinh: ${seed.generatedPassword}  (hãy đổi sau khi đăng nhập)`
      : `Đã tạo Super Admin "${config.superAdminUsername}" với mật khẩu trong .env`;
    app.log.warn(msg);
    console.log(`\n*** ${msg} ***\n`);
  }

  const stopBackup = scheduleDailyBackup(database.db, config.dataDir, config.backupKeep, app.log);

  await app.listen({ host: config.host, port: config.port });
  const info = `Christmas World đang chạy: http://${config.host === "0.0.0.0" ? "localhost" : config.host}:${config.port}  · DB: ${database.driver} · giờ máy chủ: ${now().toISOString()}${isClockFaked() ? " (FAKE_NOW)" : ""}`;
  app.log.info(info);
  console.log(info);

  const shutdown = async (signal: string) => {
    app.log.info(`Nhận ${signal}, đang dừng…`);
    stopBackup();
    await app.close();
    await database.close();
    process.exit(0);
  };
  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

main().catch((err) => {
  console.error("Không khởi động được máy chủ:", err);
  process.exit(1);
});
