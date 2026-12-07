import { createHash, randomBytes } from "node:crypto";
import { and, eq, ne } from "drizzle-orm";
import type { FastifyReply, FastifyRequest } from "fastify";
import type { MeDto } from "../../shared/api-types";
import type { DbOrTx } from "../db/client";
import { sessions, users, type UserRow } from "../db/schema";
import { now } from "./clock";
import { forbidden, unauthorized } from "./http";
import { uploadUrl } from "./images";

export const SESSION_COOKIE = "cw_session";

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

export async function createSession(
  db: DbOrTx,
  reply: FastifyReply,
  userId: string,
  opts: { days: number; userAgent?: string; secure?: boolean },
): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  const id = sha256(token);
  const expiresAt = new Date(Date.now() + opts.days * 86400_000);
  await db.insert(sessions).values({ id, userId, expiresAt, userAgent: opts.userAgent?.slice(0, 300) ?? null });
  reply.setCookie(SESSION_COOKIE, token, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secure: opts.secure ?? false,
    maxAge: opts.days * 86400,
  });
  return id;
}

export async function loadSessionUser(db: DbOrTx, token: string | undefined): Promise<{ user: UserRow; sessionId: string } | null> {
  if (!token) return null;
  const id = sha256(token);
  const rows = await db
    .select({ user: users, expiresAt: sessions.expiresAt, lastSeenAt: sessions.lastSeenAt })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(eq(sessions.id, id))
    .limit(1);
  const row = rows[0];
  if (!row) return null;
  if (row.expiresAt.getTime() < Date.now()) {
    await db.delete(sessions).where(eq(sessions.id, id));
    return null;
  }
  // Tài khoản đã bị tắt → coi như chưa đăng nhập và hủy phiên
  if (row.user.deactivatedAt) {
    await db.delete(sessions).where(eq(sessions.id, id));
    return null;
  }
  // Cập nhật lastSeen tối đa 1 lần / giờ
  if (Date.now() - row.lastSeenAt.getTime() > 3600_000) {
    await db.update(sessions).set({ lastSeenAt: new Date() }).where(eq(sessions.id, id));
  }
  return { user: row.user, sessionId: id };
}

export async function destroySession(db: DbOrTx, reply: FastifyReply, sessionId: string | null) {
  if (sessionId) await db.delete(sessions).where(eq(sessions.id, sessionId));
  reply.clearCookie(SESSION_COOKIE, { path: "/" });
}

/** Xóa mọi phiên khác của người dùng (đổi / đặt lại mật khẩu) */
export async function destroyOtherSessions(db: DbOrTx, userId: string, keepSessionId: string | null) {
  await db
    .delete(sessions)
    .where(keepSessionId ? and(eq(sessions.userId, userId), ne(sessions.id, keepSessionId)) : eq(sessions.userId, userId));
}

export function isProfileComplete(u: UserRow): boolean {
  // Hồ sơ (ảnh, sở thích) không bắt buộc; tên hiển thị chính là tên đăng nhập
  void u;
  return true;
}

export function toMeDto(u: UserRow): MeDto {
  return {
    id: u.id,
    username: u.username,
    displayName: u.username,
    avatarUrl: uploadUrl(u.avatarPath),
    interestTags: u.interestTags,
    interestNote: u.interestNote,
    role: u.role,
    profileComplete: isProfileComplete(u),
    noticeSeenVersion: u.noticeSeenVersion,
  };
}

// ---- Guards ----

/** Đã đăng nhập (cho phép hồ sơ chưa đủ – dùng cho /onboarding) */
export function requireSession(req: FastifyRequest): UserRow {
  if (!req.user) throw unauthorized();
  return req.user;
}

/** Đã đăng nhập + hồ sơ đầy đủ (BR-008: Super Admin phải hoàn thiện hồ sơ trước) */
export function requireUser(req: FastifyRequest): UserRow {
  const u = requireSession(req);
  if (!isProfileComplete(u)) throw forbidden("Bạn cần hoàn thiện hồ sơ trước.");
  return u;
}

export function isAdmin(u: UserRow): boolean {
  return u.role === "admin" || u.role === "super_admin";
}

export function requireAdmin(req: FastifyRequest): UserRow {
  const u = requireUser(req);
  if (!isAdmin(u)) throw forbidden();
  return u;
}

export function requireSuperAdmin(req: FastifyRequest): UserRow {
  const u = requireUser(req);
  if (u.role !== "super_admin") throw forbidden();
  return u;
}

// ---- Giới hạn đăng nhập sai (trong bộ nhớ) ----
const attempts = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 10 * 60_000;
const MAX_FAILS = 10;

export function loginBlocked(key: string): boolean {
  const a = attempts.get(key);
  if (!a) return false;
  if (a.resetAt < Date.now()) {
    attempts.delete(key);
    return false;
  }
  return a.count >= MAX_FAILS;
}

export function recordLoginFailure(key: string) {
  const a = attempts.get(key);
  if (!a || a.resetAt < Date.now()) attempts.set(key, { count: 1, resetAt: Date.now() + WINDOW_MS });
  else a.count++;
}

export function clearLoginFailures(key: string) {
  attempts.delete(key);
}

export function resetLoginLimiter() {
  attempts.clear();
}

export { now };
