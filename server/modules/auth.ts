import { eq } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { MeResponse } from "../../shared/api-types";
import { users } from "../db/schema";
import {
  clearLoginFailures,
  createSession,
  destroySession,
  isProfileComplete,
  loginBlocked,
  recordLoginFailure,
  requireSession,
  toMeDto,
} from "../lib/auth";
import { badRequest, conflict, forbidden, HttpError, zodFields } from "../lib/http";
import { saveAvatar } from "../lib/images";
import { parseList, readMultipart } from "../lib/multipart";
import { hashPassword, verifyPassword } from "../lib/password";
import {
  AVATAR_REQUIRED,
  PASSWORD_MISMATCH,
  passwordSchema,
  profileSchema,
  USERNAME_RE,
  USERNAME_TAKEN,
  usernameSchema,
} from "./validation";

/** Phiên bản nội dung POP-001 – tăng khi BTC đổi thể lệ để hiện lại 1 lần (DQ-07) */
export const NOTICE_VERSION = 1;

export async function authRoutes(app: FastifyInstance) {
  const { db, config } = app;

  app.get("/api/auth/me", async (req): Promise<MeResponse> => {
    return { user: req.user ? toMeDto(req.user) : null, noticeVersion: NOTICE_VERSION };
  });

  app.get("/api/auth/username-available", async (req) => {
    const q = z.object({ username: z.string().default("") }).parse(req.query);
    const username = q.username.trim();
    if (!USERNAME_RE.test(username)) return { valid: false, available: false };
    const found = await db.select({ id: users.id }).from(users).where(eq(users.usernameLower, username.toLowerCase())).limit(1);
    return { valid: true, available: found.length === 0 };
  });

  // UC-001 Đăng ký
  app.post("/api/auth/register", async (req, reply) => {
    if (req.user) throw badRequest("Bạn đang đăng nhập.");
    const { fields, file } = await readMultipart(req);
    const errors: Record<string, string> = {};

    const account = z
      .object({ username: usernameSchema, password: passwordSchema, passwordConfirm: z.string().default("") })
      .safeParse(fields);
    const profile = profileSchema.safeParse({
      displayName: fields.displayName ?? "",
      interestTags: parseList(fields.interestTags),
      interestNote: fields.interestNote ?? "",
    });
    if (!account.success) Object.assign(errors, zodFields(account.error));
    else if (account.data.password !== account.data.passwordConfirm) errors.passwordConfirm = PASSWORD_MISMATCH;
    if (!profile.success) Object.assign(errors, zodFields(profile.error));
    if (!file) errors.avatar = AVATAR_REQUIRED;
    if (Object.keys(errors).length) throw badRequest("Thông tin chưa hợp lệ.", errors, "VALIDATION");

    const { username, password } = account.data!;
    const usernameLower = username.toLowerCase();
    const exists = await db.select({ id: users.id }).from(users).where(eq(users.usernameLower, usernameLower)).limit(1);
    if (exists.length) throw conflict(USERNAME_TAKEN, { username: USERNAME_TAKEN }, "USERNAME_TAKEN");

    const avatarPath = await saveAvatar(config.dataDir, file!);
    const passwordHash = await hashPassword(password);
    let created;
    try {
      [created] = await db
        .insert(users)
        .values({ username, usernameLower, passwordHash, avatarPath, ...profile.data!, role: "participant" })
        .returning();
    } catch (e) {
      // Trùng tên đăng nhập do 2 người đăng ký cùng lúc (UNIQUE username_lower)
      if (String((e as Error)?.message ?? e).includes("username_lower") || (e as { code?: string })?.code === "23505") {
        throw conflict(USERNAME_TAKEN, { username: USERNAME_TAKEN }, "USERNAME_TAKEN");
      }
      throw e;
    }
    await createSession(db, reply, created.id, { days: config.sessionDays, userAgent: req.headers["user-agent"] });
    return { user: toMeDto(created) };
  });

  // UC-002 Đăng nhập
  app.post("/api/auth/login", async (req, reply) => {
    const body = z.object({ username: z.string().default(""), password: z.string().default("") }).parse(req.body ?? {});
    const usernameLower = body.username.trim().toLowerCase();
    const key = `${req.ip}|${usernameLower}`;
    if (loginBlocked(key)) {
      throw new HttpError(429, "TOO_MANY_ATTEMPTS", "Bạn đã nhập sai quá nhiều lần. Hãy thử lại sau 10 phút.");
    }
    const [u] = await db.select().from(users).where(eq(users.usernameLower, usernameLower)).limit(1);
    const ok = u ? await verifyPassword(body.password, u.passwordHash) : false;
    if (!u || !ok) {
      recordLoginFailure(key);
      throw new HttpError(401, "INVALID_CREDENTIALS", "Sai tên đăng nhập hoặc mật khẩu");
    }
    clearLoginFailures(key);
    await createSession(db, reply, u.id, { days: config.sessionDays, userAgent: req.headers["user-agent"] });
    return { user: toMeDto(u) };
  });

  app.post("/api/auth/logout", async (req, reply) => {
    await destroySession(db, reply, req.sessionId);
    return { ok: true };
  });

  // SCR-003 Hoàn thiện hồ sơ lần đầu (BR-008)
  app.post("/api/auth/onboarding", async (req) => {
    const me = requireSession(req);
    if (isProfileComplete(me)) throw forbidden("Hồ sơ đã hoàn thiện.");
    const { fields, file } = await readMultipart(req);
    const errors: Record<string, string> = {};
    const profile = profileSchema.safeParse({
      displayName: fields.displayName ?? "",
      interestTags: parseList(fields.interestTags),
      interestNote: fields.interestNote ?? "",
    });
    if (!profile.success) Object.assign(errors, zodFields(profile.error));
    if (!file && !me.avatarPath) errors.avatar = AVATAR_REQUIRED;
    if (Object.keys(errors).length) throw badRequest("Thông tin chưa hợp lệ.", errors, "VALIDATION");
    const avatarPath = file ? await saveAvatar(config.dataDir, file) : me.avatarPath;
    const [updated] = await db
      .update(users)
      .set({ ...profile.data!, avatarPath, updatedAt: new Date() })
      .where(eq(users.id, me.id))
      .returning();
    return { user: toMeDto(updated) };
  });
}
