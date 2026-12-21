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
  /** CHG-022 – số lượt mở quà cơ bản mỗi ngày (1–10). Mặc định 1 = hành vi R1 */
  DAILY_DRAW_LIMIT: z.coerce.number().int().min(1).max(10).default(1),
  /** CHG-021 – số lượt thưởng khi chia sẻ ở Quảng trường, tối đa mỗi tài khoản mỗi ngày (0–1). 0 = tắt */
  SHARE_BONUS_DRAWS_PER_DAY: z.coerce.number().int().min(0).max(1).default(1),
  /** CHG-029 – các ngày tháng 12 được gấp đôi lượt thưởng chia sẻ, phân cách bằng dấu phẩy. Rỗng = tắt */
  SHARE_BONUS_DOUBLE_DAYS: z
    .string()
    .default("14")
    .transform((s) => s.split(",").map((x) => x.trim()).filter(Boolean).map(Number))
    .pipe(z.array(z.number().int().min(1).max(24))),
  /** CHG-030 – chuỗi chăm chỉ 14 → 24/12 + mở bù quà cuối tuần ngày 25/12 */
  WEEKEND_MAKEUP_ENABLED: z.enum(["true", "false"]).default("true"),
  /** Dải thông báo trúng quà ở chân màn Lịch (CHG-025) */
  WINNER_TICKER_ENABLED: z.enum(["true", "false"]).default("true"),
  /** Popup thông báo trên màn Lịch (CHG-028) */
  ANNOUNCEMENT_POPUP_ENABLED: z.enum(["true", "false"]).default("true"),
  /** CHG-037 – khóa băm số đổi quà; ngắn hơn 32 ký tự coi như chưa cấu hình */
  EXCHANGE_SECRET: z.string().optional(),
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
  /** Số lượt mở quà cơ bản / ngày (CHG-022), 1–10 */
  dailyDrawLimit: number;
  /** Lượt thưởng chia sẻ / ngày (CHG-021), 0 = tắt, tối đa 1 */
  shareBonusDrawsPerDay: number;
  /** Ngày tháng 12 được gấp đôi lượt thưởng chia sẻ (CHG-029) */
  shareBonusDoubleDays: number[];
  /** Chuỗi chăm chỉ + mở bù cuối tuần (CHG-030) */
  weekendMakeupEnabled: boolean;
  winnerTickerEnabled: boolean;
  announcementPopupEnabled: boolean;
  /** Đổi quà Giáng sinh (CHG-037). null = chưa cấu hình → chưa phát số được. Không đổi sau khi đã phát số */
  exchangeSecret: string | null;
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
    dailyDrawLimit: e.DAILY_DRAW_LIMIT,
    shareBonusDrawsPerDay: e.SHARE_BONUS_DRAWS_PER_DAY,
    shareBonusDoubleDays: e.SHARE_BONUS_DOUBLE_DAYS,
    weekendMakeupEnabled: e.WEEKEND_MAKEUP_ENABLED === "true",
    winnerTickerEnabled: e.WINNER_TICKER_ENABLED === "true",
    announcementPopupEnabled: e.ANNOUNCEMENT_POPUP_ENABLED === "true",
    exchangeSecret: (e.EXCHANGE_SECRET?.trim().length ?? 0) >= 32 ? e.EXCHANGE_SECRET!.trim() : null,
    fakeNow: e.NODE_ENV === "production" ? null : e.FAKE_NOW?.trim() || null,
  };
}
