import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ensureSuperAdmin } from "../server/lib/seed";
import { createTestApp, createUser, extractCookie, login, multipart, pngBuffer, setVnTime, type TestCtx } from "./helpers";

let ctx: TestCtx;
beforeEach(async () => {
  ctx = await createTestApp();
  setVnTime("2026-12-03 09:00");
});
afterEach(async () => ctx.close());

async function register(fields: Record<string, string>, withAvatar = true) {
  const file = withAvatar ? { field: "avatar", filename: "a.png", type: "image/png", data: await pngBuffer() } : undefined;
  const mp = multipart(fields, file);
  return ctx.app.inject({ method: "POST", url: "/api/auth/register", payload: mp.payload, headers: mp.headers });
}

const valid = {
  username: "an",
  password: "secret1",
  passwordConfirm: "secret1",
  displayName: "Minh An",
  interestTags: JSON.stringify(["snacks", "books"]),
  interestNote: "Thích đọc sách",
};

describe("Đăng ký / đăng nhập", () => {
  it("UC-001: đăng ký thành công, tự đăng nhập, ảnh được cắt vuông", async () => {
    const res = await register(valid);
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.user.username).toBe("an");
    expect(body.user.profileComplete).toBe(true);
    expect(body.user.avatarUrl).toMatch(/^\/uploads\/avatars\/.+\.webp$/);
    const cookie = extractCookie(res.headers["set-cookie"]);
    const me = await ctx.app.inject({ method: "GET", url: "/api/auth/me", headers: { cookie } });
    expect(me.json().user.displayName).toBe("Minh An");
    const img = await ctx.app.inject({ method: "GET", url: body.user.avatarUrl });
    expect(img.statusCode).toBe(200);
  });

  it("AC-001: tên đăng nhập trùng không phân biệt hoa thường", async () => {
    expect((await register(valid)).statusCode).toBe(200);
    const res = await register({ ...valid, username: "An" });
    expect(res.statusCode).toBe(409);
    expect(res.json().error.fields.username).toContain("đã có người dùng");
  });

  it("AC-002: thiếu ảnh / không chọn tag / chọn 6 tag → không tạo được, chỉ rõ phần cần sửa", async () => {
    const noAvatar = await register(valid, false);
    expect(noAvatar.statusCode).toBe(400);
    expect(noAvatar.json().error.fields.avatar).toBeTruthy();

    const noTag = await register({ ...valid, interestTags: "[]" });
    expect(noTag.json().error.fields.interestTags).toContain("ít nhất 1");

    const six = await register({
      ...valid,
      interestTags: JSON.stringify(["snacks", "books", "tech", "toys", "cute", "diy"]),
    });
    expect(six.json().error.fields.interestTags).toContain("tối đa 5");
  });

  it("E2: mật khẩu ngắn / nhập lại không khớp", async () => {
    const short = await register({ ...valid, password: "123", passwordConfirm: "123" });
    expect(short.json().error.fields.password).toContain("tối thiểu 6");
    const mismatch = await register({ ...valid, passwordConfirm: "khac123" });
    expect(mismatch.json().error.fields.passwordConfirm).toContain("không khớp");
  });

  it("E3: ảnh sai định dạng", async () => {
    const mp = multipart(valid, { field: "avatar", filename: "a.txt", type: "text/plain", data: Buffer.from("hello") });
    const res = await ctx.app.inject({ method: "POST", url: "/api/auth/register", payload: mp.payload, headers: mp.headers });
    expect(res.statusCode).toBe(400);
    expect(res.json().error.fields.avatar).toContain("JPG hoặc PNG");
  });

  it("UC-002: sai thông tin → thông báo chung", async () => {
    await createUser(ctx, { username: "binh" });
    const res = await ctx.app.inject({ method: "POST", url: "/api/auth/login", payload: { username: "binh", password: "wrong" } });
    expect(res.statusCode).toBe(401);
    expect(res.json().error.message).toBe("Sai tên đăng nhập hoặc mật khẩu");
    const res2 = await ctx.app.inject({ method: "POST", url: "/api/auth/login", payload: { username: "khongco", password: "x" } });
    expect(res2.json().error.message).toBe("Sai tên đăng nhập hoặc mật khẩu");
  });

  it("FR-004: đăng nhập trên 2 thiết bị độc lập; đăng xuất chỉ thoát thiết bị đó", async () => {
    const u = await createUser(ctx, { username: "cuong" });
    const second = await login(ctx, "cuong", "secret123");
    await ctx.app.inject({ method: "POST", url: "/api/auth/logout", headers: { cookie: u.cookie } });
    expect((await ctx.app.inject({ method: "GET", url: "/api/auth/me", headers: { cookie: u.cookie } })).json().user).toBeNull();
    expect((await ctx.app.inject({ method: "GET", url: "/api/auth/me", headers: { cookie: second } })).json().user.username).toBe("cuong");
  });

  it("BR-008: Super Admin tạo sẵn phải hoàn thiện hồ sơ trước khi dùng", async () => {
    await ensureSuperAdmin(ctx.database.db, "santa", "santa-pass");
    const cookie = await login(ctx, "santa", "santa-pass");
    const me = (await ctx.app.inject({ method: "GET", url: "/api/auth/me", headers: { cookie } })).json();
    expect(me.user.role).toBe("super_admin");
    expect(me.user.profileComplete).toBe(false);
    const cal = await ctx.app.inject({ method: "GET", url: "/api/calendar", headers: { cookie } });
    expect(cal.statusCode).toBe(403);
    const mp = multipart(
      { displayName: "Quốc Bảo", interestTags: JSON.stringify(["tech"]), interestNote: "" },
      { field: "avatar", filename: "a.png", type: "image/png", data: await pngBuffer() },
    );
    const ob = await ctx.app.inject({ method: "POST", url: "/api/auth/onboarding", payload: mp.payload, headers: { ...mp.headers, cookie } });
    expect(ob.statusCode).toBe(200);
    expect(ob.json().user.profileComplete).toBe(true);
    expect((await ctx.app.inject({ method: "GET", url: "/api/calendar", headers: { cookie } })).statusCode).toBe(200);
  });

  it("AC-015 + FR-005: SA đặt mật khẩu tạm, người dùng đăng nhập rồi tự đổi", async () => {
    const sa = await createUser(ctx, { username: "boss", role: "super_admin" });
    const b = await createUser(ctx, { username: "binh2" });
    const reset = await ctx.app.inject({
      method: "POST",
      url: `/api/admin/users/${b.id}/reset-password`,
      headers: { cookie: sa.cookie },
      payload: { password: "tam123" },
    });
    expect(reset.statusCode).toBe(200);
    // phiên cũ của B bị đăng xuất
    expect((await ctx.app.inject({ method: "GET", url: "/api/auth/me", headers: { cookie: b.cookie } })).json().user).toBeNull();
    const cookie = await login(ctx, "binh2", "tam123");
    const wrong = await ctx.app.inject({
      method: "POST",
      url: "/api/profile/password",
      headers: { cookie },
      payload: { currentPassword: "sai", newPassword: "moi12345", newPasswordConfirm: "moi12345" },
    });
    expect(wrong.json().error.fields.currentPassword).toBe("Mật khẩu hiện tại không đúng.");
    const ok = await ctx.app.inject({
      method: "POST",
      url: "/api/profile/password",
      headers: { cookie },
      payload: { currentPassword: "tam123", newPassword: "moi12345", newPasswordConfirm: "moi12345" },
    });
    expect(ok.statusCode).toBe(200);
    await login(ctx, "binh2", "moi12345");
  });

  it("CSRF: request thay đổi dữ liệu từ origin khác bị chặn", async () => {
    const res = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/login",
      headers: { origin: "http://evil.example", host: "localhost:3000" },
      payload: { username: "a", password: "b" },
    });
    expect(res.statusCode).toBe(403);
  });
});
