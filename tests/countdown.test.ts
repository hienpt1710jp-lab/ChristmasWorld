// CHG-039 – popup đếm ngược: máy chủ trả giờ, hiện tới hết ngày đổi quà
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { countdownVisible } from "../shared/calendar";
import { setNow } from "../server/lib/clock";
import { createTestApp, createUser, setVnTime, type TestCtx } from "./helpers";

let ctx: TestCtx;
beforeEach(async () => {
  ctx = await createTestApp();
  setVnTime("2026-12-25 08:30");
});
afterEach(async () => {
  setNow(new Date());
  await ctx.close();
});

describe("CHG-039 – đếm ngược giờ đổi quà", () => {
  it("/api/auth/me trả giờ máy chủ và giờ đổi quà 25/12 11:11, cả khi chưa đăng nhập", async () => {
    const u = await createUser(ctx);
    for (const cookie of ["", u.cookie]) {
      const me = (await ctx.app.inject({ method: "GET", url: "/api/auth/me", headers: cookie ? { cookie } : {} })).json();
      expect(me.serverNow).toMatch(/^2026-12-25T01:30:/); // đồng hồ giả vẫn chạy tiếp
      expect(me.exchangeAt).toBe("2026-12-25T04:11:00.000Z");
    }
  });

  it("hiện trước và trong ngày 25/12, từ 26/12 thì thôi", () => {
    const at = new Date("2026-12-25T11:11:00+07:00");
    for (const t of ["2026-12-20T09:00:00", "2026-12-25T11:10:59", "2026-12-25T23:59:59"]) {
      expect(countdownVisible(new Date(t + "+07:00"), at)).toBe(true);
    }
    expect(countdownVisible(new Date("2026-12-26T00:00:00+07:00"), at)).toBe(false);
  });
});
