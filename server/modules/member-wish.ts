// CHG-029: lời mời Premium + thẻ ước của thành viên (BR-057, BR-058, BR-065 → BR-067).
import { eq, inArray } from "drizzle-orm";
import type { GiftSnapshot } from "../../shared/api-types";
import { memberWishText, type PremiumChoice } from "../../shared/names";
import type { DbOrTx } from "../db/client";
import { settings, users } from "../db/schema";

export const premiumKey = (userId: string) => `premium_offer:${userId}`;

export interface PremiumRecord {
  choice: PremiumChoice;
  at: string;
  source: "popup" | "profile";
  giftId?: string;
}

export async function getPremium(db: DbOrTx, userId: string): Promise<PremiumRecord | null> {
  const [row] = await db.select().from(settings).where(eq(settings.key, premiumKey(userId))).limit(1);
  const v = row?.value as PremiumRecord | undefined;
  return v && (v.choice === "yes" || v.choice === "no") ? v : null;
}

export const getPremiumChoice = async (db: DbOrTx, userId: string): Promise<PremiumChoice | null> => (await getPremium(db, userId))?.choice ?? null;

export async function setPremium(db: DbOrTx, userId: string, rec: PremiumRecord): Promise<void> {
  await db
    .insert(settings)
    .values({ key: premiumKey(userId), value: rec, updatedBy: userId })
    .onConflictDoUpdate({ target: settings.key, set: { value: rec, updatedAt: new Date(), updatedBy: userId } });
}

/** Tên hiện tại của những người tặng xuất hiện trong các bản chụp quà */
export async function giverNames(db: DbOrTx, snaps: GiftSnapshot[]): Promise<Map<string, string>> {
  const ids = [...new Set(snaps.map((s) => s.giverUserId).filter((x): x is string => !!x))];
  if (ids.length === 0) return new Map();
  const rows = await db.select({ id: users.id, name: users.username }).from(users).where(inArray(users.id, ids));
  return new Map(rows.map((r) => [r.id, r.name]));
}

/** Bản chụp gửi cho người chơi: bỏ id người tặng, điền câu thẻ ước theo tên HIỆN TẠI (BR-066) */
export function publicGift(s: GiftSnapshot, names?: Map<string, string>): GiftSnapshot {
  if (!s.giverUserId) return s;
  const { giverUserId, ...rest } = s;
  const name = names?.get(giverUserId) ?? "Một thành viên";
  return { ...rest, content: memberWishText(name), giver: { name } };
}
