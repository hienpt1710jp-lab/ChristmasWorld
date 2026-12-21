import { sql } from "drizzle-orm";
import { bigserial, boolean, index, integer, jsonb, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import type { GiftSnapshot } from "../../shared/api-types";

const ts = (name: string) => timestamp(name, { withTimezone: true, mode: "date" });

/** Tài khoản – Admin / Super Admin là tài khoản tham gia có thêm vai trò (ROLE-01) */
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  username: text("username").notNull(),
  usernameLower: text("username_lower").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  displayName: text("display_name").notNull().default(""),
  avatarPath: text("avatar_path"),
  interestTags: text("interest_tags").array().notNull().default(sql`'{}'::text[]`),
  interestNote: text("interest_note").notNull().default(""),
  role: text("role", { enum: ["participant", "admin", "super_admin"] }).notNull().default("participant"),
  noticeSeenVersion: integer("notice_seen_version").notNull().default(0),
  /** Tắt tài khoản (xóa mềm): NULL = đang hoạt động. Giữ nguyên toàn bộ lịch sử */
  deactivatedAt: ts("deactivated_at"),
  createdAt: ts("created_at").notNull().defaultNow(),
  updatedAt: ts("updated_at").notNull().defaultNow(),
});

export const sessions = pgTable(
  "sessions",
  {
    id: text("id").primaryKey(), // SHA-256 của token trong cookie
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: ts("created_at").notNull().defaultNow(),
    expiresAt: ts("expires_at").notNull(),
    lastSeenAt: ts("last_seen_at").notNull().defaultNow(),
    userAgent: text("user_agent"),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: ts("updated_at").notNull().defaultNow(),
  updatedBy: uuid("updated_by"),
});

export const gifts = pgTable(
  "gifts",
  {
  id: uuid("id").primaryKey().defaultRandom(),
  type: text("type").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull().default(""),
  /** Đáp án (Câu đố) – chỉ hiện cho người chơi sau khi họ trả lời */
  solution: text("solution"),
  url: text("url"),
  imagePath: text("image_path"),
  delivery: text("delivery", { enum: ["code", "hand"] }),
  /** null = không giới hạn. Quà "hiện mã": = tổng số mã */
  quantityLimit: integer("quantity_limit"),
  issuedCount: integer("issued_count").notNull().default(0),
  weight: integer("weight").notNull().default(1),
  status: text("status", { enum: ["visible", "hidden"] }).notNull().default("visible"),
  createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
  /** CHG-029: thẻ ước của thành viên – người tặng (Premium). Mỗi tài khoản tối đa 1 thẻ (BR-065). Không bao giờ ra DTO người chơi (BR-066) */
  giverUserId: uuid("giver_user_id").references(() => users.id, { onDelete: "set null" }),
  createdAt: ts("created_at").notNull().defaultNow(),
  updatedAt: ts("updated_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("gifts_giver_uq").on(t.giverUserId).where(sql`${t.giverUserId} is not null`)],
);

export const giftCodes = pgTable(
  "gift_codes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** Thứ tự nhập – mã nhập trước được cấp trước */
    seq: bigserial("seq", { mode: "number" }).notNull(),
    giftId: uuid("gift_id")
      .notNull()
      .references(() => gifts.id, { onDelete: "cascade" }),
    code: text("code").notNull(),
    assignedTo: uuid("assigned_to").references(() => users.id, { onDelete: "set null" }),
    assignedAt: ts("assigned_at"),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("gift_codes_gift_code_uq").on(t.giftId, t.code), index("gift_codes_gift_idx").on(t.giftId)],
);

/**
 * Kết quả mở quà – mỗi lượt một dòng (BR-010, BR-018, BR-041).
 * (tài khoản, ngày, draw_no) duy nhất; draw_no chạy liên tục 1..N trong ngày (CHG-022).
 * Dữ liệu cũ: draw_no = 1, is_bonus = false.
 */
export const dailyOpens = pgTable(
  "daily_opens",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    day: text("day").notNull(), // YYYY-MM-DD giờ VN
    /** Lượt thứ mấy trong ngày: 1..N liên tục. Lượt cơ bản dùng trước, lượt thưởng sau */
    drawNo: integer("draw_no").notNull().default(1),
    /** Lượt thưởng chia sẻ (CHG-021) */
    isBonus: boolean("is_bonus").notNull().default(false),
    giftId: uuid("gift_id").references(() => gifts.id, { onDelete: "set null" }),
    snapshot: jsonb("snapshot").$type<GiftSnapshot>().notNull(), // BR-019
    codeId: uuid("code_id"),
    code: text("code"),
    answer: text("answer"),
    answeredAt: ts("answered_at"),
    answerEdited: boolean("answer_edited").notNull().default(false),
    openedAt: ts("opened_at").notNull().defaultNow(),
    deliveredAt: ts("delivered_at"), // DQ-01
    deliveredBy: uuid("delivered_by"),
  },
  (t) => [uniqueIndex("daily_opens_user_day_draw_uq").on(t.userId, t.day, t.drawNo), index("daily_opens_gift_idx").on(t.giftId)],
);

/**
 * Bài chia sẻ ở Quảng trường (CHG-021, BR-033 → BR-040).
 * Luôn ẩn danh: `authorUserId` và `bonusDay` CHỈ có ở bài nhận lượt thưởng và CHỈ dùng để xác thực /
 * chống trùng lượt thưởng (các bài khác để NULL); không bao giờ đưa vào DTO, log, trang quản trị
 * hay file backup (BR-034).
 */
export const posts = pgTable(
  "posts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    content: text("content").notNull(), // 5–300 ký tự sau trim
    /** bauble | star | sock | bell | letter – hệ thống chọn ngẫu nhiên (BR-038) */
    ornamentShape: text("ornament_shape", { enum: ["bauble", "star", "sock", "bell", "letter"] }).notNull(),
    /** Chỉ số màu 0–3 (hệ thống chọn ngẫu nhiên) */
    ornamentColor: integer("ornament_color").notNull().default(0),
    /** CHG-024: tên người chúc do người viết TỰ NHẬP cho bài này (1–30 ký tự); NULL = "Ẩn danh". Là nội dung công khai, không liên quan tài khoản */
    signature: text("signature"),
    createdAt: ts("created_at").notNull().defaultNow(),
    authorUserId: uuid("author_user_id").references(() => users.id, { onDelete: "set null" }),
    /** Ngày VN (YYYY-MM-DD) mà bài này đã cộng lượt thưởng cho tác giả; NULL = bài không cộng lượt */
    bonusDay: text("bonus_day"),
  },
  (t) => [
    index("posts_created_idx").on(t.createdAt, t.id),
    // 1 lượt thưởng / (tài khoản, ngày) – idempotent kể cả 2 tab gửi cùng lúc (BR-036, BR-040)
    uniqueIndex("posts_bonus_user_day_uq").on(t.authorUserId, t.bonusDay).where(sql`${t.bonusDay} is not null`),
  ],
);

/**
 * Chi phí ban tổ chức đã chi (CHG-035). Chỉ Admin / Super Admin xem và ghi.
 * `amount` là tổng số tiền (VNĐ, số nguyên) của khoản chi đó – không phải đơn giá; `quantity` chỉ để tham khảo, có thể bỏ trống.
 */
export const expenses = pgTable(
  "expenses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    productName: text("product_name").notNull(),
    quantity: integer("quantity"),
    amount: integer("amount").notNull(),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: ts("created_at").notNull().defaultNow(),
    updatedAt: ts("updated_at").notNull().defaultNow(),
  },
  (t) => [index("expenses_created_idx").on(t.createdAt, t.id)],
);

/**
 * Số đổi quà đã phát (CHG-037). Cố ý KHÔNG có cột user id: chủ số chỉ nhận ra được bằng
 * `holder_hash` = HMAC-SHA256(EXCHANGE_SECRET, users.id). Theo id vì tên đổi được (CHG-029).
 */
export const exchangeNumbers = pgTable("exchange_numbers", {
  holderHash: text("holder_hash").primaryKey(),
  number: integer("number").notNull().unique(),
  issuedAt: ts("issued_at").notNull().defaultNow(),
  /** Đã bấm "Đã ghi số" */
  ackAt: ts("ack_at"),
});

/** Kết quả quay đổi quà (CHG-037). `gift_number` NULL = đã chọn người nhận, đang chờ quay số (tối đa 1 dòng) */
export const exchangeDraws = pgTable("exchange_draws", {
  seq: integer("seq").primaryKey(),
  recipientUserId: uuid("recipient_user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  giftNumber: integer("gift_number").unique(),
  createdAt: ts("created_at").notNull().defaultNow(),
  drawnAt: ts("drawn_at"),
  drawnBy: uuid("drawn_by"),
});

/** Nhật ký quản trị (DATA-01) */
export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  actorId: uuid("actor_id"),
  action: text("action").notNull(),
  targetType: text("target_type"),
  targetId: text("target_id"),
  detail: jsonb("detail"),
  createdAt: ts("created_at").notNull().defaultNow(),
});

export type UserRow = typeof users.$inferSelect;
export type GiftRow = typeof gifts.$inferSelect;
export type DailyOpenRow = typeof dailyOpens.$inferSelect;
export type PostRow = typeof posts.$inferSelect;
export type ExpenseRow = typeof expenses.$inferSelect;
