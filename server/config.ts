import dotenv from "dotenv";
import path from "node:path";
import { z } from "zod";
import { ROOT_DIR } from "./lib/paths";

const schema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  HOST: z.string().default("0.0.0.0"),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().optional(),
  DATA_DIR: z.string().default("./data"),
  EVENT_YEAR: z.coerce.number().int().min(2024).max(2100).default(2026),
  SUPER_ADMIN_USERNAME: z.string().default("santa"),
  SUPER_ADMIN_PASSWORD: z.string().optional(),
  SESSION_DAYS: z.coerce.number().int().positive().default(120),
  BACKUP_KEEP: z.coerce.number().int().positive().default(30),
  SIGNUP_OPEN: z.enum(["true","false"]).default("true"),
  /** Dải thông báo trúng quà ở chân màn Lịch (CHG-025) */
  WINNER_TICKER_ENABLED: z.enum(["true", "false"]).default("true"),
  /** Popup thông báo trên màn Lịch (CHG-028) */
  ANNOUNCEMENT_POPUP_ENABLED: z.enum(["true", "false"]).default("true"),
  FAKE_NOW: z.string().optional(),
});

export type Config = {
  env: "development" | "production" | "test";
  host: string;
  port: number;
  databaseUrl: string | null;
  dataDir: string;
  eventYear: number;
  superAdminUsername: string;
  superAdminPassword: string | null;
  sessionDays: number;
  backupKeep: number;
  signupOpen: boolean;
  winnerTickerEnabled: boolean;
  announcementPopupEnabled: boolean;
  fakeNow: string | null;
};

/** Đọc cấu hình từ <thư mục dự án>/.env (không phụ thuộc thư mục đang đứng). Giá trị trong .env được ưu tiên hơn biến môi trường cùng tên. */
export function loadConfig(): Config {
  dotenv.config({ path: path.join(ROOT_DIR, ".env"), quiet: true, override: true });
  return parseConfig(process.env);
}

export function parseConfig(env: Record<string, string | undefined>): Config {
  const e = schema.parse(env);
  return {
    env: e.NODE_ENV,
    host: e.HOST,
    port: e.PORT,
    databaseUrl: e.DATABASE_URL?.trim() || null,
    dataDir: path.resolve(ROOT_DIR, e.DATA_DIR),
    eventYear: e.EVENT_YEAR,
    superAdminUsername: e.SUPER_ADMIN_USERNAME.trim(),
    superAdminPassword: e.SUPER_ADMIN_PASSWORD?.trim() || null,
    sessionDays: e.SESSION_DAYS,
    backupKeep: e.BACKUP_KEEP,
    signupOpen: e.SIGNUP_OPEN === "true",
    winnerTickerEnabled: e.WINNER_TICKER_ENABLED === "true",
    announcementPopupEnabled: e.ANNOUNCEMENT_POPUP_ENABLED === "true",
    fakeNow: e.NODE_ENV === "production" ? null : e.FAKE_NOW?.trim() || null,
  };
}
