import { eq } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { users } from "../db/schema";
import { destroyOtherSessions, requireSession, requireUser, toMeDto } from "../lib/auth";
import { badRequest, zodFields } from "../lib/http";
import { saveAvatar } from "../lib/images";
import { parseList, readMultipart } from "../lib/multipart";
import { hashPassword, verifyPassword } from "../lib/password";
import { PASSWORD_MISMATCH, passwordSchema, profileSchema } from "./validation";

export async function profileRoutes(app: FastifyInstance) {
  const { db, config } = app;

  // UC-009 Sửa hồ sơ (FR-009)
  app.patch("/api/profile", async (req) => {
    const me = requireUser(req);
    const { fields, file } = await readMultipart(req);
    const parsed = profileSchema.safeParse({
      displayName: fields.displayName ?? "",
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

  // POP-001: đã xem thông báo (DQ-07)
  app.post("/api/profile/notice-seen", async (req) => {
    const me = requireSession(req);
    const { version } = z.object({ version: z.number().int().min(0).max(1000) }).parse(req.body ?? {});
    await db.update(users).set({ noticeSeenVersion: version }).where(eq(users.id, me.id));
    return { ok: true };
  });
}
