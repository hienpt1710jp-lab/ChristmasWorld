// CHG-022 – Nhiều lượt mở quà / ngày: DAILY_DRAW_LIMIT, BR-010, BR-041 → BR-043, AC-029 → AC-031
import { afterEach, describe, expect, it } from "vitest";
import { parseConfig } from "../server/config";
import { setNow } from "../server/lib/clock";
import { createGift, createTestApp, createUser, openToday, setStart, setVnTime, type TestCtx } from "./helpers";

let ctx: TestCtx;
afterEach(async () => ctx?.close());

async function boot(env: Record<string, string> = {}) {
  ctx = await createTestApp(env);
  setVnTime("2026-12-08 09:00");
  await setStart(ctx, 3);
  return ctx;
}

async function calendar(cookie: string) {
  return (await ctx.app.inject({ method: "GET", url: "/api/calendar", headers: { cookie } })).json();
}

describe("Cấu hình số lượt (BR-041)", () => {
  it("mặc định 1 lượt / ngày, thưởng bật; giá trị lạ bị từ chối", () => {
    const c = parseConfig({ NODE_ENV: "test" });
    expect(c.dailyDrawLimit).toBe(1);
    expect(c.shareBonusDrawsPerDay).toBe(1);
    expect(parseConfig({ NODE_ENV: "test", DAILY_DRAW_LIMIT: "10" }).dailyDrawLimit).toBe(10);
    expect(parseConfig({ NODE_ENV: "test", SHARE_BONUS_DRAWS_PER_DAY: "0" }).shareBonusDrawsPerDay).toBe(0);
    for (const bad of ["0", "11", "-1", "2.5", "abc"]) {
      expect(() => parseConfig({ NODE_ENV: "test", DAILY_DRAW_LIMIT: bad })).toThrow();
    }
    for (const bad of ["2", "-1", "x"]) {
      expect(() => parseConfig({ NODE_ENV: "test", SHARE_BONUS_DRAWS_PER_DAY: bad })).toThrow();
    }
  });
});

describe("AC-031 – không khai báo DAILY_DRAW_LIMIT = như R1", () => {
  it("mỗi ngày 1 lượt, bấm lại chỉ xem lại; lịch báo 1 lượt", async () => {
    await boot();
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, { type: "joke", title: "J", content: "j" });
    const a = await createUser(ctx);
    let cal = await calendar(a.cookie);
    expect(cal).toMatchObject({ drawLimitToday: 1, drawsUsedToday: 0, drawsLeftToday: 1, todayOpened: false });
    const first = (await openToday(ctx, a.cookie, 8)).json();
    expect(first).toMatchObject({ alreadyOpened: false, drawsLeftToday: 0, drawLimitToday: 1, drawsUsedToday: 1 });
    expect(first.open).toMatchObject({ drawNo: 1, isBonus: false, drawsTotal: 1 });
    const again = (await openToday(ctx, a.cookie, 8)).json();
    expect(again.alreadyOpened).toBe(true);
    expect(again.open.gift).toEqual(first.open.gift);
    cal = await calendar(a.cookie);
    expect(cal.drawsLeftToday).toBe(0);
    expect(cal.tiles[7]).not.toHaveProperty("draws"); // 1 quà → không có "×N" (như R1)
    // Xin lượt 2 khi mỗi ngày chỉ 1 lượt → hết lượt
    const second = await openToday(ctx, a.cookie, 8, 2);
    expect(second.statusCode).toBe(400);
    expect(second.json().error.code).toBe("DAILY_LIMIT_REACHED");
  });
});

describe("AC-029 – DAILY_DRAW_LIMIT = 3", () => {
  it("mở 3 lần có 3 kết quả cố định; lần 4 báo hết lượt; ô hôm nay ×3", async () => {
    await boot({ DAILY_DRAW_LIMIT: "3" });
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, { type: "joke", title: "Chuyện 1", content: "a", weight: 1 });
    await createGift(ctx, admin.cookie, { type: "joke", title: "Chuyện 2", content: "b", weight: 1 });
    const a = await createUser(ctx);
    let cal = await calendar(a.cookie);
    expect(cal).toMatchObject({ drawLimitToday: 3, drawsUsedToday: 0, drawsLeftToday: 3 });

    const results = [];
    for (let i = 1; i <= 3; i++) {
      const r = (await openToday(ctx, a.cookie, 8)).json();
      expect(r.alreadyOpened).toBe(false);
      expect(r.open).toMatchObject({ drawNo: i, isBonus: false, drawsTotal: 3 });
      expect(r.drawsLeftToday).toBe(3 - i);
      results.push(r.open);
    }
    const fourth = await openToday(ctx, a.cookie, 8);
    expect(fourth.statusCode).toBe(400);
    expect(fourth.json().error).toMatchObject({ code: "DAILY_LIMIT_REACHED", message: "Hôm nay bạn đã mở hết lượt. Hẹn gặp lại ngày mai!" });

    // Kết quả cố định: refresh / máy khác thấy lại đúng 3 quà
    const view = (await ctx.app.inject({ method: "GET", url: "/api/calendar/days/8", headers: { cookie: a.cookie } })).json();
    expect(view.opens).toHaveLength(3);
    expect(view.opens.map((o: { drawNo: number }) => o.drawNo)).toEqual([1, 2, 3]);
    expect(view.opens.map((o: { gift: unknown }) => o.gift)).toEqual(results.map((o) => o.gift));
    expect(view.open.drawNo).toBe(1);

    cal = await calendar(a.cookie);
    expect(cal).toMatchObject({ drawLimitToday: 3, drawsUsedToday: 3, drawsLeftToday: 0, todayOpened: true });
    expect(cal.tiles[7]).toMatchObject({ state: "today_opened", draws: 3 });
  });

  it("xin đúng lượt (drawNo) là idempotent: bấm đúp / 2 tab không tiêu thêm lượt", async () => {
    await boot({ DAILY_DRAW_LIMIT: "3" });
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, { type: "voucher", title: "V", delivery: "code", newCodes: "C1\nC2\nC3\nC4\nC5\nC6" });
    const a = await createUser(ctx);
    const r1 = await Promise.all(Array.from({ length: 5 }, () => openToday(ctx, a.cookie, 8, 1)));
    expect(r1.every((r) => r.statusCode === 200)).toBe(true);
    expect(r1.filter((r) => !r.json().alreadyOpened)).toHaveLength(1);
    expect(new Set(r1.map((r) => r.json().open.code)).size).toBe(1);
    const r2 = await Promise.all(Array.from({ length: 5 }, () => openToday(ctx, a.cookie, 8, 2)));
    expect(r2.filter((r) => !r.json().alreadyOpened)).toHaveLength(1);
    expect((await calendar(a.cookie)).drawsUsedToday).toBe(2);
    // Không nhảy cóc
    const skip = await openToday(ctx, a.cookie, 8, 99);
    expect(skip.statusCode).toBe(400);
    const out = await openToday(ctx, a.cookie, 8, 20);
    expect(out.json().error.code).toBe("DRAW_OUT_OF_ORDER");
  });

  it("nhiều request cùng lúc không bao giờ vượt tổng số lượt", async () => {
    await boot({ DAILY_DRAW_LIMIT: "3" });
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, { type: "joke", title: "J", content: "j" });
    const a = await createUser(ctx);
    const rs = await Promise.all(Array.from({ length: 10 }, () => openToday(ctx, a.cookie, 8)));
    const ok = rs.filter((r) => r.statusCode === 200 && !r.json().alreadyOpened);
    const full = rs.filter((r) => r.statusCode === 400 && r.json().error.code === "DAILY_LIMIT_REACHED");
    expect(ok).toHaveLength(3);
    expect(full).toHaveLength(7);
    expect(ok.map((r) => r.json().open.drawNo).sort()).toEqual([1, 2, 3]);
    expect((await calendar(a.cookie)).drawsUsedToday).toBe(3);
  });
});

describe("Quy tắc quà qua nhiều lượt (BR-013 → BR-017)", () => {
  it("BR-015: tối đa 1 thẻ 'làm theo ý mình' trong mọi lượt của một người", async () => {
    await boot({ DAILY_DRAW_LIMIT: "4" });
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, { type: "wish", title: "Thẻ ước", weight: 1000 });
    await createGift(ctx, admin.cookie, { type: "joke", title: "Chuyện", content: "x", weight: 1 });
    const a = await createUser(ctx);
    const types: string[] = [];
    for (let i = 0; i < 4; i++) types.push((await openToday(ctx, a.cookie, 8)).json().open.gift.type);
    expect(types.filter((t) => t === "wish")).toHaveLength(1);
    expect(types[0]).toBe("wish");
  });

  it("kho hết giữa chừng: lượt đó nhận quà dự phòng, lượt trước vẫn giữ nguyên (BR-016)", async () => {
    await boot({ DAILY_DRAW_LIMIT: "2" });
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, { type: "voucher", title: "Voucher duy nhất", delivery: "hand", quantityMode: "limited", quantityLimit: 1 });
    const a = await createUser(ctx);
    const r1 = (await openToday(ctx, a.cookie, 8)).json();
    const r2 = (await openToday(ctx, a.cookie, 8)).json();
    expect(r1.open.gift.title).toBe("Voucher duy nhất");
    expect(r1.open.gift.fallback ?? false).toBe(false);
    expect(r2.open.gift.fallback).toBe(true);
    expect(r2.open.drawNo).toBe(2);
    const list = (await ctx.app.inject({ method: "GET", url: "/api/admin/gifts", headers: { cookie: admin.cookie } })).json();
    expect(list.gifts[0].issuedCount).toBe(1);
    expect(list.stockEmpty).toBe(true);
  });

  it("mỗi lượt là một lần random độc lập; mã voucher mỗi lượt một mã riêng (BR-026)", async () => {
    await boot({ DAILY_DRAW_LIMIT: "3" });
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, { type: "voucher", title: "V", delivery: "code", newCodes: "AA\nBB\nCC" });
    const a = await createUser(ctx);
    const codes = [];
    for (let i = 0; i < 3; i++) codes.push((await openToday(ctx, a.cookie, 8)).json().open.code);
    expect(new Set(codes).size).toBe(3);
  });
});

describe("Câu trả lời theo từng lượt", () => {
  it("PUT answer có drawNo chỉ ghi vào đúng lượt đó", async () => {
    await boot({ DAILY_DRAW_LIMIT: "2" });
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, { type: "truth", title: "Thật lòng", content: "Bạn thích gì?" });
    const a = await createUser(ctx);
    await openToday(ctx, a.cookie, 8);
    await openToday(ctx, a.cookie, 8);
    const put = await ctx.app.inject({
      method: "PUT",
      url: "/api/calendar/days/8/answer",
      headers: { cookie: a.cookie },
      payload: { answer: "Trà sữa", drawNo: 2 },
    });
    expect(put.statusCode).toBe(200);
    expect(put.json().open).toMatchObject({ drawNo: 2, answer: "Trà sữa" });
    const view = (await ctx.app.inject({ method: "GET", url: "/api/calendar/days/8", headers: { cookie: a.cookie } })).json();
    expect(view.opens[0].answer).toBeNull();
    expect(view.opens[1].answer).toBe("Trà sữa");
    // Không có drawNo → lượt 1 (tương thích R1)
    const put1 = await ctx.app.inject({ method: "PUT", url: "/api/calendar/days/8/answer", headers: { cookie: a.cookie }, payload: { answer: "Cà phê" } });
    expect(put1.json().open).toMatchObject({ drawNo: 1, answer: "Cà phê" });
  });
});

describe("Qua nửa đêm giờ VN (BR-042, EC-03)", () => {
  it("không cộng dồn: lượt chưa dùng của hôm qua không sang hôm nay; ngày mới có ngân sách mới", async () => {
    await boot({ DAILY_DRAW_LIMIT: "2" });
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, { type: "joke", title: "J", content: "j" });
    const a = await createUser(ctx);
    setNow("2026-12-08T23:59:59+07:00");
    await openToday(ctx, a.cookie, 8); // dùng 1/2 của 08/12
    setNow("2026-12-09T00:00:30+07:00"); // đã quá cửa sổ 10 s
    const cal = await calendar(a.cookie);
    expect(cal.today).toBe("2026-12-09");
    expect(cal).toMatchObject({ drawLimitToday: 2, drawsUsedToday: 0, drawsLeftToday: 2, todayOpened: false });
    expect(cal.tiles[7]).toMatchObject({ state: "opened" });
    // Lượt thứ 2 của 08/12 không mở bù được
    const late = await openToday(ctx, a.cookie, 8, 2);
    expect(late.statusCode).toBe(400);
    expect(late.json().error.code).toBe("MISSED");
    // Hôm nay là ngày mới, 2 lượt đầy đủ
    expect((await openToday(ctx, a.cookie, 9)).json().open).toMatchObject({ drawNo: 1, date: "2026-12-09" });
    expect((await openToday(ctx, a.cookie, 9)).json().open).toMatchObject({ drawNo: 2 });
    expect((await openToday(ctx, a.cookie, 9)).json().error.code).toBe("DAILY_LIMIT_REACHED");
  });

  it("trong 10 s sau 00:00 vẫn tính ngày cũ nhưng chỉ được 1 lượt", async () => {
    await boot({ DAILY_DRAW_LIMIT: "3" });
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, { type: "joke", title: "J", content: "j" });
    const a = await createUser(ctx);
    setNow("2026-12-08T23:59:55+07:00");
    expect((await openToday(ctx, a.cookie, 8)).json().open.drawNo).toBe(1);
    setNow("2026-12-09T00:00:02+07:00"); // 7 s sau nửa đêm
    const grace = (await openToday(ctx, a.cookie, 8)).json();
    expect(grace.alreadyOpened).toBe(false);
    expect(grace.open).toMatchObject({ drawNo: 2, date: "2026-12-08" });
    const more = await openToday(ctx, a.cookie, 8);
    expect(more.statusCode).toBe(400);
    expect(more.json().error.code).toBe("DAILY_LIMIT_REACHED");
    // Ngày 09/12 hoàn toàn không bị ảnh hưởng
    expect((await openToday(ctx, a.cookie, 9)).json().open).toMatchObject({ drawNo: 1, date: "2026-12-09" });
  });

  it("00:00:00 đúng: ô hôm qua có ×N, ô hôm nay mở lại từ lượt 1", async () => {
    await boot({ DAILY_DRAW_LIMIT: "2" });
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, { type: "joke", title: "J", content: "j" });
    const a = await createUser(ctx);
    setNow("2026-12-08T10:00:00+07:00");
    await openToday(ctx, a.cookie, 8);
    await openToday(ctx, a.cookie, 8);
    setNow("2026-12-09T00:00:00+07:00");
    await new Promise((r) => setTimeout(r, 15)); // đồng hồ chạy tiếp từ mốc giả
    const cal = await calendar(a.cookie);
    expect(cal.tiles[7]).toMatchObject({ state: "opened", draws: 2 });
    expect(cal.tiles[8].state).toBe("today");
    expect(cal.drawsLeftToday).toBe(2);
  });
});

describe("Quản trị – SCR-011 mỗi lượt một dòng", () => {
  it("winners có drawNo / isBonus cho từng lượt, nhiều lượt cùng ngày", async () => {
    await boot({ DAILY_DRAW_LIMIT: "2" });
    const sa = await createUser(ctx, { role: "super_admin" });
    await createGift(ctx, sa.cookie, { type: "joke", title: "J", content: "j" });
    const a = await createUser(ctx);
    await openToday(ctx, a.cookie, 8);
    await openToday(ctx, a.cookie, 8);
    const w = (await ctx.app.inject({ method: "GET", url: "/api/admin/winners", headers: { cookie: sa.cookie } })).json().winners;
    expect(w).toHaveLength(2);
    expect(w.map((x: { drawNo: number }) => x.drawNo).sort()).toEqual([1, 2]);
    expect(w.every((x: { isBonus: boolean }) => x.isBonus === false)).toBe(true);
  });
});
