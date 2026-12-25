import { eq } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { MeResponse } from "../../shared/api-types";
import { matchingTime } from "../../shared/calendar";
import { users } from "../db/schema";
import { clearLoginFailures, createSession, destroySession, loginBlocked, recordLoginFailure, toMeDto } from "../lib/auth";
import { now } from "../lib/clock";
import { badRequest, conflict, HttpError, zodFields } from "../lib/http";
import { hashPassword, verifyPassword } from "../lib/password";
import { getPremiumChoice } from "./member-wish";
import { normalizeUsername, passwordSchema, USERNAME_RE, USERNAME_TAKEN, usernameSchema } from "./validation";

/** Phiên bản nội dung POP-001 – tăng khi BTC đổi thể lệ để hiện lại 1 lần (DQ-07) */
export const NOTICE_VERSION = 1;

export async function authRoutes(app: FastifyInstance) {
  const { db, config } = app;

  app.get("/api/auth/me", async (req): Promise<MeResponse> => {
    return {
      user: req.user ? { ...toMeDto(req.user), premiumChoice: await getPremiumChoice(db, req.user.id) } : null,
      noticeVersion: NOTICE_VERSION,
      signupOpen: config.signupOpen,
      announcementPopupEnabled: config.announcementPopupEnabled,
      serverNow: now().toISOString(),
      exchangeAt: matchingTime(config.eventYear).toISOString(),
    };
  });

  app.get("/api/auth/username-available", async (req) => {
    const q = z.object({ username: z.string().default("") }).parse(req.query);
    const username = normalizeUsername(q.username);
    if (!USERNAME_RE.test(username)) return { valid: false, available: false };
    const found = await db.select({ id: users.id }).from(users).where(eq(users.usernameLower, username.toLowerCase())).limit(1);
    return { valid: true, available: found.length === 0 };
  });

  // UC-002 Đăng nhập – lần đầu dùng một tên chưa có thì tự tạo tài khoản mới (tên đăng nhập = tên hiển thị)
  app.post("/api/auth/login", async (req, reply) => {
    const body = z.object({ username: z.string().default(""), password: z.string().default("") }).parse(req.body ?? {});
    const name = normalizeUsername(body.username);
    const usernameLower = name.toLowerCase();
    const key = `${req.ip}|${usernameLower}`;
    if (loginBlocked(key)) {
      throw new HttpError(429, "TOO_MANY_ATTEMPTS", "Bạn đã nhập sai quá nhiều lần. Hãy thử lại sau 10 phút.");
    }
    const [u] = await db.select().from(users).where(eq(users.usernameLower, usernameLower)).limit(1);

    if (u) {
      if (u.deactivatedAt) {
        recordLoginFailure(key);
        throw new HttpError(403, "ACCOUNT_DEACTIVATED", "Tài khoản này đã bị tắt. Vui lòng liên hệ ban tổ chức.");
      }
      const ok = await verifyPassword(body.password, u.passwordHash);
      if (!ok) {
        recordLoginFailure(key);
        throw new HttpError(401, "INVALID_CREDENTIALS", "Tên này đã có người dùng hoặc sai mật khẩu. Hãy kiểm tra lại hoặc chọn tên khác.");
      }
      clearLoginFailures(key);
      await createSession(db, reply, u.id, { days: config.sessionDays, userAgent: req.headers["user-agent"] });
      return { user: toMeDto(u), created: false };
    }

    // Tên chưa có → đăng ký mới (có thể tạm đóng bằng SIGNUP_OPEN=false)
    if (!config.signupOpen) {
      recordLoginFailure(key);
      throw new HttpError(403, "SIGNUP_CLOSED", "Hiện chưa mở tạo tài khoản mới. Nếu bạn đã có tài khoản, hãy kiểm tra lại tên và mật khẩu.");
    }
    const parsed = z.object({ username: usernameSchema, password: passwordSchema }).safeParse({ username: name, password: body.password });
    if (!parsed.success) throw badRequest("Thông tin chưa hợp lệ.", zodFields(parsed.error), "VALIDATION");
    let created;
    try {
      [created] = await db
        .insert(users)
        .values({
          username: parsed.data.username,
          usernameLower,
          displayName: parsed.data.username,
          passwordHash: await hashPassword(parsed.data.password),
          role: "participant",
        })
        .returning();
    } catch (e) {
      // Hai người cùng đăng ký một tên cùng lúc (UNIQUE username_lower)
      if (String((e as Error)?.message ?? e).includes("username_lower") || (e as { code?: string })?.code === "23505") {
        throw conflict(USERNAME_TAKEN, { username: USERNAME_TAKEN }, "USERNAME_TAKEN");
      }
      throw e;
    }
    await createSession(db, reply, created.id, { days: config.sessionDays, userAgent: req.headers["user-agent"] });
    return { user: toMeDto(created), created: true };
  });

  app.post("/api/auth/logout", async (req, reply) => {
    await destroySession(db, reply, req.sessionId);
    return { ok: true };
  });
}
