import { and, eq, ne } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { checkNewName, MEMBER_WISH_TITLE, nameTakenMessage } from "../../shared/names";
import { gifts, users } from "../db/schema";
import { audit } from "../lib/audit";
import { destroyOtherSessions, now, requireSession, requireUser, toMeDto } from "../lib/auth";
import { badRequest, conflict, HttpError, zodFields } from "../lib/http";
import { saveAvatar } from "../lib/images";
import { parseList, readMultipart } from "../lib/multipart";
import { hashPassword, verifyPassword } from "../lib/password";
import { getPremium, getPremiumChoice, setPremium } from "./member-wish";
import { PASSWORD_MISMATCH, passwordSchema, profileSchema } from "./validation";

export async function profileRoutes(app: FastifyInstance) {
  const { db, config } = app;

  // UC-009 Sửa hồ sơ (FR-009)
  app.patch("/api/profile", async (req) => {
    const me = requireUser(req);
    const { fields, file } = await readMultipart(req);
    const parsed = profileSchema.safeParse({
      interestTags: parseList(fields.interestTags),
      interestNote: fields.interestNote ?? "",
    });
    if (!parsed.success) throw badRequest("Thông tin chưa hợp lệ.", zodFields(parsed.error), "VALIDATION");
    const avatarPath = file ? await saveAvatar(config.dataDir, file) : me.avatarPath;
    const [updated] = await db
      .update(users)
      .set({ ...parsed.data, avatarPath, updatedAt: new Date() })
      .where(eq(users.id, me.id))
      .returning();
    return { user: toMeDto(updated) };
  });

  // FR-005 Tự đổi mật khẩu
  app.post("/api/profile/password", async (req) => {
    const me = requireSession(req);
    const body = z
      .object({
        currentPassword: z.string().default(""),
        newPassword: passwordSchema,
        newPasswordConfirm: z.string().default(""),
      })
      .safeParse(req.body ?? {});
    if (!body.success) throw badRequest("Thông tin chưa hợp lệ.", zodFields(body.error), "VALIDATION");
    if (body.data.newPassword !== body.data.newPasswordConfirm) {
      throw badRequest(PASSWORD_MISMATCH, { newPasswordConfirm: PASSWORD_MISMATCH }, "VALIDATION");
    }
    if (!(await verifyPassword(body.data.currentPassword, me.passwordHash))) {
      throw badRequest("Mật khẩu hiện tại không đúng.", { currentPassword: "Mật khẩu hiện tại không đúng." }, "WRONG_PASSWORD");
    }
    await db
      .update(users)
      .set({ passwordHash: await hashPassword(body.data.newPassword), updatedAt: new Date() })
      .where(eq(users.id, me.id));
    await destroyOtherSessions(db, me.id, req.sessionId);
    return { ok: true };
  });

  // CHG-029 (FR-044, BR-054 → BR-056): đổi tên – một tên cho cả đăng nhập và hiển thị; phiên giữ nguyên
  app.patch("/api/profile/name", async (req) => {
    const me = requireUser(req);
    const { name } = z.object({ name: z.string().max(200).default("") }).parse(req.body ?? {});
    const check = checkNewName(name, me.username);
    if (!check.ok) throw badRequest(check.message, { name: check.message }, "VALIDATION");
    const lower = check.value.toLowerCase();
    const taken = () => conflict(nameTakenMessage(check.value), { name: nameTakenMessage(check.value) }, "NAME_TAKEN");
    const [other] = await db
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.usernameLower, lower), ne(users.id, me.id)))
      .limit(1);
    if (other) throw taken();
    let updated;
    try {
      [updated] = await db
        .update(users)
        .set({ username: check.value, usernameLower: lower, displayName: check.value, updatedAt: new Date() })
        .where(eq(users.id, me.id))
        .returning();
    } catch (e) {
      // Hai người đổi cùng một tên cùng lúc (UNIQUE username_lower)
      if ((e as { code?: string })?.code === "23505" || String((e as Error)?.message ?? e).includes("username_lower")) throw taken();
      throw e;
    }
    await audit(db, me.id, "profile.rename", { type: "user", id: me.id }, { from: me.username, to: check.value });
    return { user: { ...toMeDto(updated), premiumChoice: await getPremiumChoice(db, me.id) } };
  });

  // CHG-029 (FR-045, BR-057, BR-058, BR-065): lời mời Premium – "yes" thêm 1 thẻ ước vào kho, không rút lại
  app.put("/api/profile/premium", async (req) => {
    const me = requireUser(req);
    const { choice, source } = z
      .object({ choice: z.enum(["yes", "no"]), source: z.enum(["popup", "profile"]).default("profile") })
      .parse(req.body ?? {});
    const at = now();
    const result = await db.transaction(async (tx) => {
      // Khóa dòng người dùng: 2 tab bấm "Đồng ý" cùng lúc xử lý lần lượt → chỉ 1 thẻ (unique gifts_giver_uq là lớp thứ hai)
      await tx.select({ id: users.id }).from(users).where(eq(users.id, me.id)).for("update");
      const cur = await getPremium(tx, me.id);
      if (cur?.choice === "yes") {
        if (choice === "no") throw new HttpError(409, "PREMIUM_LOCKED", "Bạn đã tặng thẻ ước – không rút lại được.");
        return "yes" as const;
      }
      if (choice === "no") {
        await setPremium(tx, me.id, { choice: "no", at: at.toISOString(), source });
        await audit(tx, me.id, "profile.premium_choice", { type: "user", id: me.id }, { choice, source });
        return "no" as const;
      }
      const [existing] = await tx.select({ id: gifts.id }).from(gifts).where(eq(gifts.giverUserId, me.id)).limit(1);
      const giftId =
        existing?.id ??
        (
          await tx
            .insert(gifts)
            .values({ type: "wish", title: MEMBER_WISH_TITLE, content: "", quantityLimit: 1, weight: 1, status: "visible", createdBy: me.id, giverUserId: me.id })
            .returning({ id: gifts.id })
        )[0].id;
      await setPremium(tx, me.id, { choice: "yes", at: at.toISOString(), source, giftId });
      await audit(tx, me.id, "profile.premium_choice", { type: "user", id: me.id }, { choice, source });
      if (!existing) await audit(tx, me.id, "gift.member_wish_create", { type: "gift", id: giftId }, { giftId });
      return "yes" as const;
    });
    return { premiumChoice: result };
  });

  // POP-001: đã xem thông báo (DQ-07)
  app.post("/api/profile/notice-seen", async (req) => {
    const me = requireSession(req);
    const { version } = z.object({ version: z.number().int().min(0).max(1000) }).parse(req.body ?? {});
    await db.update(users).set({ noticeSeenVersion: version }).where(eq(users.id, me.id));
    return { ok: true };
  });
}
