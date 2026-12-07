// Lõi nghiệp vụ mở quà (UC-004): random có trọng số, số lượng, mã, thẻ "làm theo ý mình", idempotent.
import { randomInt } from "node:crypto";
import { and, asc, eq, isNull, lt, or, sql } from "drizzle-orm";
import type { GiftSnapshot, OpenDto } from "../../shared/api-types";
import { answersLocked, decemberKey } from "../../shared/calendar";
import { LUCK_DEFAULT_TEXT, WISH_DEFAULT_TEXT, type GiftType } from "../../shared/gift-types";
import type { DB, DbOrTx } from "../db/client";
import { dailyOpens, giftCodes, gifts, users, type DailyOpenRow, type GiftRow } from "../db/schema";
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

export async function findOpen(db: DbOrTx, userId: string, dateKey: string): Promise<DailyOpenRow | null> {
  const [row] = await db
    .select()
    .from(dailyOpens)
    .where(and(eq(dailyOpens.userId, userId), eq(dailyOpens.day, dateKey)))
    .limit(1);
  return row ?? null;
}

/**
 * Mở quà ngày `dateKey` cho `userId` trong 1 transaction.
 * Khóa dòng user → 2 tab / 2 thiết bị bấm cùng lúc chỉ tạo 1 kết quả (BR-018).
 */
export async function openGift(
  db: DB,
  userId: string,
  dateKey: string,
  at: Date,
  rand?: (max: number) => number,
): Promise<{ open: DailyOpenRow; alreadyOpened: boolean }> {
  return db.transaction(async (tx) => {
    await tx.select({ id: users.id }).from(users).where(eq(users.id, userId)).for("update");

    const existing = await findOpen(tx, userId, dateKey);
    if (existing) return { open: existing, alreadyOpened: true };

    // BR-015: đã có thẻ "làm theo ý mình" thì loại thẻ khỏi random của người này
    const wish = await tx
      .select({ id: dailyOpens.id })
      .from(dailyOpens)
      .where(and(eq(dailyOpens.userId, userId), sql`${dailyOpens.snapshot}->>'type' = 'wish'`))
      .limit(1);
    const hasWish = wish.length > 0;

    let candidates = await tx.select().from(gifts).where(eligibleGiftWhere).orderBy(asc(gifts.createdAt), asc(gifts.id)).for("update");
    if (hasWish) candidates = candidates.filter((g) => g.type !== "wish");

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
          giftId: g.id,
          snapshot: giftSnapshot(g),
          codeId: code?.id ?? null,
          code: code?.code ?? null,
          openedAt: at,
        })
        .returning();
      return { open: row, alreadyOpened: false };
    }

    // BR-016: kho không còn quà hợp lệ → "Chúc may mắn lần sau"
    const [row] = await tx
      .insert(dailyOpens)
      .values({ userId, day: dateKey, giftId: null, snapshot: FALLBACK_SNAPSHOT, openedAt: at })
      .returning();
    return { open: row, alreadyOpened: false };
  });
}

/** Kho không còn quà hợp lệ nào (BR-016 – báo cho admin) */
export async function isStockEmpty(db: DbOrTx): Promise<boolean> {
  const rows = await db.select({ id: gifts.id, type: gifts.type, delivery: gifts.delivery }).from(gifts).where(eligibleGiftWhere).limit(50);
  return rows.length === 0;
}

export function toOpenDto(o: DailyOpenRow, eventYear: number, todayKey: string): OpenDto {
  const day = Number(o.day.slice(8, 10));
  return {
    day,
    date: o.day,
    openedAt: o.openedAt.toISOString(),
    // Đáp án chỉ lộ sau khi người chơi đã trả lời (hoặc khi hết hạn trả lời)
    gift: o.snapshot.solution && o.answer == null && !answersLocked(todayKey, eventYear) ? { ...o.snapshot, solution: null } : o.snapshot,
    code: o.code,
    answer: o.answer,
    answeredAt: o.answeredAt?.toISOString() ?? null,
    answerEdited: o.answerEdited,
    answerLocked: answersLocked(todayKey, eventYear),
  };
}

export { decemberKey };
