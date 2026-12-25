import { and, asc, desc, eq, ilike, isNotNull, isNull, or, sql } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { AnswerGroupDto, SettingsDto, UserAdminDto, WinnerDto } from "../../shared/api-types";
import { decemberKey, LAST_GIFT_DAY, vnDateKey } from "../../shared/calendar";
import { GIFT_TYPE_META, GIFT_TYPES, type GiftType } from "../../shared/gift-types";
import { dailyOpens, users } from "../db/schema";
import { audit } from "../lib/audit";
import { isMakeupOpen } from "../../shared/streak";
import { giverNames } from "./member-wish";
import { destroyOtherSessions, isProfileComplete, requireAdmin, requireSuperAdmin } from "../lib/auth";
import { heirUserId } from "./heir";
import { now } from "../lib/clock";
import { badRequest, notFound } from "../lib/http";
import { uploadUrl } from "../lib/images";
import { hashPassword } from "../lib/password";
import { getStartDay, setStartDay } from "../lib/settings";
import { passwordSchema } from "./validation";

const ANSWERABLE: GiftType[] = GIFT_TYPES.filter((t) => GIFT_TYPE_META[t].answerable);

export async function adminOtherRoutes(app: FastifyInstance) {
  const { db, config } = app;
  const year = config.eventYear;

  // SCR-010 Câu trả lời (UC-008, BR-024): SA thấy tên, Admin thấy "Ẩn danh"
  app.get("/api/admin/answers", async (req): Promise<{ groups: AnswerGroupDto[] }> => {
    const me = requireAdmin(req);
    const q = z.object({ type: z.enum(GIFT_TYPES).optional(), giftId: z.string().optional() }).parse(req.query);
    const showNames = me.role === "super_admin";
    const typeExpr = sql<string>`${dailyOpens.snapshot}->>'type'`;
    const rows = await db
      .select({ open: dailyOpens, displayName: users.displayName, avatarPath: users.avatarPath })
      .from(dailyOpens)
      .innerJoin(users, eq(users.id, dailyOpens.userId))
      .where(
        and(
          isNotNull(dailyOpens.answer),
          sql`${typeExpr} in (${sql.join(ANSWERABLE.map((t) => sql`${t}`), sql`, `)})`,
          q.type ? sql`${typeExpr} = ${q.type}` : undefined,
          q.giftId ? eq(dailyOpens.giftId, q.giftId) : undefined,
        ),
      )
      .orderBy(desc(dailyOpens.answeredAt));
    const groups = new Map<string, AnswerGroupDto>();
    for (const r of rows) {
      const s = r.open.snapshot;
      const key = r.open.giftId ?? `${s.type}:${s.title}`;
      let g = groups.get(key);
      if (!g) {
        g = { key, giftId: r.open.giftId, type: s.type, title: s.title, question: s.content, answers: [] };
        groups.set(key, g);
      }
      g.answers.push({
        id: r.open.id,
        day: r.open.day,
        answer: r.open.answer ?? "",
        answeredAt: (r.open.answeredAt ?? r.open.openedAt).toISOString(),
        edited: r.open.answerEdited,
        user: showNames ? { displayName: r.displayName, avatarUrl: uploadUrl(r.avatarPath) } : null,
      });
    }
    return { groups: [...groups.values()] };
  });

  // SCR-011 Ai trúng quà gì (FR-024) – chỉ Super Admin (BR-020)
  app.get("/api/admin/winners", async (req): Promise<{ winners: WinnerDto[] }> => {
    requireSuperAdmin(req);
    const q = z
      .object({
        day: z.coerce.number().int().min(1).max(25).optional(),
        type: z.enum(GIFT_TYPES).optional(),
        handOnly: z.enum(["1", "0"]).optional(),
        undelivered: z.enum(["1", "0"]).optional(),
      })
      .parse(req.query);
    const rows = await db
      .select({ open: dailyOpens, user: users })
      .from(dailyOpens)
      .innerJoin(users, eq(users.id, dailyOpens.userId))
      .where(
        and(
          q.day ? eq(dailyOpens.day, decemberKey(year, q.day)) : undefined,
          q.type ? sql`${dailyOpens.snapshot}->>'type' = ${q.type}` : undefined,
          q.handOnly === "1" ? sql`${dailyOpens.snapshot}->>'delivery' = 'hand'` : undefined,
          q.undelivered === "1" ? isNull(dailyOpens.deliveredAt) : undefined,
        ),
      )
      .orderBy(desc(dailyOpens.day), desc(dailyOpens.openedAt), asc(dailyOpens.drawNo));
    const names = await giverNames(db, rows.map((r) => r.open.snapshot));
    return {
      winners: rows.map(({ open, user }) => ({
        id: open.id,
        day: open.day,
        drawNo: open.drawNo,
        isBonus: open.isBonus,
        ...(isMakeupOpen(open.day, open.openedAt) ? { isMakeup: true } : {}),
        openedAt: open.openedAt.toISOString(),
        user: { id: user.id, displayName: user.displayName, username: user.username, avatarUrl: uploadUrl(user.avatarPath) },
        gift: {
          type: open.snapshot.type,
          title: open.snapshot.title,
          fallback: !!open.snapshot.fallback,
          // CHG-029: thẻ ước của thành viên – người tặng (để BTC công bố 25/12)
          ...(open.snapshot.giverUserId ? { giverName: names.get(open.snapshot.giverUserId) ?? "(tài khoản đã xóa)" } : {}),
        },
        delivery: open.snapshot.delivery,
        code: open.code,
        deliveredAt: open.deliveredAt?.toISOString() ?? null,
      })),
    };
  });

  // DQ-01 Đánh dấu "Đã trao" (quà trao tận tay)
  app.post("/api/admin/winners/:id/delivered", async (req) => {
    const me = requireSuperAdmin(req);
    const { id } = z.object({ id: z.uuid() }).parse(req.params);
    const { delivered } = z.object({ delivered: z.boolean() }).parse(req.body ?? {});
    const [open] = await db.select().from(dailyOpens).where(eq(dailyOpens.id, id)).limit(1);
    if (!open) throw notFound();
    if (open.snapshot.delivery !== "hand") throw badRequest("Chỉ quà trao tận tay mới đánh dấu đã trao.");
    await db
      .update(dailyOpens)
      .set({ deliveredAt: delivered ? now() : null, deliveredBy: delivered ? me.id : null })
      .where(eq(dailyOpens.id, id));
    await audit(db, me.id, delivered ? "winner.delivered" : "winner.undelivered", { type: "daily_open", id });
    return { ok: true };
  });

  // SCR-012 Người dùng
  app.get("/api/admin/users", async (req): Promise<{ users: UserAdminDto[] }> => {
    requireSuperAdmin(req);
    const { q } = z.object({ q: z.string().trim().max(60).default("") }).parse(req.query);
    const rows = await db
      .select()
      .from(users)
      .where(q ? or(ilike(users.displayName, `%${q}%`), ilike(users.username, `%${q}%`)) : undefined)
      .orderBy(desc(users.createdAt));
    const heirId = await heirUserId(db);
    return {
      users: rows.map((u) => ({
        id: u.id,
        username: u.username,
        displayName: u.displayName,
        avatarUrl: uploadUrl(u.avatarPath),
        role: u.role,
        createdAt: u.createdAt.toISOString(),
        profileComplete: isProfileComplete(u),
        deactivatedAt: u.deactivatedAt?.toISOString() ?? null,
        isHeir: u.id === heirId,
      })),
    };
  });

  // UC-003 Đặt lại mật khẩu (FR-006, BR-004)
  app.post("/api/admin/users/:id/reset-password", async (req) => {
    const me = requireSuperAdmin(req);
    const { id } = z.object({ id: z.uuid() }).parse(req.params);
    const { password } = z.object({ password: passwordSchema }).parse(req.body ?? {});
    const [u] = await db
      .update(users)
      .set({ passwordHash: await hashPassword(password), updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning({ id: users.id, username: users.username });
    if (!u) throw notFound("Không tìm thấy người dùng.");
    // Đăng xuất mọi thiết bị của người đó (trừ phiên hiện tại nếu tự đặt cho mình)
    await destroyOtherSessions(db, id, id === me.id ? req.sessionId : null);
    await audit(db, me.id, "user.reset_password", { type: "user", id }, { username: u.username });
    return { ok: true };
  });

  // Tắt / bật lại tài khoản (xóa mềm – giữ nguyên lịch sử, mã voucher, câu trả lời)
  app.post("/api/admin/users/:id/active", async (req) => {
    const me = requireSuperAdmin(req);
    const { id } = z.object({ id: z.uuid() }).parse(req.params);
    const { active } = z.object({ active: z.boolean() }).parse(req.body ?? {});
    if (id === me.id) throw badRequest("Không thể tắt tài khoản của chính bạn.");
    const [target] = await db.select().from(users).where(eq(users.id, id)).limit(1);
    if (!target) throw notFound("Không tìm thấy người dùng.");
    if (target.role === "super_admin") throw badRequest("Không thể tắt tài khoản Super Admin.");
    await db.transaction(async (tx) => {
      await tx.update(users).set({ deactivatedAt: active ? null : new Date(), updatedAt: new Date() }).where(eq(users.id, id));
      if (!active) await destroyOtherSessions(tx, id, null);
    });
    await audit(db, me.id, active ? "user.activate" : "user.deactivate", { type: "user", id }, { username: target.username });
    return { ok: true };
  });

  // UC-006 Cấp / thu quyền Admin (FR-008)
  app.post("/api/admin/users/:id/role", async (req) => {
    const me = requireSuperAdmin(req);
    const { id } = z.object({ id: z.uuid() }).parse(req.params);
    const { role } = z.object({ role: z.enum(["admin", "participant"]) }).parse(req.body ?? {});
    if (id === me.id) throw badRequest("Không thể đổi vai trò của chính bạn.");
    const [target] = await db.select().from(users).where(eq(users.id, id)).limit(1);
    if (!target) throw notFound("Không tìm thấy người dùng.");
    if (target.role === "super_admin") throw badRequest("Không thể đổi vai trò Super Admin.");
    await db.update(users).set({ role, updatedAt: new Date() }).where(eq(users.id, id));
    await audit(db, me.id, role === "admin" ? "user.grant_admin" : "user.revoke_admin", { type: "user", id }, { username: target.username });
    return { ok: true };
  });

  // SCR-013 Cài đặt ngày bắt đầu lịch (FR-028, BR-028, DQ-05)
  const settingsDto = async (): Promise<SettingsDto> => {
    const at = now();
    const today = vnDateKey(at);
    const startDay = await getStartDay(db);
    const locked = startDay != null && today >= decemberKey(year, startDay);
    const inDecember = today.startsWith(`${year}-12-`);
    const todayDay = inDecember ? Number(today.slice(8, 10)) : 0;
    return {
      eventYear: year,
      startDay,
      serverNow: at.toISOString(),
      today,
      locked,
      minDay: today > decemberKey(year, LAST_GIFT_DAY) ? 25 : Math.max(1, todayDay),
    };
  };

  app.get("/api/admin/settings", async (req) => {
    requireSuperAdmin(req);
    return settingsDto();
  });

  app.put("/api/admin/settings", async (req) => {
    const me = requireSuperAdmin(req);
    const { startDay } = z
      .object({ startDay: z.number().int().min(1, "Chọn ngày từ 01 đến 24/12.").max(LAST_GIFT_DAY, "Chọn ngày từ 01 đến 24/12.") })
      .parse(req.body ?? {});
    const cur = await settingsDto();
    if (cur.locked) {
      throw badRequest(`Lịch đã bắt đầu từ ${String(cur.startDay).padStart(2, "0")}/12 – không thể đổi.`, undefined, "LOCKED");
    }
    if (startDay < cur.minDay) {
      throw badRequest("Không chọn được ngày đã qua.", { startDay: "Không chọn được ngày đã qua." });
    }
    await setStartDay(db, startDay, me.id);
    await audit(db, me.id, "settings.start_day", { type: "settings", id: "calendar_start_day" }, { from: cur.startDay, to: startDay });
    return settingsDto();
  });
}
