// CHG-029 (đổi tên, Premium – thẻ ước của thành viên, x2 lượt thưởng 14/12) và CHG-030 (chuỗi chăm chỉ, mở bù cuối tuần 25/12)
import { afterEach, describe, expect, it } from "vitest";
import { checkNewName, memberWishText, MEMBER_WISH_TITLE } from "../shared/names";
import { isMakeupOpen, makeupDays, streakDays, streakOf, tickerReminder } from "../shared/streak";
import { createGift, createTestApp, createUser, login, openToday, setStart, setVnTime, type TestCtx } from "./helpers";

let ctx: TestCtx;
afterEach(async () => {
  await ctx?.close();
  ctx = undefined as unknown as TestCtx;
});

async function boot(env: Record<string, string> = {}, at = "2026-12-12 09:00", start = 3) {
  ctx = await createTestApp(env);
  setVnTime(at);
  await setStart(ctx, start);
  return ctx;
}

const inject = (method: "GET" | "POST" | "PUT" | "PATCH", url: string, cookie: string, payload?: unknown) =>
  ctx.app.inject({ method, url, headers: { cookie }, ...(payload === undefined ? {} : { payload: payload as object }) });
const calendar = async (cookie: string) => (await inject("GET", "/api/calendar", cookie)).json();
const rename = (cookie: string, name: string) => inject("PATCH", "/api/profile/name", cookie, { name });
const premium = (cookie: string, choice: "yes" | "no") => inject("PUT", "/api/profile/premium", cookie, { choice, source: "popup" });

describe("CHG-029 – đổi tên (một tên cho đăng nhập và hiển thị)", () => {
  it("kiểm tra tên mới phía chung (shared/names)", () => {
    expect(checkNewName("", "an").ok).toBe(false);
    expect(checkNewName("a", "an").ok).toBe(false);
    expect(checkNewName("  an  ", "an")).toMatchObject({ ok: false }); // giống tên hiện tại
    expect(checkNewName("An", "an").ok).toBe(true); // chỉ đổi hoa / thường vẫn là đổi tên
    expect(checkNewName("@@bad", "an").ok).toBe(false);
    expect(checkNewName("Nguyễn Văn B", "an")).toMatchObject({ ok: true, value: "Nguyễn Văn B" });
  });

  it("đổi tên → đăng nhập bằng tên mới, tên cũ hết dùng; tên trùng (không phân biệt hoa thường) bị từ chối", async () => {
    await boot({ SIGNUP_OPEN: "false" });
    const a = await createUser(ctx, { username: "alice" });
    await createUser(ctx, { username: "bob" });
    const dup = await rename(a.cookie, "BOB");
    expect(dup.statusCode).toBe(409);
    expect(dup.json().error.code).toBe("NAME_TAKEN");

    const ok = await rename(a.cookie, "Alice Mới");
    expect(ok.statusCode).toBe(200);
    expect(ok.json().user).toMatchObject({ username: "Alice Mới", displayName: "Alice Mới" });
    expect(await login(ctx, "alice mới", "secret123")).toBeTruthy();
    await expect(login(ctx, "alice", "secret123")).rejects.toThrow();

    const bad = await rename(a.cookie, "x");
    expect(bad.statusCode).toBe(400);
  });
});

describe("CHG-029 – lời mời Premium: thẻ ước của thành viên", () => {
  it("Đồng ý tạo đúng 1 thẻ ước (gọi lại không tạo thêm), sau đó không chuyển về Không đồng ý", async () => {
    await boot();
    const sa = await createUser(ctx, { role: "super_admin" });
    const a = await createUser(ctx, { username: "carol" });
    expect((await inject("GET", "/api/auth/me", a.cookie)).json().user.premiumChoice ?? null).toBeNull();

    expect((await premium(a.cookie, "yes")).json()).toEqual({ premiumChoice: "yes" });
    expect((await premium(a.cookie, "yes")).statusCode).toBe(200);
    const gifts = (await inject("GET", "/api/admin/gifts", sa.cookie)).json().gifts as { title: string; memberWish?: boolean; giverName?: string }[];
    const wishes = gifts.filter((g) => g.memberWish);
    expect(wishes).toHaveLength(1);
    expect(wishes[0]).toMatchObject({ title: MEMBER_WISH_TITLE, giverName: "carol" });

    const no = await premium(a.cookie, "no");
    expect(no.statusCode).toBe(409);
    expect(no.json().error.code).toBe("PREMIUM_LOCKED");
    expect((await inject("GET", "/api/auth/me", a.cookie)).json().user.premiumChoice).toBe("yes");
  });

  it("Không đồng ý → không có thẻ; đổi ý sang Đồng ý được", async () => {
    await boot();
    const sa = await createUser(ctx, { role: "super_admin" });
    const a = await createUser(ctx);
    expect((await premium(a.cookie, "no")).json()).toEqual({ premiumChoice: "no" });
    let gifts = (await inject("GET", "/api/admin/gifts", sa.cookie)).json().gifts as { memberWish?: boolean }[];
    expect(gifts.some((g) => g.memberWish)).toBe(false);
    expect((await premium(a.cookie, "yes")).json()).toEqual({ premiumChoice: "yes" });
    gifts = (await inject("GET", "/api/admin/gifts", sa.cookie)).json().gifts;
    expect(gifts.filter((g) => g.memberWish)).toHaveLength(1);
  });

  it("người tặng không bốc trúng thẻ của mình; người khác thấy tên hiện tại của người tặng, không lộ id", async () => {
    await boot();
    const giver = await createUser(ctx, { username: "dave" });
    await premium(giver.cookie, "yes");
    // Kho chỉ có thẻ ước của dave → dave bốc ra "Chúc may mắn"/dự phòng, không phải thẻ của mình
    const own = (await openToday(ctx, giver.cookie, 12)).json();
    expect(own.open.gift.title).not.toBe(MEMBER_WISH_TITLE);

    await rename(giver.cookie, "Dave Bí Ẩn");
    const b = await createUser(ctx);
    const r = await openToday(ctx, b.cookie, 12);
    expect(r.statusCode).toBe(200);
    const open = r.json().open;
    expect(open.gift).toMatchObject({ type: "wish", title: MEMBER_WISH_TITLE, giver: { name: "Dave Bí Ẩn" }, content: memberWishText("Dave Bí Ẩn") });
    expect(JSON.stringify(r.json())).not.toContain(giver.id);
    expect(open.gift.giverUserId).toBeUndefined();

    // Giỏ quà theo tên mới nhất
    await rename(giver.cookie, "Dave 2");
    const basket = (await inject("GET", "/api/me/gifts", b.cookie)).json();
    expect(basket.items[0].giver).toEqual({ name: "Dave 2" });
    expect(JSON.stringify(basket)).not.toContain(giver.id);
  });

  it("admin không sửa được tiêu đề / nội dung thẻ ước của thành viên", async () => {
    await boot();
    const sa = await createUser(ctx, { role: "super_admin" });
    const a = await createUser(ctx);
    await premium(a.cookie, "yes");
    const g = ((await inject("GET", "/api/admin/gifts", sa.cookie)).json().gifts as { id: string; memberWish?: boolean }[]).find((x) => x.memberWish)!;
    const detail = (await inject("GET", `/api/admin/gifts/${g.id}`, sa.cookie)).json();
    const res = await inject("PUT", `/api/admin/gifts/${g.id}`, sa.cookie, { ...detail, title: "Đổi tiêu đề", quantityMode: "limited", newCodes: "" });
    expect(res.statusCode).toBe(400);
    expect(res.json().error.code).toBe("MEMBER_WISH_READONLY");
  });
});

describe("CHG-029 – ngày 14/12 lượt thưởng chia sẻ x2", () => {
  const WISH = "Chúc cả nhà một mùa Giáng sinh an lành!";
  it("14/12: +2 lượt; 15/12: +1 lượt", async () => {
    await boot({}, "2026-12-14 09:00");
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, { type: "joke", title: "J", content: "j" });
    const a = await createUser(ctx);
    expect(await calendar(a.cookie)).toMatchObject({ bonusAmountToday: 2 });
    expect((await inject("GET", "/api/plaza/state", a.cookie)).json()).toMatchObject({ bonusAmount: 2 });
    const r = await inject("POST", "/api/plaza/posts", a.cookie, { content: WISH });
    expect(r.json()).toMatchObject({ bonusGranted: true, bonusDraws: 2 });
    expect(await calendar(a.cookie)).toMatchObject({ drawLimitToday: 3, bonusDrawsToday: 2 });

    setVnTime("2026-12-15 09:00");
    expect(await calendar(a.cookie)).toMatchObject({ bonusAmountToday: 1 });
    expect((await inject("POST", "/api/plaza/posts", a.cookie, { content: WISH })).json()).toMatchObject({ bonusDraws: 1 });
  });
});

describe("CHG-030 – chuỗi chăm chỉ (hàm thuần)", () => {
  const at = (d: string, hhmm = "09:00") => new Date(`${d}T${hhmm}:00+07:00`);
  it("ngày bắt buộc 2026: 14–18, 21–24", () => {
    expect(streakDays(2026)).toEqual([14, 15, 16, 17, 18, 21, 22, 23, 24]);
  });
  it("trạng thái chuỗi: upcoming → active → broken / complete", () => {
    expect(streakOf([], 2026, "2026-12-12").status).toBe("upcoming");
    expect(streakOf([], 2026, "2026-12-14")).toMatchObject({ status: "active", done: 0 });
    expect(streakOf([], 2026, "2026-12-15")).toMatchObject({ status: "broken", brokenOn: "2026-12-14" });
    const all = streakDays(2026).map((d) => ({ day: `2026-12-${d}`, openedAt: at(`2026-12-${d}`) }));
    expect(streakOf(all, 2026, "2026-12-24")).toMatchObject({ status: "complete", done: 9 });
    expect(tickerReminder(streakOf(all, 2026, "2026-12-24"), "2026-12-24", 2026)).toBe("complete");
    expect(tickerReminder(streakOf([], 2026, "2026-12-15"), "2026-12-15", 2026)).toBeNull();
    expect(tickerReminder(streakOf([], 2026, "2026-12-10"), "2026-12-10", 2026)).toBe("streak");
    expect(tickerReminder(streakOf(all, 2026, "2026-12-25"), "2026-12-25", 2026)).toBeNull();
  });
  it("lượt mở bù không tính là lượt thường; ngày cuối tuần đã bốc thì không cần mở bù", () => {
    expect(isMakeupOpen("2026-12-05", at("2026-12-05", "23:59"))).toBe(false);
    expect(isMakeupOpen("2026-12-05", at("2026-12-25", "11:15"))).toBe(true);
    const opens = [
      { day: "2026-12-06", openedAt: at("2026-12-06") },
      { day: "2026-12-13", openedAt: at("2026-12-25", "11:20") },
    ];
    expect(makeupDays(opens, 2026, 3)).toEqual([
      { date: "2026-12-05", opened: false },
      { date: "2026-12-12", opened: false },
      { date: "2026-12-13", opened: true },
      { date: "2026-12-19", opened: false },
      { date: "2026-12-20", opened: false },
    ]);
  });
});

describe("CHG-030 – mở bù quà cuối tuần ngày 25/12 (API)", () => {
  async function keepStreak(cookie: string) {
    for (const d of streakDays(2026)) {
      setVnTime(`2026-12-${d} 09:00`);
      const r = await openToday(ctx, cookie, d);
      expect(r.statusCode).toBe(200);
    }
  }

  it("đủ chuỗi: trước 11:11 chờ; từ 11:11 mở bù mỗi ngày cuối tuần 1 lượt, gọi lại không tốn thêm", async () => {
    await boot({}, "2026-12-14 09:00", 12);
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, { type: "joke", title: "J", content: "j" });
    const a = await createUser(ctx);
    await keepStreak(a.cookie);

    setVnTime("2026-12-25 10:00");
    let cal = await calendar(a.cookie);
    expect(cal.streak).toMatchObject({ status: "complete", done: 9 });
    expect(cal.makeup.status).toBe("wait");
    expect(cal.makeup.days.map((d: { date: string }) => d.date)).toEqual(["2026-12-12", "2026-12-13", "2026-12-19", "2026-12-20"]);
    expect(cal.tiles[11].makeup).toBe("wait");
    const early = await inject("POST", "/api/calendar/makeup", a.cookie, { day: 12 });
    expect(early.statusCode).toBe(400);
    expect(early.json().error.code).toBe("MAKEUP_NOT_YET");

    setVnTime("2026-12-25 11:11");
    cal = await calendar(a.cookie);
    expect(cal.makeup.status).toBe("open");
    expect(cal.tiles[11].makeup).toBe("ready");
    const r = await inject("POST", "/api/calendar/makeup", a.cookie, { day: 12 });
    expect(r.statusCode).toBe(200);
    expect(r.json()).toMatchObject({ open: { day: 12, isMakeup: true }, makeupLeft: 3 });
    const again = await inject("POST", "/api/calendar/makeup", a.cookie, { day: 12 });
    expect(again.json()).toMatchObject({ alreadyOpened: true, makeupLeft: 3 });
    expect((await calendar(a.cookie)).tiles[11].makeup).toBe("done");

    // Ngày thường / ngày không lỡ → không mở bù
    expect((await inject("POST", "/api/calendar/makeup", a.cookie, { day: 15 })).statusCode).toBeGreaterThanOrEqual(400);

    // Giỏ quà: quà mở bù gắn ngày cuối tuần gốc
    const basket = (await inject("GET", "/api/me/gifts", a.cookie)).json();
    expect(basket.items.find((i: { date: string }) => i.date === "2026-12-12")).toMatchObject({ isMakeup: true });

    setVnTime("2026-12-26 00:00");
    expect((await inject("POST", "/api/calendar/makeup", a.cookie, { day: 13 })).statusCode).toBeGreaterThanOrEqual(400);
  });

  it("đứt chuỗi: không có ô mở bù, gọi API bị từ chối", async () => {
    await boot({}, "2026-12-14 09:00", 12);
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, { type: "joke", title: "J", content: "j" });
    const a = await createUser(ctx);
    await openToday(ctx, a.cookie, 14);
    setVnTime("2026-12-25 12:00");
    const cal = await calendar(a.cookie);
    expect(cal.streak.status).toBe("broken");
    expect(cal.makeup.status).toBe("none");
    expect(cal.tiles[11].makeup).toBeUndefined();
    const r = await inject("POST", "/api/calendar/makeup", a.cookie, { day: 12 });
    expect(r.statusCode).toBe(400);
    expect(r.json().error.code).toBe("MAKEUP_NOT_ELIGIBLE");
  });

  it("WEEKEND_MAKEUP_ENABLED=false tắt hẳn", async () => {
    await boot({ WEEKEND_MAKEUP_ENABLED: "false" }, "2026-12-25 12:00", 12);
    const a = await createUser(ctx);
    expect((await calendar(a.cookie)).makeup).toBeUndefined();
    expect((await inject("POST", "/api/calendar/makeup", a.cookie, { day: 12 })).json().error.code).toBe("MAKEUP_DISABLED");
  });
});
