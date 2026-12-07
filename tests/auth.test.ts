import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ensureSuperAdmin } from "../server/lib/seed";
import { createTestApp, createUser, extractCookie, login, multipart, pngBuffer, setVnTime, type TestCtx } from "./helpers";

let ctx: TestCtx;
beforeEach(async () => {
  ctx = await createTestApp();
  setVnTime("2026-12-03 09:00");
});
afterEach(async () => ctx.close());

const loginReq = (username: string, password: string) =>
  ctx.app.inject({ method: "POST", url: "/api/auth/login", payload: { username, password } });

describe("Tạm đóng tạo tài khoản mới (SIGNUP_OPEN=false)", () => {
  it("tên chưa có bị từ chối, người đã có tài khoản vẫn đăng nhập", async () => {
    await createUser(ctx, { username: "An", password: "secret1" });
    ctx.config.signupOpen = false;
    const denied = await loginReq("Người Mới", "secret1");
    expect(denied.statusCode).toBe(403);
    expect(denied.json().error.code).toBe("SIGNUP_CLOSED");
    expect((await loginReq("An", "secret1")).statusCode).toBe(200);
    const me = await ctx.app.inject({ method: "GET", url: "/api/auth/me" });
    expect(me.json().signupOpen).toBe(false);
  });
});

describe("Tắt tài khoản (xóa mềm)", () => {
  it("tắt → cookie cũ mất hiệu lực, không đăng nhập được, lịch sử còn, bật lại dùng được", async () => {
    const admin = await createUser(ctx, { username: "boss", role: "super_admin" });
    const u = await createUser(ctx, { username: "An", password: "secret1" });
    const open = await ctx.app.inject({ method: "POST", url: "/api/calendar/3/open", headers: { cookie: u.cookie } });
    const had = open.statusCode;
    const call = (active: boolean, id = u.id, cookie = admin.cookie) =>
      ctx.app.inject({ method: "POST", url: `/api/admin/users/${id}/active`, headers: { cookie }, payload: { active } });

    expect((await call(false)).statusCode).toBe(200);
    expect((await ctx.app.inject({ method: "GET", url: "/api/calendar", headers: { cookie: u.cookie } })).statusCode).toBe(401);
    const denied = await loginReq("An", "secret1");
    expect(denied.statusCode).toBe(403);
    expect(denied.json().error.code).toBe("ACCOUNT_DEACTIVATED");
    // tên vẫn được giữ, không ai chiếm được
    expect((await loginReq("An", "khac12")).statusCode).toBe(403);
    // người dùng vẫn nằm trong danh sách với dấu "đã tắt"
    const list = await ctx.app.inject({ method: "GET", url: "/api/admin/users", headers: { cookie: admin.cookie } });
    expect(list.json().users.find((x: { username: string }) => x.username === "An").deactivatedAt).toBeTruthy();
    void had;

    expect((await call(true)).statusCode).toBe(200);
    expect((await loginReq("An", "secret1")).statusCode).toBe(200);
  });

  it("không tắt được super_admin hay chính mình; admin thường không có quyền", async () => {
    const admin = await createUser(ctx, { username: "boss", role: "super_admin" });
    const other = await createUser(ctx, { username: "adm", role: "admin" });
    const p = await createUser(ctx, { username: "An" });
    const call = (id: string, cookie: string) =>
      ctx.app.inject({ method: "POST", url: `/api/admin/users/${id}/active`, headers: { cookie }, payload: { active: false } });
    expect((await call(admin.id, admin.cookie)).statusCode).toBe(400);
    expect((await call(p.id, other.cookie)).statusCode).toBe(403);
  });
});

describe("Đăng nhập = đăng ký lần đầu", () => {
  it("UC-001: tên mới → tự tạo tài khoản, tên đăng nhập là tên hiển thị, hồ sơ không bắt buộc", async () => {
    const res = await loginReq("Minh   An", "secret1");
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.created).toBe(true);
    expect(body.user.username).toBe("Minh An");
    expect(body.user.displayName).toBe("Minh An");
    expect(body.user.profileComplete).toBe(true);
    expect(body.user.avatarUrl).toBeNull();
    const cookie = extractCookie(res.headers["set-cookie"]);
    expect((await ctx.app.inject({ method: "GET", url: "/api/calendar", headers: { cookie } })).statusCode).toBe(200);
    // lần sau cùng tên + mật khẩu → đăng nhập, không tạo mới
    const again = await loginReq("minh an", "secret1");
    expect(again.statusCode).toBe(200);
    expect(again.json().created).toBe(false);
  });

  it("AC-001: tên trùng (không phân biệt hoa thường) mà sai mật khẩu → bị từ chối", async () => {
    expect((await loginReq("an", "secret1")).statusCode).toBe(200);
    const res = await loginReq("An", "khac1234");
    expect(res.statusCode).toBe(401);
    expect(res.json().error.message).toContain("đã có người dùng");
  });

  it("E2: tên/mật khẩu không hợp lệ khi tạo mới", async () => {
    const short = await loginReq("binh", "123");
    expect(short.statusCode).toBe(400);
    expect(short.json().error.fields.password).toContain("tối thiểu 6");
    const badName = await loginReq("!", "secret1");
    expect(badName.json().error.fields.username).toBeTruthy();
  });

  it("UC-002: sai mật khẩu với tài khoản đã có → 401", async () => {
    await createUser(ctx, { username: "binh" });
    const res = await loginReq("binh", "wrong");
    expect(res.statusCode).toBe(401);
  });

  it("Hồ sơ (ảnh, sở thích) tự cập nhật sau, không bắt buộc", async () => {
    const cookie = extractCookie((await loginReq("cuc", "secret1")).headers["set-cookie"]);
    const mp = multipart(
      { interestTags: JSON.stringify(["tech"]), interestNote: "" },
      { field: "avatar", filename: "a.png", type: "image/png", data: await pngBuffer() },
    );
    const res = await ctx.app.inject({ method: "PATCH", url: "/api/profile", payload: mp.payload, headers: { ...mp.headers, cookie } });
    expect(res.statusCode).toBe(200);
    expect(res.json().user.avatarUrl).toMatch(/^\/uploads\/avatars\/.+\.webp$/);
    expect(res.json().user.displayName).toBe("cuc");
  });

  it("FR-004: đăng nhập trên 2 thiết bị độc lập; đăng xuất chỉ thoát thiết bị đó", async () => {
    const u = await createUser(ctx, { username: "cuong" });
    const second = await login(ctx, "cuong", "secret123");
    await ctx.app.inject({ method: "POST", url: "/api/auth/logout", headers: { cookie: u.cookie } });
    expect((await ctx.app.inject({ method: "GET", url: "/api/auth/me", headers: { cookie: u.cookie } })).json().user).toBeNull();
    expect((await ctx.app.inject({ method: "GET", url: "/api/auth/me", headers: { cookie: second } })).json().user.username).toBe("cuong");
  });

  it("Super Admin tạo sẵn dùng được ngay, không cần hoàn thiện hồ sơ", async () => {
    await ensureSuperAdmin(ctx.database.db, "santa", "santa-pass");
    const cookie = await login(ctx, "santa", "santa-pass");
    const me = (await ctx.app.inject({ method: "GET", url: "/api/auth/me", headers: { cookie } })).json();
    expect(me.user.role).toBe("super_admin");
    expect(me.user.displayName).toBe("santa");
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
