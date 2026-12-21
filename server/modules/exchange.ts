import { createHmac, randomInt } from "node:crypto";
import { and, asc, eq, isNull } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import { decemberKey, vnDateKey } from "../../shared/calendar";
import { EXCHANGE_LAST_DAY, exchangeCode, pickGiftNumber, type ExchangeAdminDto, type MyExchangeDto } from "../../shared/exchange";
import type { DbOrTx } from "../db/client";
import { exchangeDraws, exchangeNumbers, users } from "../db/schema";
import { audit } from "../lib/audit";
import { requireAdmin, requireSuperAdmin, requireUser } from "../lib/auth";
import { now } from "../lib/clock";
import { conflict } from "../lib/http";

// CHG-037 Đổi quà Giáng sinh. Ba luật bắt buộc:
// 1. Máy chủ chọn kết quả và lưu trước khi vòng quay chạy.
// 2. Không ai nhận số của chính mình (shared/exchange.ts).
// 3. Không API nào trả số / mã của người khác cho người thường; API admin không trả cặp tài khoản ↔ số.

const NOT_CONFIGURED = "Chưa cấu hình EXCHANGE_SECRET trong .env – chưa phát số được.";
const MISMATCH = "EXCHANGE_SECRET không khớp với lúc phát số. Đặt lại đúng khóa cũ trong .env rồi khởi động lại máy chủ.";
const RACE = "Trang đang cũ – một thao tác khác vừa chạy. Hãy tải lại.";

const byName = new Intl.Collator("vi").compare;

/** Trùng khóa (2 thao tác cùng lúc) – pg và PGlite cùng trả mã 23505, Drizzle bọc trong `cause` */
function isUniqueViolation(e: unknown): boolean {
  const err = e as { code?: string; cause?: { code?: string } };
  return err?.code === "23505" || err?.cause?.code === "23505";
}

export async function exchangeRoutes(app: FastifyInstance) {
  const { db, config } = app;
  const secret = config.exchangeSecret;
  const hashOf = (key: string, userId: string) => createHmac("sha256", key).update(userId).digest("hex");

  // Số bí mật: không để trình duyệt / proxy lưu lại bất kỳ phản hồi nào
  app.addHook("onRequest", async (_req, reply) => {
    reply.header("cache-control", "no-store");
  });

  /** Toàn bộ dữ liệu của cuộc đổi quà; `holders` = tài khoản có số (kể cả đã tắt sau khi phát) */
  async function load(tx: DbOrTx) {
    const accounts = await tx.select({ id: users.id, name: users.username, deactivatedAt: users.deactivatedAt }).from(users);
    const numbers = await tx.select().from(exchangeNumbers).orderBy(asc(exchangeNumbers.number));
    const draws = await tx.select().from(exchangeDraws).orderBy(asc(exchangeDraws.seq));
    const byHash = new Map(numbers.map((n) => [n.holderHash, n]));
    const holders = secret
      ? accounts.flatMap((u) => {
          const row = byHash.get(hashOf(secret, u.id));
          return row ? [{ ...u, number: row.number, ackAt: row.ackAt }] : [];
        })
      : [];
    holders.sort((a, b) => byName(a.name, b.name));
    const mismatch = !!secret && numbers.length > 0 && holders.length === 0;
    return { accounts, numbers, draws, holders, mismatch };
  }

  function requireSecret(mismatch: boolean): string {
    if (!secret) throw conflict(NOT_CONFIGURED, undefined, "EXCHANGE_NOT_CONFIGURED");
    if (mismatch) throw conflict(MISMATCH, undefined, "EXCHANGE_SECRET_MISMATCH");
    return secret;
  }

  async function adminDto(): Promise<ExchangeAdminDto> {
    const { accounts, numbers, draws, holders, mismatch } = await load(db);
    const configured = !!secret && !mismatch;
    const nameOf = new Map(accounts.map((u) => [u.id, u.name]));
    const holderIds = new Set(holders.map((h) => h.id));
    const done = draws.filter((d) => d.giftNumber !== null);
    const received = new Set(done.map((d) => d.recipientUserId));
    const used = new Set(done.map((d) => d.giftNumber));
    const open = draws.find((d) => d.giftNumber === null);
    const active = accounts.filter((u) => !u.deactivatedAt);
    return {
      configured,
      secretMismatch: mismatch,
      activeCount: active.length,
      issuedCount: numbers.length,
      newAccounts: configured && numbers.length ? active.filter((u) => !holderIds.has(u.id)).length : 0,
      ackCount: numbers.filter((n) => n.ackAt).length,
      notAckNames: holders.filter((h) => !h.ackAt).map((h) => h.name),
      table: numbers.map((n) => ({ number: n.number, code: exchangeCode(n.holderHash) })),
      draws: done.map((d) => ({ seq: d.seq, recipientName: nameOf.get(d.recipientUserId) ?? "?", number: d.giftNumber! })),
      pending: open ? { seq: open.seq, recipientName: nameOf.get(open.recipientUserId) ?? "?" } : null,
      remainingNames: holders.filter((h) => !received.has(h.id)).map((h) => h.name),
      remainingNumbers: numbers.map((n) => n.number).filter((n) => !used.has(n)),
    };
  }

  // ---- Người tham gia: chỉ số của chính mình ----

  async function myDto(userId: string): Promise<MyExchangeDto> {
    const [any] = await db.select({ n: exchangeNumbers.number }).from(exchangeNumbers).limit(1);
    const issued = !!any;
    const [mine] = secret
      ? await db.select().from(exchangeNumbers).where(eq(exchangeNumbers.holderHash, hashOf(secret, userId))).limit(1)
      : [];
    return {
      issued,
      visible: issued && vnDateKey(now()) <= decemberKey(config.eventYear, EXCHANGE_LAST_DAY),
      number: mine?.number ?? null,
      code: mine ? exchangeCode(mine.holderHash) : null,
      acknowledged: !!mine?.ackAt,
    };
  }

  app.get("/api/me/exchange", async (req) => {
    const me = requireUser(req);
    return myDto(me.id);
  });

  app.post("/api/me/exchange/ack", async (req) => {
    const me = requireUser(req);
    if (secret) {
      await db
        .update(exchangeNumbers)
        .set({ ackAt: now() })
        .where(and(eq(exchangeNumbers.holderHash, hashOf(secret, me.id)), isNull(exchangeNumbers.ackAt)));
    }
    return myDto(me.id);
  });

  // ---- Admin ----

  app.get("/api/admin/exchange", async (req) => {
    requireAdmin(req);
    return adminDto();
  });

  // Phát số lần đầu (1..N) hoặc phát thêm cho tài khoản mới (N+1…)
  app.post("/api/admin/exchange/issue", async (req) => {
    const me = requireAdmin(req);
    try {
      const issued = await db.transaction(async (tx) => {
        const { accounts, numbers, draws, holders, mismatch } = await load(tx);
        const key = requireSecret(mismatch);
        if (draws.length) throw conflict("Đã bắt đầu quay – không phát thêm số được.");
        const have = new Set(holders.map((h) => h.id));
        const need = accounts.filter((u) => !u.deactivatedAt && !have.has(u.id));
        if (!need.length) throw conflict("Không còn tài khoản nào cần số.");
        // Xáo trộn Fisher–Yates rồi ghi theo thứ tự SỐ: thứ tự dòng trong DB không gợi ra tài khoản nào
        for (let i = need.length - 1; i > 0; i--) {
          const j = randomInt(i + 1);
          [need[i], need[j]] = [need[j], need[i]];
        }
        const from = (numbers.at(-1)?.number ?? 0) + 1;
        await tx.insert(exchangeNumbers).values(need.map((u, i) => ({ holderHash: hashOf(key, u.id), number: from + i })));
        return { count: need.length, from, to: from + need.length - 1 };
      });
      await audit(db, me.id, "exchange.issue", undefined, issued);
    } catch (e) {
      if (isUniqueViolation(e)) throw conflict(RACE);
      throw e;
    }
    return adminDto();
  });

  // Bước 1: chọn người nhận. Đang có lượt chờ quay số → trả lại chính lượt đó (idempotent)
  app.post("/api/admin/exchange/draw-recipient", async (req) => {
    const me = requireAdmin(req);
    try {
      const picked = await db.transaction(async (tx) => {
        const { draws, holders, mismatch } = await load(tx);
        requireSecret(mismatch);
        if (draws.some((d) => d.giftNumber === null)) return null;
        if (holders.length < 2) throw conflict("Cần ít nhất 2 người có số mới quay được.");
        const drawn = new Set(draws.map((d) => d.recipientUserId));
        const remaining = holders.filter((h) => !drawn.has(h.id));
        if (!remaining.length) throw conflict("Đã quay hết – mọi người đều có quà.");
        const who = remaining[randomInt(remaining.length)];
        const seq = (draws.at(-1)?.seq ?? 0) + 1;
        await tx.insert(exchangeDraws).values({ seq, recipientUserId: who.id, createdAt: now() });
        return { seq, name: who.name };
      });
      if (picked) await audit(db, me.id, "exchange.draw_recipient", undefined, picked);
    } catch (e) {
      if (isUniqueViolation(e)) throw conflict(RACE);
      throw e;
    }
    return adminDto();
  });

  // Bước 2: chọn số quà cho người đang chờ
  app.post("/api/admin/exchange/draw-gift", async (req) => {
    const me = requireAdmin(req);
    try {
      const result = await db.transaction(async (tx) => {
        const { accounts, numbers, draws, holders, mismatch } = await load(tx);
        requireSecret(mismatch);
        const open = draws.find((d) => d.giftNumber === null);
        if (!open) throw conflict("Chưa quay người nhận.");
        const done = draws.filter((d) => d.giftNumber !== null);
        const received = new Set(done.map((d) => d.recipientUserId));
        const used = new Set(done.map((d) => d.giftNumber));
        const own = new Map(holders.map((h) => [h.id, h.number]));
        const gift = pickGiftNumber(
          open.recipientUserId,
          holders.filter((h) => !received.has(h.id)).map((h) => h.id),
          numbers.map((n) => n.number).filter((n) => !used.has(n)),
          (id) => own.get(id),
          randomInt,
        );
        const [row] = await tx
          .update(exchangeDraws)
          .set({ giftNumber: gift, drawnAt: now(), drawnBy: me.id })
          .where(and(eq(exchangeDraws.seq, open.seq), isNull(exchangeDraws.giftNumber)))
          .returning();
        if (!row) throw conflict(RACE);
        return { seq: open.seq, name: accounts.find((u) => u.id === open.recipientUserId)?.name ?? "?", number: gift };
      });
      await audit(db, me.id, "exchange.draw_gift", undefined, result);
    } catch (e) {
      if (isUniqueViolation(e)) throw conflict(RACE);
      throw e;
    }
    return adminDto();
  });

  // "Làm lại từ đầu": xóa kết quả quay, giữ nguyên số đã phát
  app.post("/api/admin/exchange/reset", async (req) => {
    const me = requireSuperAdmin(req);
    const removed = await db.delete(exchangeDraws).returning({ seq: exchangeDraws.seq });
    await audit(db, me.id, "exchange.reset", undefined, { count: removed.length });
    return adminDto();
  });
}
