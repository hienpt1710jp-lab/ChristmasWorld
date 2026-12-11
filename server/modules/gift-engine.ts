// Lõi nghiệp vụ mở quà (UC-004): random có trọng số, số lượng, mã, thẻ "làm theo ý mình", idempotent.
import { randomInt } from "node:crypto";
import { and, asc, count, eq, isNull, lt, or, sql } from "drizzle-orm";
import type { GiftSnapshot, OpenDto } from "../../shared/api-types";
import { answersLocked, decemberKey } from "../../shared/calendar";
import { LUCK_DEFAULT_TEXT, WISH_DEFAULT_TEXT, type GiftType } from "../../shared/gift-types";
import type { DB, DbOrTx } from "../db/client";
import { dailyOpens, giftCodes, gifts, posts, users, type DailyOpenRow, type GiftRow } from "../db/schema";
import { HttpError } from "../lib/http";
import { isMakeupOpen } from "../../shared/streak";
import { publicGift } from "./member-wish";
import { uploadUrl } from "../lib/images";

/** Quà còn hợp lệ cho random: đang hiện, còn số lượng, trọng số ≥ 1 (BR-013, BR-014) */
export const eligibleGiftWhere = and(
  eq(gifts.status, "visible"),
  or(isNull(gifts.quantityLimit), lt(gifts.issuedCount, gifts.quantityLimit)),
  sql`${gifts.weight} >= 1`,
);

/** Random có trọng số: P = weight / Σweight (BR-017) */
export function weightedPick<T extends { weight: number }>(items: T[], rand: (max: number) => number = randomInt): T {
  const total = items.reduce((s, g) => s + g.weight, 0);
  let r = rand(total);
  for (const g of items) {
    if (r < g.weight) return g;
    r -= g.weight;
  }
  return items[items.length - 1];
}

export function giftSnapshot(g: GiftRow): GiftSnapshot {
  const type = g.type as GiftType;
  let content = g.content;
  if (!content.trim() && type === "wish") content = WISH_DEFAULT_TEXT;
  if (!content.trim() && type === "luck") content = LUCK_DEFAULT_TEXT;
  return {
    type,
    title: g.title,
    content,
    solution: type === "riddle" ? g.solution?.trim() || null : null,
    url: g.url,
    imageUrl: uploadUrl(g.imagePath),
    delivery: type === "voucher" || type === "phone_card" ? g.delivery : null,
    // CHG-029: thẻ ước của thành viên – giữ người tặng ở server kể cả khi dòng quà bị xóa
    ...(g.giverUserId ? { giverUserId: g.giverUserId } : {}),
  };
}

export const FALLBACK_SNAPSHOT: GiftSnapshot = {
  type: "luck",
  title: "Chúc may mắn lần sau!",
  content: LUCK_DEFAULT_TEXT,
  url: null,
  imageUrl: null,
  delivery: null,
  fallback: true,
};

/** Kết quả của một lượt trong ngày (mặc định lượt 1 – như R1 khi mỗi ngày chỉ 1 lượt) */
export async function findOpen(db: DbOrTx, userId: string, dateKey: string, drawNo = 1): Promise<DailyOpenRow | null> {
  const [row] = await db
    .select()
    .from(dailyOpens)
    .where(and(eq(dailyOpens.userId, userId), eq(dailyOpens.day, dateKey), eq(dailyOpens.drawNo, drawNo)))
    .limit(1);
  return row ?? null;
}

/** Mọi kết quả của một ngày, theo thứ tự lượt 1..N (CHG-022) */
export async function listOpens(db: DbOrTx, userId: string, dateKey: string): Promise<DailyOpenRow[]> {
  return db
    .select()
    .from(dailyOpens)
    .where(and(eq(dailyOpens.userId, userId), eq(dailyOpens.day, dateKey)))
    .orderBy(asc(dailyOpens.drawNo));
}

/** Cấu hình số lượt (BR-041): đọc từ `.env` khi khởi động server */
export interface DrawConfig {
  /** DAILY_DRAW_LIMIT, 1–10 */
  dailyLimit: number;
  /** SHARE_BONUS_DRAWS_PER_DAY, 0–1 (0 = tắt) */
  shareBonusPerDay: number;
  /** SHARE_BONUS_DOUBLE_DAYS: ngày tháng 12 được gấp đôi lượt thưởng (CHG-029, BR-068) */
  doubleDays?: number[];
}

/** Mặc định = hành vi R1: 1 lượt / ngày, không có lượt thưởng */
export const R1_DRAW_CONFIG: DrawConfig = { dailyLimit: 1, shareBonusPerDay: 0 };

export const drawConfigOf = (c: { dailyDrawLimit: number; shareBonusDrawsPerDay: number; shareBonusDoubleDays?: number[] }): DrawConfig => ({
  dailyLimit: c.dailyDrawLimit,
  shareBonusPerDay: c.shareBonusDrawsPerDay,
  doubleDays: c.shareBonusDoubleDays ?? [],
});

/** Số lượt thưởng khi chia sẻ ở ngày `dateKey` (CHG-029, BR-068): ngày thuộc SHARE_BONUS_DOUBLE_DAYS được gấp đôi */
export function bonusAmountFor(cfg: DrawConfig, dateKey: string): number {
  if (cfg.shareBonusPerDay <= 0) return 0;
  const dd = Number(dateKey.slice(8, 10));
  const doubled = dateKey.slice(5, 7) === "12" && (cfg.doubleDays ?? []).includes(dd);
  return cfg.shareBonusPerDay * (doubled ? 2 : 1);
}

export interface DrawBudget {
  /** Lượt cơ bản (DAILY_DRAW_LIMIT) */
  base: number;
  /** Lượt thưởng đã nhận trong ngày (0..SHARE_BONUS_DRAWS_PER_DAY) */
  bonus: number;
  /** Tổng lượt trong ngày = base + bonus */
  total: number;
  /** Số lượt đã mở */
  used: number;
  /** Còn lại (≥ 0) */
  left: number;
}

/** Số lượt thưởng đã nhận ở `dateKey` – bài chia sẻ đầu tiên trong ngày đã cộng lượt (BR-036); 14/12 = 2 (CHG-029) */
export async function bonusReceived(db: DbOrTx, userId: string, dateKey: string, cfg: DrawConfig): Promise<number> {
  if (cfg.shareBonusPerDay <= 0) return 0;
  const [r] = await db
    .select({ n: count() })
    .from(posts)
    .where(and(eq(posts.authorUserId, userId), eq(posts.bonusDay, dateKey)));
  return (r?.n ?? 0) > 0 ? bonusAmountFor(cfg, dateKey) : 0;
}

export function makeBudget(cfg: DrawConfig, bonus: number, used: number): DrawBudget {
  const total = cfg.dailyLimit + bonus;
  return { base: cfg.dailyLimit, bonus, total, used, left: Math.max(0, total - used) };
}

export async function drawBudget(db: DbOrTx, userId: string, dateKey: string, cfg: DrawConfig): Promise<DrawBudget> {
  const [bonus, [r]] = await Promise.all([
    bonusReceived(db, userId, dateKey, cfg),
    db
      .select({ n: count() })
      .from(dailyOpens)
      .where(and(eq(dailyOpens.userId, userId), eq(dailyOpens.day, dateKey))),
  ]);
  return makeBudget(cfg, bonus, r?.n ?? 0);
}

export const LIMIT_REACHED_MESSAGE = "Hôm nay bạn đã mở hết lượt. Hẹn gặp lại ngày mai!";

export interface OpenOptions {
  /** Số lượt cơ bản / thưởng. Mặc định = R1 (1 lượt, không thưởng) */
  config?: DrawConfig;
  /** Lượt muốn mở (1..N). Có → idempotent theo lượt: bấm đúp / 2 tab cùng xin lượt k chỉ tạo 1 kết quả.
   *  Không có → "lượt kế tiếp"; riêng khi mỗi ngày chỉ 1 lượt thì bấm lại trả về kết quả cũ (như R1) */
  drawNo?: number;
  /** Yêu cầu tới trong 10 s sau 00:00 nhưng vẫn tính ngày cũ (EC-03): chỉ được tối đa 1 lượt (BR-042) */
  grace?: boolean;
}

/**
 * Mở quà ngày `dateKey` cho `userId` trong 1 transaction.
 * Khóa dòng user → 2 tab / 2 thiết bị bấm cùng lúc không bao giờ vượt số lượt và không tạo trùng (BR-018).
 * Lượt cơ bản dùng trước, lượt thưởng sau (BR-041); mỗi lượt là một lần random độc lập (BR-013 → BR-017).
 */
export async function openGift(
  db: DB,
  userId: string,
  dateKey: string,
  at: Date,
  rand?: (max: number) => number,
  opts: OpenOptions = {},
): Promise<{ open: DailyOpenRow; alreadyOpened: boolean; budget: DrawBudget }> {
  const cfg = opts.config ?? R1_DRAW_CONFIG;
  return db.transaction(async (tx) => {
    await tx.select({ id: users.id }).from(users).where(eq(users.id, userId)).for("update");

    const opens = await listOpens(tx, userId, dateKey);
    const bonus = await bonusReceived(tx, userId, dateKey, cfg);
    const budgetNow = makeBudget(cfg, bonus, opens.length);
    const done = (open: DailyOpenRow, alreadyOpened: boolean, used = opens.length) => ({ open, alreadyOpened, budget: makeBudget(cfg, bonus, used) });

    // Lượt đã mở → trả lại đúng kết quả cũ (idempotent)
    if (opts.drawNo != null) {
      const same = opens.find((o) => o.drawNo === opts.drawNo);
      if (same) return done(same, true);
    } else if (opens.length > 0 && budgetNow.total <= 1) {
      return done(opens[0], true); // R1: mỗi ngày 1 lượt – bấm lại chỉ xem lại quà
    }

    if (opens.length >= budgetNow.total) {
      throw new HttpError(400, "DAILY_LIMIT_REACHED", LIMIT_REACHED_MESSAGE);
    }
    const drawNo = opens.length + 1;
    if (opts.drawNo != null && opts.drawNo !== drawNo) {
      throw new HttpError(400, "DRAW_OUT_OF_ORDER", "Hãy mở lượt kế tiếp trước nhé.");
    }
    if (opts.grace) {
      // BR-042: mở bù 10 s sau nửa đêm chỉ được 1 lượt (lượt mở sau 00:00 của ngày đó)
      const dayEnd = Date.parse(`${dateKey}T00:00:00+07:00`) + 24 * 60 * 60 * 1000;
      if (opens.some((o) => o.openedAt.getTime() >= dayEnd)) {
        throw new HttpError(400, "DAILY_LIMIT_REACHED", LIMIT_REACHED_MESSAGE);
      }
    }
    const isBonus = drawNo > cfg.dailyLimit;

    // BR-015: đã có thẻ "làm theo ý mình" thì loại thẻ khỏi random của người này
    const wish = await tx
      .select({ id: dailyOpens.id })
      .from(dailyOpens)
      .where(and(eq(dailyOpens.userId, userId), sql`${dailyOpens.snapshot}->>'type' = 'wish'`))
      .limit(1);
    const hasWish = wish.length > 0;

    let candidates = await tx.select().from(gifts).where(eligibleGiftWhere).orderBy(asc(gifts.createdAt), asc(gifts.id)).for("update");
    if (hasWish) candidates = candidates.filter((g) => g.type !== "wish");
    // BR-067: người tặng không trúng thẻ ước của chính mình
    candidates = candidates.filter((g) => g.giverUserId !== userId);

    while (candidates.length > 0) {
      const g = weightedPick(candidates, rand);
      let code: { id: string; code: string } | null = null;
      const usesCodes = (g.type === "voucher" || g.type === "phone_card") && g.delivery === "code";
      if (usesCodes) {
        // BR-026: mỗi người trúng nhận 1 mã riêng, không trùng
        const [c] = await tx
          .select({ id: giftCodes.id, code: giftCodes.code })
          .from(giftCodes)
          .where(and(eq(giftCodes.giftId, g.id), isNull(giftCodes.assignedTo)))
          .orderBy(asc(giftCodes.seq))
          .limit(1)
          .for("update", { skipLocked: true });
        if (!c) {
          candidates = candidates.filter((x) => x.id !== g.id);
          continue;
        }
        code = c;
        await tx.update(giftCodes).set({ assignedTo: userId, assignedAt: at }).where(eq(giftCodes.id, c.id));
      }
      await tx
        .update(gifts)
        .set({ issuedCount: sql`${gifts.issuedCount} + 1` })
        .where(eq(gifts.id, g.id));
      const [row] = await tx
        .insert(dailyOpens)
        .values({
          userId,
          day: dateKey,
          drawNo,
          isBonus,
          giftId: g.id,
          snapshot: giftSnapshot(g),
          codeId: code?.id ?? null,
          code: code?.code ?? null,
          openedAt: at,
        })
        .returning();
      return done(row, false, drawNo);
    }

    // BR-016: kho không còn quà hợp lệ → "Chúc may mắn lần sau" (tính riêng cho từng lượt)
    const [row] = await tx
      .insert(dailyOpens)
      .values({ userId, day: dateKey, drawNo, isBonus, giftId: null, snapshot: FALLBACK_SNAPSHOT, openedAt: at })
      .returning();
    return done(row, false, drawNo);
  });
}

/** Kho không còn quà hợp lệ nào (BR-016 – báo cho admin) */
export async function isStockEmpty(db: DbOrTx): Promise<boolean> {
  const rows = await db.select({ id: gifts.id, type: gifts.type, delivery: gifts.delivery }).from(gifts).where(eligibleGiftWhere).limit(50);
  return rows.length === 0;
}

/**
 * @param drawsTotal tổng số lượt của ngày đó (hôm nay: lượt cơ bản + thưởng đã nhận; ngày trước: số kết quả đã mở) – cho nhãn "Lượt i / N"
 */
export function toOpenDto(o: DailyOpenRow, eventYear: number, todayKey: string, drawsTotal = 1, names?: Map<string, string>): OpenDto {
  const snap = publicGift(o.snapshot, names);
  const day = Number(o.day.slice(8, 10));
  return {
    day,
    date: o.day,
    drawNo: o.drawNo,
    isBonus: o.isBonus,
    drawsTotal: Math.max(drawsTotal, o.drawNo),
    openedAt: o.openedAt.toISOString(),
    // Đáp án chỉ lộ sau khi người chơi đã trả lời (hoặc khi hết hạn trả lời)
    gift: snap.solution && o.answer == null && !answersLocked(todayKey, eventYear) ? { ...snap, solution: null } : snap,
    code: o.code,
    answer: o.answer,
    answeredAt: o.answeredAt?.toISOString() ?? null,
    answerEdited: o.answerEdited,
    answerLocked: answersLocked(todayKey, eventYear),
    ...(isMakeupOpen(o.day, o.openedAt) ? { isMakeup: true } : {}),
  };
}

export { decemberKey };
