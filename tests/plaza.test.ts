// CHG-021 – Quảng trường Giáng sinh + lượt thưởng chia sẻ: BR-033 → BR-040, AC-024 → AC-028, AC-030
import fs from "node:fs";
import { gunzipSync } from "node:zlib";
import { afterEach, describe, expect, it } from "vitest";
import { posts } from "../server/db/schema";
import { setNow } from "../server/lib/clock";
import { runBackup } from "../server/lib/backup";
import { checkPostContent } from "../shared/plaza";
import { createGift, createTestApp, createUser, openToday, setStart, setVnTime, type TestCtx } from "./helpers";

let ctx: TestCtx;
afterEach(async () => ctx?.close());

async function boot(env: Record<string, string> = {}, at = "2026-12-08 09:00") {
  ctx = await createTestApp(env);
  setVnTime(at);
  await setStart(ctx, 3);
  return ctx;
}

const WISH = "Chúc cả nhà một mùa Giáng sinh an lành!";
const sendPost = (cookie: string, content = WISH) =>
  ctx.app.inject({ method: "POST", url: "/api/plaza/posts", headers: { cookie }, payload: { content } });
const listPosts = (cookie: string, qs = "") => ctx.app.inject({ method: "GET", url: `/api/plaza/posts${qs}`, headers: { cookie } });
const calendar = async (cookie: string) => (await ctx.app.inject({ method: "GET", url: "/api/calendar", headers: { cookie } })).json();
const state = async (cookie: string) => (await ctx.app.inject({ method: "GET", url: "/api/plaza/state", headers: { cookie } })).json();

describe("AC-024 / AC-025 – lượt thưởng khi gửi bài", () => {
  it("bài đầu tiên trong ngày +1 lượt; bài thứ hai lên cây nhưng không cộng lượt", async () => {
    await boot();
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, { type: "joke", title: "J", content: "j" });
    const a = await createUser(ctx);
    expect(await state(a.cookie)).toMatchObject({ phase: "open", canPost: true, bonusEnabled: true, bonusClaimedToday: false, bonusAvailable: true });
    let cal = await calendar(a.cookie);
    expect(cal).toMatchObject({ drawLimitToday: 1, bonusDrawsToday: 0, bonusAvailable: true });

    const first = await sendPost(a.cookie);
    expect(first.statusCode).toBe(200);
    expect(first.json()).toMatchObject({ bonusGranted: true, bonusClaimedToday: true });
    expect(first.json().post).toMatchObject({ content: WISH });
    expect(await state(a.cookie)).toMatchObject({ bonusClaimedToday: true, bonusAvailable: false });
    cal = await calendar(a.cookie);
    expect(cal).toMatchObject({ drawLimitToday: 2, drawsLeftToday: 2, bonusDrawsToday: 1, bonusAvailable: false });

    const second = await sendPost(a.cookie, "Mong năm mới thật nhiều niềm vui.");
    expect(second.statusCode).toBe(200);
    expect(second.json()).toMatchObject({ bonusGranted: false, bonusClaimedToday: true });
    expect((await calendar(a.cookie)).drawLimitToday).toBe(2); // không cộng thêm
    expect((await listPosts(a.cookie)).json().total).toBe(2); // cả 2 bài đều lên cây
  });

  it("lượt thưởng mở ở Lịch: lượt cơ bản trước, lượt thưởng sau, ghi 'Lượt thưởng' (BR-037, AC-030)", async () => {
    await boot({ DAILY_DRAW_LIMIT: "2" });
    const sa = await createUser(ctx, { role: "super_admin" });
    await createGift(ctx, sa.cookie, { type: "joke", title: "J", content: "j" });
    const a = await createUser(ctx);
    await sendPost(a.cookie);
    expect(await calendar(a.cookie)).toMatchObject({ drawLimitToday: 3, drawsLeftToday: 3, bonusDrawsToday: 1 });
    const draws = [];
    for (let i = 0; i < 3; i++) draws.push((await openToday(ctx, a.cookie, 8)).json().open);
    expect(draws.map((d) => [d.drawNo, d.isBonus, d.drawsTotal])).toEqual([
      [1, false, 3],
      [2, false, 3],
      [3, true, 3],
    ]);
    const over = await openToday(ctx, a.cookie, 8);
    expect(over.json().error.code).toBe("DAILY_LIMIT_REACHED");
    const w = (await ctx.app.inject({ method: "GET", url: "/api/admin/winners", headers: { cookie: sa.cookie } })).json().winners;
    expect(w.filter((x: { isBonus: boolean }) => x.isBonus)).toHaveLength(1);
    expect(w.map((x: { drawNo: number }) => x.drawNo).sort()).toEqual([1, 2, 3]);
  });

  it("chỉ có lượt thưởng khi gửi bài rồi mới mở được; chưa gửi thì hết lượt cơ bản là hết", async () => {
    await boot();
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, { type: "joke", title: "J", content: "j" });
    const a = await createUser(ctx);
    expect((await openToday(ctx, a.cookie, 8)).statusCode).toBe(200);
    const before = await openToday(ctx, a.cookie, 8, 2);
    expect(before.json().error.code).toBe("DAILY_LIMIT_REACHED");
    await sendPost(a.cookie); // đã mở hết lượt cơ bản, gửi bài → mở thêm 1 lượt
    const bonus = (await openToday(ctx, a.cookie, 8, 2)).json();
    expect(bonus.open).toMatchObject({ drawNo: 2, isBonus: true });
    expect(bonus).toMatchObject({ drawLimitToday: 2, drawsLeftToday: 0 });
  });

  it("BR-037 / BR-015: lượt thưởng dùng chung kho; vẫn tối đa 1 thẻ 'làm theo ý mình'", async () => {
    await boot();
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, { type: "wish", title: "Thẻ ước", weight: 1000 });
    await createGift(ctx, admin.cookie, { type: "joke", title: "Chuyện", content: "x", weight: 1 });
    const a = await createUser(ctx);
    await sendPost(a.cookie);
    expect((await openToday(ctx, a.cookie, 8)).json().open.gift.type).toBe("wish");
    expect((await openToday(ctx, a.cookie, 8)).json().open.gift.type).toBe("joke");
  });

  it("kho hết trước lượt thưởng → lượt thưởng nhận quà dự phòng (BR-016)", async () => {
    await boot();
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, { type: "voucher", title: "V", delivery: "hand", quantityMode: "limited", quantityLimit: 1 });
    const a = await createUser(ctx);
    await sendPost(a.cookie);
    const d1 = (await openToday(ctx, a.cookie, 8)).json().open;
    const d2 = (await openToday(ctx, a.cookie, 8)).json().open;
    expect(d1.gift.title).toBe("V");
    expect(d2).toMatchObject({ drawNo: 2, isBonus: true });
    expect(d2.gift.fallback).toBe(true);
  });
});

describe("AC-026 – bài luôn ẩn danh (BR-034)", () => {
  it("API chỉ trả id, content, shape, color, createdAt – không lộ người viết, kể cả với Super Admin", async () => {
    await boot();
    const sa = await createUser(ctx, { role: "super_admin", username: "santa_test" });
    const a = await createUser(ctx, { username: "nguoi_viet_bai" });
    const posted = await sendPost(a.cookie);
    for (const who of [a, sa]) {
      const body = (await listPosts(who.cookie)).json();
      expect(body.posts).toHaveLength(1);
      expect(Object.keys(body.posts[0]).sort()).toEqual(["color", "content", "createdAt", "id", "shape"]);
      const raw = JSON.stringify(body);
      for (const secret of [a.id, a.username, `Người ${a.username}`, "author", "userId", "bonus"]) expect(raw).not.toContain(secret);
    }
    expect(Object.keys(posted.json().post).sort()).toEqual(["color", "content", "createdAt", "id", "shape"]);
    expect(JSON.stringify(posted.json())).not.toContain(a.id);
    expect(JSON.stringify(await state(a.cookie))).not.toContain(a.id);
  });

  it("trang quản trị không trả nội dung bài / người viết; không có route quản trị bài", async () => {
    await boot();
    const sa = await createUser(ctx, { role: "super_admin" });
    const a = await createUser(ctx);
    await sendPost(a.cookie, "Điều ước thầm kín của tôi");
    for (const url of ["/api/admin/winners", "/api/admin/answers", "/api/admin/users", "/api/admin/gifts", "/api/admin/settings"]) {
      const res = await ctx.app.inject({ method: "GET", url, headers: { cookie: sa.cookie } });
      expect(res.body).not.toContain("Điều ước thầm kín");
    }
    for (const url of ["/api/admin/posts", "/api/plaza/admin", "/api/plaza/authors"]) {
      expect((await ctx.app.inject({ method: "GET", url, headers: { cookie: sa.cookie } })).statusCode).toBe(404);
    }
  });

  it("file sao lưu có bài nhưng không có author_user_id / bonus_day / mã người viết", async () => {
    await boot();
    const a = await createUser(ctx, { username: "nguoi_viet_bai" });
    await sendPost(a.cookie);
    const file = await runBackup(ctx.database.db, ctx.config.dataDir, 5);
    const dump = JSON.parse(gunzipSync(fs.readFileSync(file)).toString("utf8"));
    expect(dump.tables.posts).toHaveLength(1);
    expect(Object.keys(dump.tables.posts[0]).sort()).toEqual(["content", "createdAt", "id", "ornamentColor", "ornamentShape"]);
    expect(JSON.stringify(dump.tables.posts)).not.toContain(a.id);
  });

  it("chưa đăng nhập không đọc / gửi được", async () => {
    await boot();
    expect((await ctx.app.inject({ method: "GET", url: "/api/plaza/posts" })).statusCode).toBe(401);
    expect((await ctx.app.inject({ method: "POST", url: "/api/plaza/posts", payload: { content: WISH } })).statusCode).toBe(401);
  });
});

describe("AC-027 – độ dài 5–300 ký tự (BR-033)", () => {
  it("3 ký tự hoặc 320 ký tự: báo lỗi thân thiện, không lưu, không cộng lượt", async () => {
    await boot();
    const a = await createUser(ctx);
    const short = await sendPost(a.cookie, "abc");
    expect(short.statusCode).toBe(400);
    expect(short.json().error).toMatchObject({ code: "VALIDATION", message: "Viết thêm một chút nhé — tối thiểu 5 ký tự." });
    expect(short.json().error.fields.content).toBe("Viết thêm một chút nhé — tối thiểu 5 ký tự.");
    const long = await sendPost(a.cookie, "x".repeat(320));
    expect(long.statusCode).toBe(400);
    expect(long.json().error.message).toBe("Dài quá rồi — tối đa 300 ký tự (đang có 320). Rút gọn một chút nhé.");
    expect((await sendPost(a.cookie, "")).json().error.message).toBe("Hãy viết vài chữ trước khi treo lên cây nhé.");
    expect((await sendPost(a.cookie, "      \n  ")).statusCode).toBe(400);
    expect((await listPosts(a.cookie)).json().total).toBe(0);
    expect(await state(a.cookie)).toMatchObject({ bonusClaimedToday: false, bonusAvailable: true });
    expect((await calendar(a.cookie)).drawLimitToday).toBe(1);
  });

  it("biên 5 và 300 hợp lệ, 301 không; không tính khoảng trắng đầu / cuối; emoji tính 1 ký tự", async () => {
    await boot();
    const a = await createUser(ctx);
    expect((await sendPost(a.cookie, "abcde")).statusCode).toBe(200);
    expect((await sendPost(a.cookie, "x".repeat(300))).statusCode).toBe(200);
    expect((await sendPost(a.cookie, "x".repeat(301))).statusCode).toBe(400);
    expect((await sendPost(a.cookie, "  abcd  ")).statusCode).toBe(400); // còn 4 ký tự sau khi trim
    const padded = await sendPost(a.cookie, "   abcde   \n");
    expect(padded.json().post.content).toBe("abcde"); // lưu đã trim
    expect((await sendPost(a.cookie, "🎄".repeat(300))).statusCode).toBe(200);
    expect((await sendPost(a.cookie, "🎄".repeat(301))).statusCode).toBe(400);
    expect((await sendPost(a.cookie, "Chúc mừng Giáng sinh\r\nvà năm mới")).json().post.content).toBe("Chúc mừng Giáng sinh\nvà năm mới");
    expect(checkPostContent("a\u0000bcde")).toEqual({ ok: true, value: "abcde" });
  });
});

describe("AC-028 / BR-040 – gửi cùng lúc, chỉ +1 lượt", () => {
  it("2 và 6 request đồng thời: mọi bài lên cây, đúng 1 bài cộng lượt", async () => {
    await boot();
    const a = await createUser(ctx);
    for (const n of [2, 6]) {
      const rs = await Promise.all(Array.from({ length: n }, (_, i) => sendPost(a.cookie, `Lời chúc số ${n}-${i} gửi từ nhiều tab`)));
      expect(rs.every((r) => r.statusCode === 200)).toBe(true);
      expect(rs.filter((r) => r.json().bonusGranted)).toHaveLength(n === 2 ? 1 : 0); // lượt 6-request: đã nhận ở lần đầu
      expect(rs.every((r) => r.json().bonusClaimedToday)).toBe(true);
    }
    const rows = await ctx.database.db.select().from(posts);
    expect(rows).toHaveLength(8);
    // Chỉ bài nhận lượt thưởng mới gắn tài khoản; 7 bài còn lại không gắn với ai (ẩn danh, BR-034)
    expect(rows.filter((r) => r.authorUserId === a.id && r.bonusDay != null)).toHaveLength(1);
    expect(rows.filter((r) => r.authorUserId == null && r.bonusDay == null)).toHaveLength(7);
    expect((await calendar(a.cookie)).drawLimitToday).toBe(2);
  });

  it("chỉ mục duy nhất chặn cấp trùng ở tầng dữ liệu", async () => {
    await boot();
    const a = await createUser(ctx);
    const row = { content: "abcde", ornamentShape: "bell" as const, authorUserId: a.id, bonusDay: "2026-12-08" };
    await ctx.database.db.insert(posts).values(row);
    await expect(ctx.database.db.insert(posts).values(row)).rejects.toThrow();
    await ctx.database.db.insert(posts).values({ ...row, bonusDay: null }); // bài không cộng lượt thì không giới hạn
    await ctx.database.db.insert(posts).values({ ...row, bonusDay: "2026-12-09" }); // ngày khác cộng lại được
  });

  it("mỗi người một lượt thưởng riêng", async () => {
    await boot();
    const a = await createUser(ctx);
    const b = await createUser(ctx);
    await sendPost(a.cookie);
    expect((await calendar(a.cookie)).drawLimitToday).toBe(2);
    expect((await calendar(b.cookie)).drawLimitToday).toBe(1);
    expect((await sendPost(b.cookie)).json().bonusGranted).toBe(true);
  });
});

describe("BR-039 – cửa sổ gửi bài 01 → 24/12 (giờ VN)", () => {
  it("trước 01/12: chưa mở; 01/12 00:00 và 24/12 23:59:59 gửi được; từ 25/12 00:00 chỉ xem", async () => {
    await boot({}, "2026-11-30 12:00");
    const a = await createUser(ctx);
    setNow("2026-11-30T23:59:59+07:00");
    const closed = await sendPost(a.cookie);
    expect(closed.statusCode).toBe(403);
    expect(closed.json().error.code).toBe("PLAZA_CLOSED");
    expect(await state(a.cookie)).toMatchObject({ phase: "before", canPost: false, bonusAvailable: false });

    setNow("2026-12-01T00:00:00+07:00");
    expect((await sendPost(a.cookie, "Ngày đầu tiên của Quảng trường")).statusCode).toBe(200);

    setNow("2026-12-24T23:59:58+07:00");
    expect((await sendPost(a.cookie, "Đêm Giáng sinh đang tới gần")).statusCode).toBe(200);
    expect(await state(a.cookie)).toMatchObject({ phase: "open", canPost: true });

    setNow("2026-12-25T00:00:01+07:00");
    const ro = await sendPost(a.cookie, "Muộn mất rồi, không gửi được nữa");
    expect(ro.statusCode).toBe(403);
    expect(ro.json().error).toMatchObject({ code: "PLAZA_READONLY", message: "Quảng trường mở để ngắm – cảm ơn mọi điều ước mùa này." });
    expect(await state(a.cookie)).toMatchObject({ phase: "readonly", canPost: false, bonusAvailable: false });
    const list = await listPosts(a.cookie); // vẫn xem được
    expect(list.statusCode).toBe(200);
    expect(list.json().total).toBe(2);
  });
});

describe("Lượt thưởng hết hạn 23:59:59 và 00:00 giờ VN (BR-036, BR-042)", () => {
  it("không cộng dồn: sang ngày mới lượt thưởng cũ biến mất và nhận lại được lượt mới", async () => {
    await boot({}, "2026-12-08 20:00");
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, { type: "joke", title: "J", content: "j" });
    const a = await createUser(ctx);
    setNow("2026-12-08T23:59:58+07:00");
    expect((await sendPost(a.cookie)).json().bonusGranted).toBe(true);
    expect((await calendar(a.cookie)).drawLimitToday).toBe(2);

    setNow("2026-12-09T00:00:30+07:00"); // qua nửa đêm, quá cửa sổ 10 s
    const cal = await calendar(a.cookie);
    expect(cal).toMatchObject({ today: "2026-12-09", drawLimitToday: 1, bonusDrawsToday: 0, bonusAvailable: true });
    expect(await state(a.cookie)).toMatchObject({ bonusClaimedToday: false, bonusAvailable: true });
    // lượt thưởng của 08/12 không dùng được nữa
    const late = await openToday(ctx, a.cookie, 8, 2);
    expect(late.json().error.code).toBe("MISSED");
    // ngày mới gửi bài lại được +1
    expect((await sendPost(a.cookie, "Chúc buổi sáng ngày mới")).json().bonusGranted).toBe(true);
    expect((await calendar(a.cookie)).drawLimitToday).toBe(2);
  });

  it("23:59:59 bấm mở lượt thưởng, request tới sau 00:00 (≤ 10 s): vẫn tính ngày cũ nhưng chỉ 1 lượt", async () => {
    await boot({ DAILY_DRAW_LIMIT: "2" }, "2026-12-08 20:00");
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, { type: "joke", title: "J", content: "j" });
    const a = await createUser(ctx);
    await sendPost(a.cookie); // 3 lượt hôm nay
    setNow("2026-12-08T23:59:57+07:00");
    await openToday(ctx, a.cookie, 8, 1);
    setNow("2026-12-09T00:00:03+07:00");
    const g = (await openToday(ctx, a.cookie, 8, 2)).json();
    expect(g.open).toMatchObject({ drawNo: 2, date: "2026-12-08" });
    const more = await openToday(ctx, a.cookie, 8, 3);
    expect(more.json().error.code).toBe("DAILY_LIMIT_REACHED"); // mở bù chỉ 1 lượt, không mở nốt lượt thưởng
  });
});

describe("Cấu hình SHARE_BONUS_DRAWS_PER_DAY = 0 (tắt thưởng)", () => {
  it("vẫn gửi và đọc được bài nhưng không cộng lượt, không mời chia sẻ", async () => {
    await boot({ SHARE_BONUS_DRAWS_PER_DAY: "0" });
    const a = await createUser(ctx);
    expect(await state(a.cookie)).toMatchObject({ bonusEnabled: false, bonusAvailable: false, canPost: true });
    expect((await calendar(a.cookie)).bonusAvailable).toBe(false);
    const r = await sendPost(a.cookie);
    expect(r.statusCode).toBe(200);
    expect(r.json()).toMatchObject({ bonusGranted: false, bonusClaimedToday: false });
    expect((await calendar(a.cookie)).drawLimitToday).toBe(1);
    expect((await listPosts(a.cookie)).json().total).toBe(1);
  });
});

describe("Danh sách bài – mới nhất trước, phân trang bằng con trỏ", () => {
  it("trả đủ bài theo thứ tự, không trùng, nextCursor null khi hết; con trỏ sai bị từ chối", async () => {
    await boot({ SHARE_BONUS_DRAWS_PER_DAY: "0" });
    const a = await createUser(ctx);
    for (let i = 1; i <= 7; i++) {
      setNow(`2026-12-08T10:0${i}:00+07:00`);
      await sendPost(a.cookie, `Lời chúc thứ ${i}`);
    }
    const seen: string[] = [];
    let cursor: string | null = null;
    let pages = 0;
    do {
      const res = await listPosts(a.cookie, `?limit=3${cursor ? `&cursor=${cursor}` : ""}`);
      const body = res.json();
      expect(body.total).toBe(7);
      seen.push(...body.posts.map((p: { content: string }) => p.content));
      cursor = body.nextCursor;
      pages++;
    } while (cursor);
    expect(pages).toBe(3);
    expect(seen).toEqual([7, 6, 5, 4, 3, 2, 1].map((i) => `Lời chúc thứ ${i}`));
    expect((await listPosts(a.cookie, "?cursor=khong-hop-le")).statusCode).toBe(400);
    expect((await listPosts(a.cookie, "?limit=0")).statusCode).toBe(400);
    expect((await listPosts(a.cookie, "?limit=201")).statusCode).toBe(400);
  });

  it("mỗi dạng vật trang trí và màu do hệ thống chọn (không nhận từ client)", async () => {
    await boot({ SHARE_BONUS_DRAWS_PER_DAY: "0" });
    const a = await createUser(ctx);
    const shapes = new Set<string>();
    for (let i = 0; i < 40; i++) {
      const r = await ctx.app.inject({
        method: "POST",
        url: "/api/plaza/posts",
        headers: { cookie: a.cookie },
        payload: { content: `Lời chúc ngẫu nhiên số ${i}`, shape: "bell", color: 3 },
      });
      const p = r.json().post;
      expect(["bauble", "star", "sock", "bell", "letter"]).toContain(p.shape);
      expect(p.color).toBeGreaterThanOrEqual(0);
      expect(p.color).toBeLessThanOrEqual(3);
      shapes.add(p.shape);
    }
    expect(shapes.size).toBeGreaterThan(1);
  });
});
