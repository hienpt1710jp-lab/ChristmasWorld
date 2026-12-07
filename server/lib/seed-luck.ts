import { readFileSync } from "node:fs";
import path from "node:path";
import { and, eq } from "drizzle-orm";
import type { DbOrTx } from "../db/client";
import { gifts, users } from "../db/schema";
import { ROOT_DIR } from "./paths";

/** Nạp kho quà "Chúc may mắn" từ seed/luck-gifts.json. Chạy lại nhiều lần an toàn: bỏ qua lời nhắn đã có. */
export async function seedLuckGifts(db: DbOrTx): Promise<{ added: number; skipped: number }> {
  const messages: string[] = JSON.parse(readFileSync(path.join(ROOT_DIR, "seed", "luck-gifts.json"), "utf8"));
  const [sa] = await db.select({ id: users.id }).from(users).where(eq(users.role, "super_admin")).limit(1);
  const existing = new Set(
    (await db.select({ content: gifts.content }).from(gifts).where(eq(gifts.type, "luck"))).map((r) => r.content),
  );
  const rows = messages
    .map((m) => m.trim())
    .filter((m) => m && !existing.has(m))
    .map((content) => ({ type: "luck", title: "Chúc may mắn lần sau!", content, weight: 1, quantityLimit: 1, createdBy: sa?.id ?? null }));
  if (rows.length) await db.insert(gifts).values(rows);
  return { added: rows.length, skipped: messages.length - rows.length };
}
