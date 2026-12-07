import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createGift, createTestApp, createUser, multipart, openToday, setStart, setVnTime, type TestCtx } from "./helpers";

let ctx: TestCtx;
beforeEach(async () => {
  ctx = await createTestApp();
  setVnTime("2026-12-08 09:00");
  await setStart(ctx, 1);
});
afterEach(async () => ctx.close());

const answer = (cookie: string, day: number, text: string) =>
  ctx.app.inject({ method: "PUT", url: `/api/calendar/days/${day}/answer`, headers: { cookie }, payload: { answer: text } });

describe("Quản trị", () => {
  it("Bài hát: tải file mp3 lên, phát được qua /uploads, tạo quà bằng URL nội bộ; file giả bị từ chối", async () => {
    const admin = await createUser(ctx, { role: "admin" });
    const upload = (data: Buffer, filename: string) => {
      const mp = multipart({}, { field: "audio", filename, type: "audio/mpeg", data });
      return ctx.app.inject({ method: "POST", url: "/api/admin/uploads/gift-audio", payload: mp.payload, headers: { ...mp.headers, cookie: admin.cookie } });
    };
    const mp3 = Buffer.concat([Buffer.from("ID3"), Buffer.alloc(2000, 1)]);
    const ok = await upload(mp3, "a.mp3");
    expect(ok.statusCode).toBe(200);
    const url = ok.json().url as string;
    expect(url).toMatch(/^\/uploads\/songs\/.+\.mp3$/);
    expect((await ctx.app.inject({ method: "GET", url })).statusCode).toBe(200);
    await createGift(ctx, admin.cookie, { type: "song", title: "Jingle", url });
    const bad = await upload(Buffer.from("khong phai nhac, chi la text"), "a.txt");
    expect(bad.statusCode).toBe(400);
    expect(bad.json().error.fields.audio).toContain("MP3");
  });

  it("AC-013: câu trả lời – SA thấy tên, Admin không thấy tên, người khác không xem được", async () => {
    const sa = await createUser(ctx, { role: "super_admin" });
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, { type: "truth", title: "Thật lòng", content: "Điều bạn tự hào nhất 2026?" });
    const a = await createUser(ctx, { username: "anh" });
    const b = await createUser(ctx);
    await openToday(ctx, a.cookie, 8);
    const saved = await answer(a.cookie, 8, "Ra mắt dự án");
    expect(saved.statusCode).toBe(200);
    expect(saved.json().open.answer).toBe("Ra mắt dự án");

    const forSa = (await ctx.app.inject({ method: "GET", url: "/api/admin/answers", headers: { cookie: sa.cookie } })).json();
    expect(forSa.groups[0].answers[0].user.displayName).toBe("Người anh");
    const forAdmin = (await ctx.app.inject({ method: "GET", url: "/api/admin/answers", headers: { cookie: admin.cookie } })).json();
    expect(forAdmin.groups[0].answers[0].user).toBeNull();
    expect(forAdmin.groups[0].answers[0].answer).toBe("Ra mắt dự án");
    expect((await ctx.app.inject({ method: "GET", url: "/api/admin/answers", headers: { cookie: b.cookie } })).statusCode).toBe(403);
    expect((await ctx.app.inject({ method: "GET", url: "/api/calendar/days/8", headers: { cookie: b.cookie } })).statusCode).toBe(404);
  });

  it("BR-023 / UC-007: sửa câu trả lời đến hết 25/12, sau đó khóa", async () => {
    const admin = await createUser(ctx, { role: "admin" });
    await createGift(ctx, admin.cookie, { type: "riddle", title: "Đố", content: "?" });
    const a = await createUser(ctx);
    await openToday(ctx, a.cookie, 8);
    await answer(a.cookie, 8, "Lần 1");
    setVnTime("2026-12-25 23:59");
    const edit = await answer(a.cookie, 8, "Lần 2");
    expect(edit.json().open.answerEdited).toBe(true);
    setVnTime("2026-12-26 00:01");
    const locked = await answer(a.cookie, 8, "Lần 3");
    expect(locked.json().error.code).toBe("ANSWER_LOCKED");
    const view = (await ctx.app.inject({ method: "GET", url: "/api/calendar/days/8", headers: { cookie: a.cookie } })).json();
    expect(view.open.answerLocked).toBe(true);
  });

  it("AC-014: Admin thường – quản lý quà được, không xem ai trúng gì, mã bị che", async () => {
    const sa = await createUser(ctx, { role: "super_admin" });
    const admin = await createUser(ctx, { role: "admin" });
    const id = await createGift(ctx, admin.cookie, { type: "voucher", title: "V", delivery: "code", newCodes: "ABCD-9QX1\nEFGH-29QX" });
    const forAdmin = (await ctx.app.inject({ method: "GET", url: `/api/admin/gifts/${id}`, headers: { cookie: admin.cookie } })).json();
    expect(forAdmin.codesMasked).toBe(true);
    expect(forAdmin.codes.map((c: { code: string }) => c.code)).toEqual(["****9QX1", "****29QX"]);
    const forSa = (await ctx.app.inject({ method: "GET", url: `/api/admin/gifts/${id}`, headers: { cookie: sa.cookie } })).json();
    expect(forSa.codes[0].code).toBe("ABCD-9QX1");
    for (const url of ["/api/admin/winners", "/api/admin/users", "/api/admin/settings"]) {
      expect((await ctx.app.inject({ method: "GET", url, headers: { cookie: admin.cookie } })).statusCode).toBe(403);
    }
    const participant = await createUser(ctx);
    expect((await ctx.app.inject({ method: "GET", url: "/api/admin/gifts", headers: { cookie: participant.cookie } })).statusCode).toBe(403);
  });

  it("FR-024 / DQ-01: SA xem ai trúng gì, lọc quà trao tận tay, đánh dấu đã trao", async () => {
    const sa = await createUser(ctx, { role: "super_admin" });
    await createGift(ctx, sa.cookie, { type: "phone_card", title: "Thẻ ĐT", delivery: "hand" });
    const a = await createUser(ctx);
    await openToday(ctx, a.cookie, 8);
    const list = (await ctx.app.inject({ method: "GET", url: "/api/admin/winners?handOnly=1&undelivered=1", headers: { cookie: sa.cookie } })).json();
    expect(list.winners).toHaveLength(1);
    const wid = list.winners[0].id;
    const mark = await ctx.app.inject({ method: "POST", url: `/api/admin/winners/${wid}/delivered`, headers: { cookie: sa.cookie }, payload: { delivered: true } });
    expect(mark.statusCode).toBe(200);
    const after = (await ctx.app.inject({ method: "GET", url: "/api/admin/winners?handOnly=1&undelivered=1", headers: { cookie: sa.cookie } })).json();
    expect(after.winners).toHaveLength(0);
  });

  it("UC-005 E1/E2/E3: kiểm tra dữ liệu quà", async () => {
    const admin = await createUser(ctx, { role: "admin" });
    const base = { content: "", url: null, imagePath: null, delivery: null, quantityMode: "unlimited", quantityLimit: null, weight: 1, status: "visible", newCodes: "" };
    const noUrl = await ctx.app.inject({ method: "POST", url: "/api/admin/gifts", headers: { cookie: admin.cookie }, payload: { ...base, type: "link", title: "L" } });
    expect(noUrl.json().error.fields.url).toBe("Quà “Đường link” cần có URL.");

    const id = await createGift(ctx, admin.cookie, { type: "joke", title: "J", content: "j", quantityMode: "limited", quantityLimit: 3 });
    const u1 = await createUser(ctx);
    const u2 = await createUser(ctx);
    await openToday(ctx, u1.cookie, 8);
    await openToday(ctx, u2.cookie, 8);
    const lower = await ctx.app.inject({
      method: "PUT",
      url: `/api/admin/gifts/${id}`,
      headers: { cookie: admin.cookie },
      payload: { ...base, type: "joke", title: "J", content: "j", quantityMode: "limited", quantityLimit: 1 },
    });
    expect(lower.json().error.fields.quantityLimit).toBe("Đã phát 2 – số lượng không được nhỏ hơn 2.");
    const changeType = await ctx.app.inject({
      method: "PUT",
      url: `/api/admin/gifts/${id}`,
      headers: { cookie: admin.cookie },
      payload: { ...base, type: "riddle", title: "J", content: "j" },
    });
    expect(changeType.statusCode).toBe(400);
  });

  it("DQ-02: chỉ xóa được quà chưa ai trúng; ẩn quà → rút khỏi random", async () => {
    const admin = await createUser(ctx, { role: "admin" });
    const won = await createGift(ctx, admin.cookie, { type: "joke", title: "Đã trúng", content: "x" });
    const a = await createUser(ctx);
    await openToday(ctx, a.cookie, 8);
    const del = await ctx.app.inject({ method: "DELETE", url: `/api/admin/gifts/${won}`, headers: { cookie: admin.cookie } });
    expect(del.json().error.code).toBe("HAS_WINNERS");
    const fresh = await createGift(ctx, admin.cookie, { type: "joke", title: "Mới", content: "y" });
    expect((await ctx.app.inject({ method: "DELETE", url: `/api/admin/gifts/${fresh}`, headers: { cookie: admin.cookie } })).statusCode).toBe(200);
    await ctx.app.inject({ method: "POST", url: `/api/admin/gifts/${won}/status`, headers: { cookie: admin.cookie }, payload: { status: "hidden" } });
    const b = await createUser(ctx);
    expect((await openToday(ctx, b.cookie, 8)).json().open.gift.fallback).toBe(true);
  });

  it("FR-008: SA cấp / thu quyền Admin", async () => {
    const sa = await createUser(ctx, { role: "super_admin" });
    const u = await createUser(ctx);
    const grant = await ctx.app.inject({ method: "POST", url: `/api/admin/users/${u.id}/role`, headers: { cookie: sa.cookie }, payload: { role: "admin" } });
    expect(grant.statusCode).toBe(200);
    expect((await ctx.app.inject({ method: "GET", url: "/api/admin/gifts", headers: { cookie: u.cookie } })).statusCode).toBe(200);
    await ctx.app.inject({ method: "POST", url: `/api/admin/users/${u.id}/role`, headers: { cookie: sa.cookie }, payload: { role: "participant" } });
    expect((await ctx.app.inject({ method: "GET", url: "/api/admin/gifts", headers: { cookie: u.cookie } })).statusCode).toBe(403);
    const self = await ctx.app.inject({ method: "POST", url: `/api/admin/users/${sa.id}/role`, headers: { cookie: sa.cookie }, payload: { role: "participant" } });
    expect(self.statusCode).toBe(400);
  });

  it("FR-028 / DQ-05: đặt ngày bắt đầu; lịch đã bắt đầu thì không đổi được", async () => {
    const fresh = await createTestApp();
    try {
      setVnTime("2026-12-02 10:00");
      const sa = await createUser(fresh, { role: "super_admin" });
      const put = (startDay: number) =>
        fresh.app.inject({ method: "PUT", url: "/api/admin/settings", headers: { cookie: sa.cookie }, payload: { startDay } });
      expect((await put(1)).statusCode).toBe(400); // ngày đã qua
      const ok = await put(4);
      expect(ok.json().startDay).toBe(4);
      expect(ok.json().locked).toBe(false);
      expect((await put(3)).json().startDay).toBe(3);
      setVnTime("2026-12-03 08:00");
      const locked = await put(5);
      expect(locked.json().error.code).toBe("LOCKED");
    } finally {
      await fresh.close();
    }
  });
});
