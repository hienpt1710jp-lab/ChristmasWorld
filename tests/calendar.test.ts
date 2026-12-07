import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { weightedPick } from "../server/modules/gift-engine";
import { createGift, createTestApp, createUser, openToday, setStart, setVnTime, type TestCtx } from "./helpers";

let ctx: TestCtx;
beforeEach(async () => {
  ctx = await createTestApp();
  setVnTime("2026-12-08 09:00");
  await setStart(ctx, 3);
});
afterEach(async () => ctx.close());

describe("Màn hình Lịch – mở quà", () => {
  it("AC-003 / AC-004: mở đúng 1 quà, refresh / máy khác thấy lại đúng quà", async () => {
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, { type: "joke", title: "Chuyện vui", content: "Ha ha" });
    await createGift(ctx, admin.cookie, { type: "riddle", title: "Câu đố", content: "Con gì?" });
    const a = await createUser(ctx);
    const first = await openToday(ctx, a.cookie, 8);
    expect(first.statusCode).toBe(200);
    expect(first.json().alreadyOpened).toBe(false);
    const again = await openToday(ctx, a.cookie, 8);
    expect(again.json().alreadyOpened).toBe(true);
    expect(again.json().open.gift).toEqual(first.json().open.gift);
    const cal = (await ctx.app.inject({ method: "GET", url: "/api/calendar", headers: { cookie: a.cookie } })).json();
    expect(cal.todayOpened).toBe(true);
    expect(cal.tiles[7].state).toBe("today_opened");
    expect(cal.tiles[7].giftType).toBe(first.json().open.gift.type);
  });

  it("AC-005: ô hôm qua chưa mở → Đã lỡ, không random", async () => {
    const a = await createUser(ctx);
    const res = await openToday(ctx, a.cookie, 7);
    expect(res.statusCode).toBe(400);
    expect(res.json().error.code).toBe("MISSED");
    expect(res.json().error.message).toBe("Đã lỡ – ô 07/12 không mở bù được");
  });

  it("AC-006: ngày bắt đầu 03/12 → ô 01, 02 không có quà; trạng thái các ô", async () => {
    const a = await createUser(ctx);
    const cal = (await ctx.app.inject({ method: "GET", url: "/api/calendar", headers: { cookie: a.cookie } })).json();
    expect(cal.tiles).toHaveLength(25);
    expect(cal.tiles[0].state).toBe("none");
    expect(cal.tiles[1].state).toBe("none");
    expect(cal.tiles[2].state).toBe("missed");
    expect(cal.tiles[7].state).toBe("today");
    expect(cal.tiles[8].state).toBe("locked");
    expect(cal.tiles[24].state).toBe("christmas");
    expect(cal.phase).toBe("running");
    const res = await openToday(ctx, a.cookie, 2);
    expect(res.statusCode).toBe(400);
  });

  it("E1: ô tương lai bị khóa", async () => {
    const a = await createUser(ctx);
    const res = await openToday(ctx, a.cookie, 9);
    expect(res.json().error.message).toBe("Mở vào ngày 09/12 – quay lại nhé!");
  });

  it("AC-007: ngày 25/12 không mở quà", async () => {
    setVnTime("2026-12-25 10:00");
    const a = await createUser(ctx);
    const res = await openToday(ctx, a.cookie, 25);
    expect(res.statusCode).toBe(400);
    expect(res.json().error.code).toBe("CHRISTMAS");
  });

  it("AC-008: voucher còn 1 suất → người thứ 2 không trúng được", async () => {
    const admin = await createUser(ctx, { role: "admin" });
    const id = await createGift(ctx, admin.cookie, {
      type: "voucher",
      title: "Voucher trà sữa",
      delivery: "hand",
      quantityMode: "limited",
      quantityLimit: 1,
    });
    const a = await createUser(ctx);
    const b = await createUser(ctx);
    expect((await openToday(ctx, a.cookie, 8)).json().open.gift.title).toBe("Voucher trà sữa");
    const rb = (await openToday(ctx, b.cookie, 8)).json();
    expect(rb.open.gift.fallback).toBe(true); // BR-016 kho hết
    const list = (await ctx.app.inject({ method: "GET", url: "/api/admin/gifts", headers: { cookie: admin.cookie } })).json();
    const g = list.gifts.find((x: { id: string }) => x.id === id);
    expect(g.remaining).toBe(0);
    expect(g.effectiveStatus).toBe("out");
    expect(list.stockEmpty).toBe(true);
  });

  it("Câu đố: đáp án chỉ hiện cho người chơi sau khi họ trả lời", async () => {
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, { type: "riddle", title: "Đố vui", content: "Con gì có bốn chân?", solution: "Con mèo" });
    const a = await createUser(ctx);
    const opened = (await openToday(ctx, a.cookie, 8)).json();
    expect(opened.open.gift.solution ?? null).toBeNull();
    const ans = await ctx.app.inject({ method: "PUT", url: "/api/calendar/days/8/answer", headers: { cookie: a.cookie }, payload: { answer: "Con chó" } });
    expect(ans.statusCode).toBe(200);
    expect(ans.json().open.gift.solution).toBe("Con mèo");
  });

  it("BR-027: voucher trao tận tay hiển thị cách trao", async () => {
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, { type: "phone_card", title: "Thẻ 50k", delivery: "hand" });
    const a = await createUser(ctx);
    const r = (await openToday(ctx, a.cookie, 8)).json();
    expect(r.open.gift.delivery).toBe("hand");
    expect(r.open.code).toBeNull();
  });

  it("AC-009: quà hiện mã có 3 mã → 3 người nhận 3 mã khác nhau, người thứ 4 không trúng", async () => {
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, {
      type: "voucher",
      title: "Voucher",
      delivery: "code",
      newCodes: "AAA-1111\nBBB-2222\nCCC-3333\nAAA-1111\n\n",
    });
    const codes: string[] = [];
    for (let i = 0; i < 3; i++) {
      const u = await createUser(ctx);
      codes.push((await openToday(ctx, u.cookie, 8)).json().open.code);
    }
    expect(new Set(codes).size).toBe(3);
    const u4 = await createUser(ctx);
    const r4 = (await openToday(ctx, u4.cookie, 8)).json();
    expect(r4.open.code).toBeNull();
    expect(r4.open.gift.fallback).toBe(true);
  });

  it("AC-010: thẻ 'làm theo ý mình' – mỗi người tối đa 1 thẻ", async () => {
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, { type: "wish", title: "Thẻ ước", weight: 1000 });
    await createGift(ctx, admin.cookie, { type: "joke", title: "Chuyện", content: "x", weight: 1 });
    const a = await createUser(ctx);
    expect((await openToday(ctx, a.cookie, 8)).json().open.gift.type).toBe("wish");
    for (const d of [9, 10, 11, 12]) {
      setVnTime(`2026-12-${String(d).padStart(2, "0")} 09:00`);
      expect((await openToday(ctx, a.cookie, d)).json().open.gift.type).toBe("joke");
    }
  });

  it("AC-011: tỷ lệ ước tính theo trọng số", async () => {
    const admin = await createUser(ctx, { role: "admin" });
    const x = await createGift(ctx, admin.cookie, { type: "joke", title: "X", content: "x", weight: 1 });
    const y = await createGift(ctx, admin.cookie, { type: "joke", title: "Y", content: "y", weight: 3 });
    await createGift(ctx, admin.cookie, { type: "joke", title: "Z ẩn", content: "z", weight: 5, status: "hidden" });
    const list = (await ctx.app.inject({ method: "GET", url: "/api/admin/gifts", headers: { cookie: admin.cookie } })).json();
    const pct = (id: string) => list.gifts.find((g: { id: string }) => g.id === id).estimatedPercent;
    expect(pct(x)).toBe(25);
    expect(pct(y)).toBe(75);
    expect(list.visibleInRandom).toBe(2);
  });

  it("BR-017: random có trọng số", () => {
    const items = [{ id: "x", weight: 1 }, { id: "y", weight: 3 }];
    expect(weightedPick(items, () => 0).id).toBe("x");
    expect(weightedPick(items, () => 1).id).toBe("y");
    expect(weightedPick(items, () => 3).id).toBe("y");
  });

  it("AC-012: bấm mở cùng lúc trên 2 tab chỉ tạo 1 kết quả", async () => {
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, { type: "voucher", title: "V", delivery: "code", newCodes: "C1\nC2\nC3\nC4\nC5" });
    const a = await createUser(ctx);
    const results = await Promise.all(Array.from({ length: 5 }, () => openToday(ctx, a.cookie, 8)));
    const bodies = results.map((r) => r.json());
    expect(bodies.every((b) => b.open.code === bodies[0].open.code)).toBe(true);
    expect(bodies.filter((b) => !b.alreadyOpened)).toHaveLength(1);
    const detail = (await ctx.app.inject({ method: "GET", url: "/api/admin/gifts", headers: { cookie: admin.cookie } })).json();
    expect(detail.gifts[0].issuedCount).toBe(1);
  });

  it("EC-03: bấm 23:59:59, request tới sau 00:00 vẫn tính ngày cũ", async () => {
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, { type: "joke", title: "J", content: "j" });
    const a = await createUser(ctx);
    setVnTime("2026-12-09 00:00");
    const r = await openToday(ctx, a.cookie, 8);
    expect(r.statusCode).toBe(200);
    expect(r.json().open.date).toBe("2026-12-08");
  });

  it("AC-016 / BR-019: sửa quà sau khi trúng không đổi quà đã trúng", async () => {
    const admin = await createUser(ctx, { role: "admin" });
    const id = await createGift(ctx, admin.cookie, { type: "joke", title: "Bản gốc", content: "gốc" });
    const a = await createUser(ctx);
    await openToday(ctx, a.cookie, 8);
    const upd = await ctx.app.inject({
      method: "PUT",
      url: `/api/admin/gifts/${id}`,
      headers: { cookie: admin.cookie },
      payload: { type: "joke", title: "Đã sửa", content: "mới", url: null, imagePath: null, delivery: null, quantityMode: "unlimited", quantityLimit: null, weight: 1, status: "visible", newCodes: "" },
    });
    expect(upd.statusCode).toBe(200);
    const view = (await ctx.app.inject({ method: "GET", url: "/api/calendar/days/8", headers: { cookie: a.cookie } })).json();
    expect(view.open.gift.title).toBe("Bản gốc");
  });

  it("Lịch chưa đặt ngày bắt đầu → không mở được", async () => {
    const fresh = await createTestAppNoStart();
    try {
      const a = await createUser(fresh);
      const cal = (await fresh.app.inject({ method: "GET", url: "/api/calendar", headers: { cookie: a.cookie } })).json();
      expect(cal.phase).toBe("not_configured");
      expect(cal.tiles[7].state).toBe("locked");
      expect((await openToday(fresh, a.cookie, 8)).json().error.code).toBe("NOT_STARTED");
    } finally {
      await fresh.close();
    }
  });
});

async function createTestAppNoStart() {
  const { createTestApp } = await import("./helpers");
  return createTestApp();
}
