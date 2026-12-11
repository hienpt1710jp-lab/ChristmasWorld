// CHG-025 – GL-05 Dải thông báo trúng quà (FR-041, BR-044 → BR-047, AC-034 → AC-037)
import { eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { GiftSnapshot, TickerDto } from "../shared/api-types";
import { tickerSentence } from "../shared/ticker";
import { dailyOpens, users } from "../server/db/schema";
import { createGift, createTestApp, createUser, openToday, setStart, setVnTime, type TestCtx } from "./helpers";

let ctx: TestCtx;

beforeEach(async () => {
  ctx = await createTestApp();
  setVnTime("2026-12-08 09:00");
  await setStart(ctx, 3);
});
afterEach(async () => ctx.close());

const getTicker = async (cookie?: string) =>
  ctx.app.inject({ method: "GET", url: "/api/ticker", headers: cookie ? { cookie } : {} });
const ticker = async (cookie: string) => (await getTicker(cookie)).json() as TickerDto;

/** Ghi thẳng một kết quả mở quà (để dựng các ngày đã qua – API không cho mở bù) */
async function seedOpen(userId: string, day: string, title: string, type: GiftSnapshot["type"] = "present", extra: Partial<GiftSnapshot> = {}) {
  await ctx.database.db.insert(dailyOpens).values({
    userId,
    day,
    snapshot: { type, title, content: "", url: null, imageUrl: null, delivery: null, ...extra },
  });
}

describe("GET /api/ticker – chọn người trúng (BR-045)", () => {
  it("AC-034: A chưa bốc, B đã trúng 'Voucher 50k' → 'B đã trúng Voucher 50k…'", async () => {
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, { type: "present", title: "Voucher 50k" });
    const a = await createUser(ctx, { username: "an" });
    const b = await createUser(ctx, { username: "binh" });
    expect((await openToday(ctx, b.cookie, 8)).json().open.gift.title).toBe("Voucher 50k");

    const res = await getTicker(a.cookie);
    expect(res.statusCode).toBe(200);
    expect(res.headers["cache-control"]).toContain("no-store");
    const t = res.json() as TickerDto;
    expect(t).toMatchObject({ mode: "tease", today: "2026-12-08", winner: { name: "binh", giftTitle: "Voucher 50k", day: "2026-12-08" }, drawsLeft: 1 });
    const s = tickerSentence(t)!;
    expect(s.plain).toBe("binh đã trúng Voucher 50k. Còn bạn thì sao, lại chờ may mắn đến à?");
    expect(s.gold).toBe(false);
    expect(s.parts.at(-1)).toEqual({ kind: "smirk" });
  });

  it("A chỉ trúng 'Chúc may mắn' → vẫn là câu trêu; không bao giờ chọn người trúng 'Chúc may mắn', quà dự phòng hay chính A", async () => {
    const a = await createUser(ctx, { username: "an" });
    const b = await createUser(ctx, { username: "binh" });
    const c = await createUser(ctx, { username: "chi" });
    const d = await createUser(ctx, { username: "dung" });
    await seedOpen(a.id, "2026-12-08", "Chúc may mắn lần sau!", "luck");
    await seedOpen(b.id, "2026-12-08", "Thẻ điện thoại 50k", "phone_card");
    await seedOpen(c.id, "2026-12-08", "Chúc may mắn lần sau!", "luck");
    await seedOpen(d.id, "2026-12-08", "Chúc may mắn lần sau!", "luck", { fallback: true });
    for (let i = 0; i < 25; i++) {
      const t = await ticker(a.cookie);
      expect(t.mode).toBe("tease");
      expect(t.winner?.name).toBe("binh");
    }
    expect((await ticker(a.cookie)).drawsLeft).toBe(0); // đã bốc hôm nay (ra 'Chúc may mắn')
  });

  it("người trúng được chọn ngẫu nhiên giữa nhiều người trúng quà thật hôm nay (đổi người giữa các lượt)", async () => {
    const a = await createUser(ctx, { username: "an" });
    const names = ["binh", "chi", "dung"];
    for (const n of names) await seedOpen((await createUser(ctx, { username: n })).id, "2026-12-08", `Quà của ${n}`);
    const seen = new Set<string>();
    for (let i = 0; i < 60; i++) {
      const t = await ticker(a.cookie);
      expect(names).toContain(t.winner!.name);
      expect(t.winner!.giftTitle).toBe(`Quà của ${t.winner!.name}`);
      seen.add(t.winner!.name);
    }
    expect(seen.size).toBeGreaterThan(1);
  });

  it("AC-035: A vừa trúng 'Thẻ làm theo ý mình' → dải vàng chúc mừng, không còn lượt", async () => {
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, { type: "wish", title: "Thẻ làm theo ý mình" });
    const a = await createUser(ctx, { username: "an" });
    await openToday(ctx, a.cookie, 8);
    const t = await ticker(a.cookie);
    expect(t).toMatchObject({ mode: "won", myGift: { title: "Thẻ làm theo ý mình" }, drawsLeft: 0 });
    expect(t.winner).toBeUndefined();
    const s = tickerSentence(t)!;
    expect(s.gold).toBe(true);
    expect(s.plain).toBe("Chúc mừng bạn đã bốc trúng Thẻ làm theo ý mình nhé. Ngày mai lại bốc quà tiếp nè!");
  });

  it("câu 'còn lượt' chỉ xuất hiện khi API báo còn lượt (CHG-022 – nhánh này luôn 0)", () => {
    const s = tickerSentence({ mode: "won", today: "2026-12-08", myGift: { title: "Voucher" }, drawsLeft: 2 })!;
    expect(s.plain).toBe("Chúc mừng bạn đã bốc trúng Voucher nhé. Hôm nay còn 2 lượt – bốc tiếp nè!");
    // drawsLeft là tùy chọn
    expect(tickerSentence({ mode: "won", today: "2026-12-08", myGift: { title: "Voucher" } })!.plain).toContain("Ngày mai lại bốc quà tiếp nè!");
  });

  it("AC-036: hôm nay chưa ai trúng quà thật, hôm qua C trúng → 'Hôm qua C…'; không nêu A, người bị tắt, hay 'Chúc may mắn'", async () => {
    const a = await createUser(ctx, { username: "an" });
    const c = await createUser(ctx, { username: "chi" });
    const off = await createUser(ctx, { username: "nghiviec" });
    const luck = await createUser(ctx, { username: "xuive" });
    await seedOpen(a.id, "2026-12-07", "Quà của chính A");
    await seedOpen(c.id, "2026-12-07", "Voucher trà sữa");
    await seedOpen(off.id, "2026-12-07", "Quà của người đã bị tắt");
    await seedOpen(luck.id, "2026-12-07", "Chúc may mắn lần sau!", "luck");
    await ctx.database.db.update(users).set({ deactivatedAt: new Date() }).where(eq(users.id, off.id));
    // hôm nay chỉ có người trúng 'Chúc may mắn'
    await seedOpen(luck.id, "2026-12-08", "Chúc may mắn lần sau!", "luck");

    for (let i = 0; i < 20; i++) {
      const t = await ticker(a.cookie);
      expect(t.mode).toBe("tease");
      expect(t.winner).toEqual({ name: "chi", giftTitle: "Voucher trà sữa", day: "2026-12-07" });
    }
    expect(tickerSentence(await ticker(a.cookie))!.plain).toBe("Hôm qua chi đã trúng Voucher trà sữa. Còn bạn thì sao, lại chờ may mắn đến à?");
  });

  it("người trúng ở ngày gần nhất không phải hôm qua → 'Ngày dd/12, …'; chỉ lấy ngày gần nhất", async () => {
    const a = await createUser(ctx, { username: "an" });
    const c = await createUser(ctx, { username: "chi" });
    const d = await createUser(ctx, { username: "dung" });
    await seedOpen(c.id, "2026-12-05", "Quà cũ hơn");
    await seedOpen(d.id, "2026-12-06", "Thử thách vui", "challenge");
    const t = await ticker(a.cookie);
    expect(t.winner).toEqual({ name: "dung", giftTitle: "Thử thách vui", day: "2026-12-06" });
    expect(tickerSentence(t)!.plain).toBe("Ngày 06/12, dung đã trúng Thử thách vui. Còn bạn thì sao, lại chờ may mắn đến à?");
  });

  it("chưa ai trúng quà thật ở bất kỳ ngày nào → câu 'đang chờ người may mắn đầu tiên'", async () => {
    const a = await createUser(ctx, { username: "an" });
    const b = await createUser(ctx, { username: "binh" });
    await seedOpen(b.id, "2026-12-08", "Chúc may mắn lần sau!", "luck");
    const t = await ticker(a.cookie);
    expect(t).toMatchObject({ mode: "empty", drawsLeft: 1 });
    expect(t.winner).toBeUndefined();
    expect(tickerSentence(t)!.plain).toBe("Quà hôm nay vẫn đang chờ người may mắn đầu tiên. Bạn thử vận may chưa?");
  });
});

describe("GET /api/ticker – ẩn dải (BR-047) và riêng tư (BR-046)", () => {
  it("AC-037: ngày 25/12 → ẩn", async () => {
    const a = await createUser(ctx, { username: "an" });
    const b = await createUser(ctx, { username: "binh" });
    await seedOpen(b.id, "2026-12-24", "Quà ngày 24");
    setVnTime("2026-12-24 20:00");
    expect((await ticker(a.cookie)).mode).toBe("tease");
    setVnTime("2026-12-25 09:00");
    const t = await ticker(a.cookie);
    expect(t.mode).toBe("hidden");
    expect(t.winner).toBeUndefined();
    expect(tickerSentence(t)).toBeNull();
    setVnTime("2026-12-27 09:00");
    expect((await ticker(a.cookie)).mode).toBe("hidden");
  });

  it("AC-037: trước ngày bắt đầu lịch → ẩn", async () => {
    const a = await createUser(ctx, { username: "an" });
    const b = await createUser(ctx, { username: "binh" });
    await seedOpen(b.id, "2026-12-08", "Quà");
    await setStart(ctx, 10);
    expect((await ticker(a.cookie)).mode).toBe("hidden");
    await setStart(ctx, 3);
    expect((await ticker(a.cookie)).mode).toBe("tease");
  });

  it("AC-037: lịch chưa đặt ngày bắt đầu → ẩn", async () => {
    const fresh = await createTestApp();
    try {
      setVnTime("2026-12-08 09:00");
      const a = await createUser(fresh, { username: "an" });
      const res = await fresh.app.inject({ method: "GET", url: "/api/ticker", headers: { cookie: a.cookie } });
      expect(res.json().mode).toBe("hidden");
    } finally {
      await fresh.close();
    }
  });

  it("AC-037: WINNER_TICKER_ENABLED=false → ẩn", async () => {
    const off = await createTestApp({ WINNER_TICKER_ENABLED: "false" });
    try {
      setVnTime("2026-12-08 09:00");
      await setStart(off, 3);
      const a = await createUser(off, { username: "an" });
      const b = await createUser(off, { username: "binh" });
      await off.database.db.insert(dailyOpens).values({
        userId: b.id,
        day: "2026-12-08",
        snapshot: { type: "present", title: "Quà", content: "", url: null, imageUrl: null, delivery: null },
      });
      const res = await off.app.inject({ method: "GET", url: "/api/ticker", headers: { cookie: a.cookie } });
      expect(res.statusCode).toBe(200);
      expect(res.json().mode).toBe("hidden");
      expect(res.json().winner).toBeUndefined();
    } finally {
      await off.close();
    }
  });

  it("mặc định bật khi không đặt biến", () => {
    expect(ctx.config.winnerTickerEnabled).toBe(true);
  });

  it("chưa đăng nhập → 401", async () => {
    const res = await getTicker();
    expect(res.statusCode).toBe(401);
  });

  it("BR-046: chỉ có tên hiển thị + tên quà – không lộ mã voucher, đáp án, nội dung, ảnh", async () => {
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, { type: "voucher", title: "Voucher Highlands", delivery: "code", newCodes: "BI-MAT-12345", quantityMode: "limited", quantityLimit: 1 });
    const a = await createUser(ctx, { username: "an" });
    const b = await createUser(ctx, { username: "binh" });
    const won = (await openToday(ctx, b.cookie, 8)).json();
    expect(won.open.code).toBe("BI-MAT-12345");
    await seedOpen(b.id, "2026-12-07", "Câu đố đêm đông", "riddle", { content: "NOI-DUNG-RIENG", solution: "DAP-AN-RIENG", imageUrl: "/uploads/x.webp" });

    const body = (await getTicker(a.cookie)).body;
    expect(body).not.toContain("BI-MAT-12345");
    expect(body).not.toContain("DAP-AN-RIENG");
    expect(body).not.toContain("NOI-DUNG-RIENG");
    expect(body).not.toContain("/uploads/");
    expect(Object.keys(JSON.parse(body).winner).sort()).toEqual(["day", "giftTitle", "name"]);
    expect(JSON.parse(body).winner.name).toBe("binh");
  });
});
