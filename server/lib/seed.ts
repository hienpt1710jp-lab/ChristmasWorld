import { eq } from "drizzle-orm";
import type { DbOrTx } from "../db/client";
import { users } from "../db/schema";
import { hashPassword, randomPassword } from "./password";

/**
 * ROLE-02: tạo sẵn Super Admin ở lần chạy đầu. Trả về mật khẩu nếu vừa tự sinh (để in ra log 1 lần).
 */
export async function ensureSuperAdmin(
  db: DbOrTx,
  username: string,
  password: string | null,
): Promise<{ created: boolean; generatedPassword: string | null }> {
  const existing = await db.select({ id: users.id }).from(users).where(eq(users.role, "super_admin")).limit(1);
  if (existing.length) return { created: false, generatedPassword: null };
  const taken = await db.select({ id: users.id }).from(users).where(eq(users.usernameLower, username.toLowerCase())).limit(1);
  if (taken.length) {
    // Tên đã có người dùng → nâng tài khoản đó lên Super Admin
    await db.update(users).set({ role: "super_admin" }).where(eq(users.id, taken[0].id));
    return { created: false, generatedPassword: null };
  }
  const pw = password ?? randomPassword(12);
  await db.insert(users).values({
    username,
    usernameLower: username.toLowerCase(),
    passwordHash: await hashPassword(pw),
    displayName: username,
    role: "super_admin",
  });
  return { created: true, generatedPassword: password ? null : pw };
}
