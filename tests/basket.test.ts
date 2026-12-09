// CHG-027 – SCR-018 Giỏ quà (FR-042, BR-048 → BR-050, AC-038 → AC-041)
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { GiftSnapshot, MyGiftsDto } from "../shared/api-types";
import { BASKET_GROUPS } from "../shared/gift-types";
import { dailyOpens } from "../server/db/schema";
import { createGift, createTestApp, createUser, openToday, setStart, setVnTime, type TestCtx } from "./helpers";

let ctx: TestCtx;

beforeEach(async () => {
  ctx = await createTestApp();
  setVnTime("2026-12-08 09:00");
  await setStart(ctx, 3);
});
afterEach(async () => ctx.close());

const getGifts = (cookie?: string, query = "") =>
  ctx.app.inject({ method: "GET", url: `/api/me/gifts${query}`, headers: cookie ? { cookie } : {} });
const myGifts = async (cookie: string, query = "") => (await getGifts(cookie, query)).json() as MyGiftsDto;

async function seedOpen(userId: string, day: string, title: string, type: GiftSnapshot["type"] = "joke", extra: Partial<GiftSnapshot> = {}, row: Record<string, unknown> = {}) {
  await ctx.database.db.insert(dailyOpens).values({
    userId,
    day,
    snapshot: { type, title, content: `Nội dung ${title}`, url: null, imageUrl: null, delivery: null, ...extra },
    openedAt: new Date(`${day}T08:30:00+07:00`),
    ...row,
  } as never);
}

describe("GET /api/me/gifts", () => {
  it("AC-038: A mở 6 quà, B mở 3 quà → A chỉ thấy đúng 6 quà của mình (mới nhất trước), kể cả khi gọi kèm id của B", async () => {
    const a = await createUser(ctx, { username: "an" });
    const b = await createUser(ctx, { username: "binh" });
    for (const d of [3, 4, 5, 6, 7, 8]) await seedOpen(a.id, `2026-12-0${d}`, `Quà A ${d}`);
    for (const d of [5, 6, 7]) await seedOpen(b.id, `2026-12-0${d}`, `Quà B ${d}`);

    const res = await getGifts(a.cookie);
    expect(res.statusCode).toBe(200);
    expect(res.headers["cache-control"]).toContain("no-store");
    const dto = res.json() as MyGiftsDto;
    expect(dto.items.map((i) => i.title)).toEqual(["Quà A 8", "Quà A 7", "Quà A 6", "Quà A 5", "Quà A 4", "Quà A 3"]);
    expect(dto.items.map((i) => i.day)).toEqual([8, 7, 6, 5, 4, 3]);
    expect(dto.items[0].date).toBe("2026-12-08");
    expect(dto.counts).toEqual({ gifts: 6, waiting: 0, luck: 0 });

    // Mọi tham số "người dùng" đều bị bỏ qua – lấy theo phiên đăng nhập
    for (const q of [`?userId=${b.id}`, `?user_id=${b.id}`, `?id=${b.id}`, `?user=binh`, `?username=binh`]) {
      const again = await myGifts(a.cookie, q);
      expect(again.items).toHaveLength(6);
      expect(JSON.stringify(again)).not.toContain("Quà B");
    }
    // B cũng chỉ thấy quà của B
    const mineB = await myGifts(b.cookie, `?userId=${a.id}`);
    expect(mineB.items.map((i) => i.title)).toEqual(["Quà B 7", "Quà B 6", "Quà B 5"]);
  });

  it("chưa đăng nhập → 401; Admin / Super Admin cũng chỉ thấy giỏ của chính mình (BR-048)", async () => {
    expect((await getGifts()).statusCode).toBe(401);
    const sa = await createUser(ctx, { role: "super_admin", username: "santa2" });
    const admin = await createUser(ctx, { role: "admin", username: "quantri" });
    const a = await createUser(ctx, { username: "an" });
    await seedOpen(a.id, "2026-12-07", "Quà của A");
    await seedOpen(admin.id, "2026-12-06", "Quà của Admin");
    expect((await myGifts(sa.cookie, `?userId=${a.id}`)).items).toEqual([]);
    expect((await myGifts(admin.cookie, `?userId=${a.id}`)).items.map((i) => i.title)).toEqual(["Quà của Admin"]);
  });

  it("AC-039: A trúng 'Voucher Highlands 50.000đ' có mã → thẻ kèm mã đúng với quà đã trúng và với API xem lại", async () => {
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, {
      type: "voucher",
      title: "Voucher Highlands 50.000đ",
      content: "Dùng tại mọi cửa hàng Highlands.",
      delivery: "code",
      newCodes: "HLC-7Q2K-91XB",
      quantityMode: "limited",
      quantityLimit: 1,
    });
    const a = await createUser(ctx, { username: "an" });
    const opened = (await openToday(ctx, a.cookie, 8)).json();
    expect(opened.open.code).toBe("HLC-7Q2K-91XB");

    const dto = await myGifts(a.cookie);
    expect(dto.items).toHaveLength(1);
    expect(dto.items[0]).toMatchObject({
      day: 8,
      type: "voucher",
      title: "Voucher Highlands 50.000đ",
      summary: "Dùng tại mọi cửa hàng Highlands.",
      code: "HLC-7Q2K-91XB",
      isLuck: false,
    });
    expect(dto.items[0].handedOver).toBeUndefined(); // trao bằng mã → không có trạng thái "trao tận tay"
    // "Mở thẻ" dùng API xem lại sẵn có → cùng mã
    const view = (await ctx.app.inject({ method: "GET", url: "/api/calendar/days/8", headers: { cookie: a.cookie } })).json();
    expect(view.open.code).toBe(dto.items[0].code);
    // Người khác không có mã này trong giỏ
    const b = await createUser(ctx, { username: "binh" });
    expect(JSON.stringify(await myGifts(b.cookie))).not.toContain("HLC-7Q2K-91XB");
  });

  it("AC-040: 'Chúc may mắn' và quà dự phòng khi hết kho → isLuck, không tính vào số món quà / huy hiệu", async () => {
    const a = await createUser(ctx, { username: "an" });
    await seedOpen(a.id, "2026-12-04", "Chúc may mắn lần sau!", "luck");
    await seedOpen(a.id, "2026-12-05", "Chúc may mắn lần sau!", "luck", { fallback: true });
    await seedOpen(a.id, "2026-12-06", "Chuyện vui", "joke");
    const dto = await myGifts(a.cookie);
    expect(dto.items.filter((i) => i.isLuck).map((i) => i.date)).toEqual(["2026-12-05", "2026-12-04"]);
    expect(dto.counts).toEqual({ gifts: 1, waiting: 0, luck: 2 });
  });

  it("AC-041: chưa mở quà nào → danh sách rỗng, số liệu 0", async () => {
    const a = await createUser(ctx, { username: "an" });
    const dto = await myGifts(a.cookie);
    expect(dto).toEqual({ items: [], counts: { gifts: 0, waiting: 0, luck: 0 } });
  });

  it("thứ tự: ngày mới nhất trước, cùng ngày thì lượt mở sau đứng trước (BR-050)", async () => {
    const a = await createUser(ctx, { username: "an" });
    await seedOpen(a.id, "2026-12-05", "Cũ");
    await seedOpen(a.id, "2026-12-07", "Mới nhất");
    await seedOpen(a.id, "2026-12-06", "Giữa");
    expect((await myGifts(a.cookie)).items.map((i) => i.title)).toEqual(["Mới nhất", "Giữa", "Cũ"]);
  });

  it("chip trạng thái: quà trao tận tay chờ / đã trao (FR-029) và đếm 'chờ nhận tận tay'", async () => {
    const admin = await createUser(ctx, { role: "admin" });
    const sa = await createUser(ctx, { role: "super_admin", username: "santa2" });
    await createGift(ctx, admin.cookie, { type: "voucher", title: "Trà sữa size L", delivery: "hand" });
    const a = await createUser(ctx, { username: "an" });
    await openToday(ctx, a.cookie, 8);
    await seedOpen(a.id, "2026-12-07", "Thẻ điện thoại 50k", "phone_card", { delivery: "hand" });
    let dto = await myGifts(a.cookie);
    expect(dto.items.map((i) => [i.title, i.handedOver])).toEqual([
      ["Trà sữa size L", false],
      ["Thẻ điện thoại 50k", false],
    ]);
    expect(dto.counts.waiting).toBe(2);

    // Super Admin đánh dấu "Đã trao" quà hôm nay
    const winners = (await ctx.app.inject({ method: "GET", url: "/api/admin/winners", headers: { cookie: sa.cookie } })).json().winners;
    const id = winners.find((w: { gift: { title: string } }) => w.gift.title === "Trà sữa size L").id;
    const done = await ctx.app.inject({ method: "POST", url: `/api/admin/winners/${id}/delivered`, headers: { cookie: sa.cookie }, payload: { delivered: true } });
    expect(done.statusCode).toBe(200);
    dto = await myGifts(a.cookie);
    expect(dto.items.find((i) => i.title === "Trà sữa size L")?.handedOver).toBe(true);
    expect(dto.counts.waiting).toBe(1);
  });

  it("chip 'Đã trả lời' / 'Chưa trả lời' chỉ có ở câu đố / thử thách / câu hỏi thật lòng; không lộ đáp án", async () => {
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, { type: "riddle", title: "Câu đố tuần lộc", content: "Con tuần lộc nào mũi đỏ?", solution: "DAP-AN-RUDOLPH" });
    const a = await createUser(ctx, { username: "an" });
    await openToday(ctx, a.cookie, 8);
    await seedOpen(a.id, "2026-12-07", "Thử thách", "challenge");
    await seedOpen(a.id, "2026-12-06", "Chuyện vui", "joke");

    let dto = await myGifts(a.cookie);
    const by = (t: string) => dto.items.find((i) => i.title === t)!;
    expect(by("Câu đố tuần lộc").answered).toBe(false);
    expect(by("Thử thách").answered).toBe(false);
    expect(by("Chuyện vui").answered).toBeUndefined();
    expect(JSON.stringify(dto)).not.toContain("DAP-AN-RUDOLPH");

    const put = await ctx.app.inject({ method: "PUT", url: "/api/calendar/days/8/answer", headers: { cookie: a.cookie }, payload: { answer: "Rudolph" } });
    expect(put.statusCode).toBe(200);
    dto = await myGifts(a.cookie);
    expect(by("Câu đố tuần lộc").answered).toBe(true);
    // Đáp án chỉ hiện ở thẻ quà sau khi trả lời – không bao giờ nằm trong danh sách
    expect(JSON.stringify(dto)).not.toContain("DAP-AN-RUDOLPH");
  });

  it("bài hát phát được trên web → hasPlayer; link ngoài thì không", async () => {
    const a = await createUser(ctx, { username: "an" });
    await seedOpen(a.id, "2026-12-07", "Last Christmas", "song", { url: "/uploads/songs/last-christmas.mp3" });
    await seedOpen(a.id, "2026-12-06", "Bài trên YouTube", "song", { url: "https://www.youtube.com/watch?v=abc" });
    const dto = await myGifts(a.cookie);
    expect(dto.items.find((i) => i.title === "Last Christmas")?.hasPlayer).toBe(true);
    expect(dto.items.find((i) => i.title === "Bài trên YouTube")?.hasPlayer).toBeUndefined();
  });

  it("mô tả ngắn: gộp khoảng trắng, cắt ở 200 ký tự", async () => {
    const a = await createUser(ctx, { username: "an" });
    await seedOpen(a.id, "2026-12-07", "Truyện dài", "joke", { content: `Dòng một\n\n  dòng hai ${"x".repeat(400)}` });
    const [item] = (await myGifts(a.cookie)).items;
    expect(item.summary.startsWith("Dòng một dòng hai x")).toBe(true);
    expect(item.summary.length).toBeLessThanOrEqual(200);
    expect(item.summary.endsWith("…")).toBe(true);
  });
});

describe("Nhóm lọc Giỏ quà (SCR-018)", () => {
  it("mỗi loại quà (trừ 'Chúc may mắn') thuộc đúng một nhóm", async () => {
    const { GIFT_TYPES } = await import("../shared/gift-types");
    const groups = BASKET_GROUPS.filter((g) => g.types);
    for (const t of GIFT_TYPES.filter((x) => x !== "luck")) {
      expect(groups.filter((g) => g.types!.includes(t)).map((g) => g.key), t).toHaveLength(1);
    }
    expect(groups.some((g) => g.types!.includes("luck"))).toBe(false);
    expect(BASKET_GROUPS.map((g) => g.label)).toEqual(["Tất cả", "Voucher & thẻ", "Quà tặng", "Giải trí", "Câu đố & thử thách", "Thẻ ước"]);
  });
});
