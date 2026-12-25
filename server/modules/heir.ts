import { eq } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import type { HeirClaimResponse, HeirSeenResponse, HeirStateDto } from "../../shared/heir";
import type { DbOrTx } from "../db/client";
import { settings, users } from "../db/schema";
import { audit } from "../lib/audit";
import { requireUser } from "../lib/auth";
import { now } from "../lib/clock";
import { forbidden } from "../lib/http";

// CHG-038 Tìm admin thừa kế. Lưu trong `settings` (không migration):
//   admin_heir          – người thắng; khóa chính nên chỉ MỘT người ghi được, kể cả khi bấm cùng lúc
//   heir_seen:<userId>  – tài khoản đã được hiện popup (chỉ 1 lần, trên mọi thiết bị)
// Người thắng KHÔNG tự được cấp quyền: Super Admin cấp ở trang Người dùng.

const HEIR_KEY = "admin_heir";
const seenKey = (userId: string) => `heir_seen:${userId}`;

export async function heirUserId(db: DbOrTx): Promise<string | null> {
  const [row] = await db.select().from(settings).where(eq(settings.key, HEIR_KEY)).limit(1);
  return (row?.value as { userId: string } | undefined)?.userId ?? null;
}

export async function heirRoutes(app: FastifyInstance) {
  const { db } = app;

  /** Ghi khóa nếu chưa có; true = lần gọi này là lần ghi đầu tiên */
  async function insertOnce(key: string, userId: string): Promise<boolean> {
    const rows = await db
      .insert(settings)
      .values({ key, value: { userId, at: now().toISOString() }, updatedBy: userId })
      .onConflictDoNothing()
      .returning({ key: settings.key });
    return rows.length > 0;
  }

  app.get("/api/me/heir", async (req): Promise<HeirStateDto> => {
    const me = requireUser(req);
    if (me.role !== "participant" || (await heirUserId(db))) return { pending: false };
    const [seen] = await db.select({ key: settings.key }).from(settings).where(eq(settings.key, seenKey(me.id))).limit(1);
    return { pending: !seen };
  });

  // Gọi ngay trước khi hiện popup: 2 tab / 2 máy cùng mở thì chỉ một nơi được hiện
  app.post("/api/me/heir/seen", async (req): Promise<HeirSeenResponse> => {
    const me = requireUser(req);
    if (me.role !== "participant" || (await heirUserId(db))) return { show: false };
    return { show: await insertOnce(seenKey(me.id), me.id) };
  });

  app.post("/api/me/heir/claim", async (req): Promise<HeirClaimResponse> => {
    const me = requireUser(req);
    if (me.role !== "participant") throw forbidden("Chỉ thành viên mới nhận thừa kế được.");
    if (await insertOnce(HEIR_KEY, me.id)) {
      await audit(db, me.id, "heir.claim", { type: "user", id: me.id }, { username: me.username });
      return { won: true, winnerName: me.username };
    }
    const winnerId = await heirUserId(db);
    const [winner] = await db.select({ username: users.username }).from(users).where(eq(users.id, winnerId!)).limit(1);
    return { won: winnerId === me.id, winnerName: winner?.username ?? "Một bạn khác" };
  });
}
