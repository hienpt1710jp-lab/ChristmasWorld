// CHG-038 – Tìm admin thừa kế: chỉ hiện 1 lần, chỉ 1 người thắng, admin không tham gia
import { eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { auditLogs, users } from "../server/db/schema";
import { setNow } from "../server/lib/clock";
import { createTestApp, createUser, setVnTime, type TestCtx } from "./helpers";

let ctx: TestCtx;
beforeEach(async () => {
  ctx = await createTestApp();
  setVnTime("2026-12-25 09:00");
});
afterEach(async () => {
  setNow(new Date());
  await ctx.close();
});

const call = (method: "GET" | "POST", url: string, cookie?: string) => ctx.app.inject({ method, url, headers: cookie ? { cookie } : {} });
const state = async (cookie: string) => (await call("GET", "/api/me/heir", cookie)).json() as { pending: boolean };
const seen = async (cookie: string) => (await call("POST", "/api/me/heir/seen", cookie)).json() as { show: boolean };
const claim = async (cookie: string) => (await call("POST", "/api/me/heir/claim", cookie)).json() as { won: boolean; winnerName: string };

describe("CHG-038 – popup tìm admin thừa kế", () => {
  it("chưa đăng nhập thì không dùng được", async () => {
    for (const [method, url] of [["GET", "/api/me/heir"], ["POST", "/api/me/heir/seen"], ["POST", "/api/me/heir/claim"]] as const) {
      expect((await call(method, url)).statusCode).toBe(401);
    }
  });

  it("mỗi thành viên chỉ được hiện popup đúng 1 lần, kể cả 2 nơi mở cùng lúc", async () => {
    const a = await createUser(ctx);
    expect(await state(a.cookie)).toEqual({ pending: true });
    const both = await Promise.all([seen(a.cookie), seen(a.cookie)]);
    expect(both.map((r) => r.show).sort()).toEqual([false, true]);
    expect(await state(a.cookie)).toEqual({ pending: false });
    expect(await seen(a.cookie)).toEqual({ show: false });
  });

  it("Admin và Super Admin không thấy và không nhận được", async () => {
    for (const role of ["admin", "super_admin"] as const) {
      const u = await createUser(ctx, { role });
      expect(await state(u.cookie)).toEqual({ pending: false });
      expect(await seen(u.cookie)).toEqual({ show: false });
      expect((await call("POST", "/api/me/heir/claim", u.cookie)).statusCode).toBe(403);
    }
    const p = await createUser(ctx);
    expect(await state(p.cookie)).toEqual({ pending: true });
  });

  it("nhiều người bấm cùng lúc: đúng 1 người thắng, mọi người thấy cùng một tên, quyền không đổi", async () => {
    const people = [];
    for (let i = 0; i < 6; i++) people.push(await createUser(ctx, { username: `Bạn ${i}` }));
    const results = await Promise.all(people.map((p) => claim(p.cookie)));
    const winners = results.filter((r) => r.won);
    expect(winners).toHaveLength(1);
    expect(new Set(results.map((r) => r.winnerName))).toEqual(new Set([winners[0].winnerName]));

    const winner = people[results.findIndex((r) => r.won)];
    expect(winner.username).toBe(winners[0].winnerName);
    expect(await claim(winner.cookie)).toEqual({ won: true, winnerName: winner.username }); // bấm lại vẫn thắng
    expect(await ctx.database.db.select().from(auditLogs).where(eq(auditLogs.action, "heir.claim"))).toHaveLength(1);
    const [row] = await ctx.database.db.select().from(users).where(eq(users.id, winner.id));
    expect(row.role).toBe("participant");
  });

  it("đã có người nhận thì popup không hiện cho người khác; Super Admin thấy ai thắng", async () => {
    const sa = await createUser(ctx, { role: "super_admin", username: "Santa" });
    const a = await createUser(ctx);
    const b = await createUser(ctx);
    expect((await claim(a.cookie)).won).toBe(true);
    expect(await state(b.cookie)).toEqual({ pending: false });
    expect(await seen(b.cookie)).toEqual({ show: false });
    expect(await claim(b.cookie)).toEqual({ won: false, winnerName: a.username });

    const list = (await call("GET", "/api/admin/users", sa.cookie)).json().users as { id: string; isHeir: boolean }[];
    expect(list.filter((u) => u.isHeir).map((u) => u.id)).toEqual([a.id]);
  });
});
