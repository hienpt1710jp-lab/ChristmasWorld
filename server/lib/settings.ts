import { eq } from "drizzle-orm";
import type { DbOrTx } from "../db/client";
import { settings } from "../db/schema";

export const START_DAY_KEY = "calendar_start_day";

/** Ngày bắt đầu lịch (FR-028) – số ngày trong tháng 12, null = chưa đặt */
export async function getStartDay(db: DbOrTx): Promise<number | null> {
  const [row] = await db.select().from(settings).where(eq(settings.key, START_DAY_KEY)).limit(1);
  const v = row?.value;
  return typeof v === "number" ? v : null;
}

export async function setStartDay(db: DbOrTx, day: number, actorId: string | null): Promise<void> {
  await db
    .insert(settings)
    .values({ key: START_DAY_KEY, value: day, updatedBy: actorId })
    .onConflictDoUpdate({ target: settings.key, set: { value: day, updatedAt: new Date(), updatedBy: actorId } });
}
