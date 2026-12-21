// CHG-037 – Đổi quà Giáng sinh: thuật toán, quyền, phát số, không lộ người tặng, quay 2 bước, làm lại, sao lưu
import { randomInt } from "node:crypto";
import fs from "node:fs";
import { gunzipSync } from "node:zlib";
import { eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { exchangeCode, pickGiftNumber, type ExchangeAdminDto, type MyExchangeDto } from "../shared/exchange";
import { buildApp } from "../server/app";
import { parseConfig } from "../server/config";
import { auditLogs, exchangeNumbers, users } from "../server/db/schema";
import { runBackup } from "../server/lib/backup";
import { setNow } from "../server/lib/clock";
import { createTestApp, createUser, login, setVnTime, type TestCtx } from "./helpers";

const SECRET = "x".repeat(32);

let ctx: TestCtx;
beforeEach(async () => {
  ctx = await createTestApp({ EXCHANGE_SECRET: SECRET });
  setVnTime("2026-12-22 09:00");
});
afterEach(async () => {
  setNow(new Date());
  await ctx.close();
});

type User = Awaited<ReturnType<typeof createUser>>;

const call = (method: "GET" | "POST", url: string, cookie?: string) => ctx.app.inject({ method, url, headers: cookie ? { cookie } : {} });
const admin = async (cookie: string) => (await call("GET", "/api/admin/exchange", cookie)).json() as ExchangeAdminDto;
const mine = async (cookie: string) => (await call("GET", "/api/me/exchange", cookie)).json() as MyExchangeDto;
const issue = (cookie: string) => call("POST", "/api/admin/exchange/issue", cookie);
const drawName = (cookie: string) => call("POST", "/api/admin/exchange/draw-recipient", cookie);
const drawGift = (cookie: string) => call("POST", "/api/admin/exchange/draw-gift", cookie);

/** 1 Super Admin + 1 Admin + n người thường */
async function party(n: number) {
  const sa = await createUser(ctx, { role: "super_admin", username: "Santa" });
  const ad = await createUser(ctx, { role: "admin", username: "Cô Hà" });
  const people: User[] = [];
  for (let i = 1; i <= n; i++) people.push(await createUser(ctx, { username: `Bạn số ${i}` }));
  return { sa, ad, people, everyone: [sa, ad, ...people] };
}

describe("1. thuật toán chọn số", () => {
  /** Quay hết một vòng; trả về cặp [người, số] */
  const run = (n: number) => {
    const own = Array.from({ length: n }, (_, i) => i + 1);
    for (let i = n - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [own[i], own[j]] = [own[j], own[i]];
    }
    let people = Array.from({ length: n }, (_, i) => i);
    let numbers = Array.from({ length: n }, (_, i) => i + 1);
    const pairs: [number, number][] = [];
    while (people.length) {
      const r = people[randomInt(people.length)];
      const g = pickGiftNumber(r, people, numbers, (p) => own[p], randomInt);
      pairs.push([r, g]);
      people = people.filter((x) => x !== r);
      numbers = numbers.filter((x) => x !== g);
    }
    return { own, pairs };
  };

  it("N = 2 → 40, nhiều lần ngẫu nhiên: không ai nhận số của mình, không kẹt, mỗi số đúng 1 lần", () => {
    for (let n = 2; n <= 40; n++) {
      for (let t = 0; t < 300; t++) {
        const { own, pairs } = run(n);
        expect(pairs.some(([p, g]) => own[p] === g)).toBe(false);
        expect(new Set(pairs.map(([, g]) => g)).size).toBe(n);
        expect(new Set(pairs.map(([p]) => p)).size).toBe(n);
      }
    }
  });

  it("N = 2 → 6: duyệt MỌI thứ tự người nhận và mọi số có thể được chọn", () => {
    for (let n = 2; n <= 6; n++) {
      const own = (p: number) => p + 1; // đối xứng: đánh số lại người không đổi bản chất
      const walk = (people: number[], numbers: number[]) => {
        for (const r of people) {
          const rest = people.filter((x) => x !== r);
          const seen = new Set<number>();
          for (let k = 0; k < numbers.length; k++) {
            const g = pickGiftNumber(r, people, numbers, own, (max) => k % max);
            if (seen.has(g)) continue;
            seen.add(g);
            expect(g).not.toBe(own(r));
            if (rest.length) walk(rest, numbers.filter((x) => x !== g));
          }
        }
      };
      walk(
        Array.from({ length: n }, (_, i) => i),
        Array.from({ length: n }, (_, i) => i + 1),
      );
    }
  });

  it("còn 2 người mà số của người kia còn trong vòng → giao đúng số đó", () => {
    const own: Record<string, number> = { a: 1, b: 2 };
    for (let t = 0; t < 50; t++) expect(pickGiftNumber("a", ["a", "b"], [2, 3], (p) => own[p], randomInt)).toBe(2);
  });

  it("mã đối chiếu dạng XXXX·XXXX in hoa", () => {
    expect(exchangeCode("1ebf4724aaaaaaaa")).toBe("1EBF·4724");
  });
});

describe("2. quyền", () => {
  const ADMIN_POSTS = ["issue", "draw-recipient", "draw-gift", "reset"].map((x) => `/api/admin/exchange/${x}`);

  it("chưa đăng nhập → 401; người thường gọi API admin → 403", async () => {
    const p = await createUser(ctx);
    expect((await call("GET", "/api/me/exchange")).statusCode).toBe(401);
    expect((await call("POST", "/api/me/exchange/ack")).statusCode).toBe(401);
    expect((await call("GET", "/api/admin/exchange")).statusCode).toBe(401);
    expect((await call("GET", "/api/admin/exchange", p.cookie)).statusCode).toBe(403);
    for (const url of ADMIN_POSTS) {
      expect((await call("POST", url)).statusCode).toBe(401);
      expect((await call("POST", url, p.cookie)).statusCode).toBe(403);
    }
  });

  it("làm lại từ đầu: Admin → 403, Super Admin → 200", async () => {
    const { sa, ad } = await party(1);
    expect((await call("POST", "/api/admin/exchange/reset", ad.cookie)).statusCode).toBe(403);
    expect((await call("POST", "/api/admin/exchange/reset", sa.cookie)).statusCode).toBe(200);
  });

  it("mọi phản hồi có Cache-Control: no-store", async () => {
    const { ad } = await party(1);
    for (const r of [await call("GET", "/api/admin/exchange", ad.cookie), await call("GET", "/api/me/exchange", ad.cookie), await call("GET", "/api/me/exchange")]) {
      expect(r.headers["cache-control"]).toBe("no-store");
    }
  });
});

describe("3. chưa cấu hình EXCHANGE_SECRET", () => {
  it.each([["bỏ trống", ""], ["ngắn hơn 32 ký tự", "x".repeat(31)]])("%s → configured: false, phát số / quay 409", async (_label, secret) => {
    await ctx.close();
    ctx = await createTestApp({ EXCHANGE_SECRET: secret });
    const { ad } = await party(2);
    expect((await admin(ad.cookie)).configured).toBe(false);
    for (const r of [await issue(ad.cookie), await drawName(ad.cookie), await drawGift(ad.cookie)]) {
      expect(r.statusCode).toBe(409);
      expect(r.json().error.code).toBe("EXCHANGE_NOT_CONFIGURED");
    }
    expect(await ctx.database.db.select().from(exchangeNumbers)).toHaveLength(0);
    expect(await mine(ad.cookie)).toEqual({ issued: false, visible: false, number: null, code: null, acknowledged: false });
  });

  it("đổi khóa sau khi phát số → không phát thêm, không quay, báo không khớp", async () => {
    const { ad } = await party(2);
    await issue(ad.cookie);
    const other = await buildApp({
      database: ctx.database,
      config: parseConfig({ NODE_ENV: "test", DATA_DIR: ctx.config.dataDir, EXCHANGE_SECRET: "y".repeat(32) }),
      serveWeb: false,
    });
    const get = await other.inject({ method: "GET", url: "/api/admin/exchange", headers: { cookie: ad.cookie } });
    expect(get.json()).toMatchObject({ configured: false, secretMismatch: true, issuedCount: 4, newAccounts: 0 });
    for (const url of ["issue", "draw-recipient", "draw-gift"]) {
      const r = await other.inject({ method: "POST", url: `/api/admin/exchange/${url}`, headers: { cookie: ad.cookie } });
      expect(r.statusCode).toBe(409);
      expect(r.json().error.code).toBe("EXCHANGE_SECRET_MISMATCH");
    }
    await other.close();
    expect(await ctx.database.db.select().from(exchangeNumbers)).toHaveLength(4);
  });
});

describe("4. phát số", () => {
  it("đúng số tài khoản đang hoạt động (đã tắt thì không), số 1..N không trùng", async () => {
    const { ad, people, everyone } = await party(4);
    await ctx.database.db.update(users).set({ deactivatedAt: new Date() }).where(eq(users.id, people[0].id));
    expect((await admin(ad.cookie)).activeCount).toBe(5);
    const r = await issue(ad.cookie);
    expect(r.statusCode).toBe(200);
    const dto = r.json() as ExchangeAdminDto;
    expect(dto).toMatchObject({ issuedCount: 5, newAccounts: 0, ackCount: 0 });
    expect(dto.table.map((t) => t.number)).toEqual([1, 2, 3, 4, 5]);
    expect(dto.remainingNumbers).toEqual([1, 2, 3, 4, 5]);
    const numbers = [];
    for (const u of everyone.filter((u) => u.id !== people[0].id)) numbers.push((await mine(u.cookie)).number);
    expect([...numbers].sort()).toEqual([1, 2, 3, 4, 5]);
  });

  it("phát lại khi không có ai mới → 409; tài khoản mới → phát thêm N+1; sau lượt quay đầu → 409", async () => {
    const { ad, everyone } = await party(2);
    await issue(ad.cookie);
    const before = await Promise.all(everyone.map(async (u) => (await mine(u.cookie)).number));
    expect((await issue(ad.cookie)).statusCode).toBe(409);

    const late = await createUser(ctx, { username: "Người đến sau" });
    expect((await mine(late.cookie)).number).toBeNull();
    expect((await admin(ad.cookie)).newAccounts).toBe(1);
    expect((await issue(ad.cookie)).statusCode).toBe(200);
    expect((await mine(late.cookie)).number).toBe(5);
    // Người cũ giữ nguyên số
    expect(await Promise.all(everyone.map(async (u) => (await mine(u.cookie)).number))).toEqual(before);

    await drawName(ad.cookie);
    await createUser(ctx, { username: "Trễ quá" });
    const r = await issue(ad.cookie);
    expect(r.statusCode).toBe(409);
    expect(r.json().error.message).toContain("Đã bắt đầu quay");
  });

  it("bấm Phát số 2 lần cùng lúc: một lần được, một lần 409, không trùng số", async () => {
    const { ad } = await party(3);
    const rs = await Promise.all([issue(ad.cookie), issue(ad.cookie)]);
    expect(rs.map((r) => r.statusCode).sort()).toEqual([200, 409]);
    expect((await admin(ad.cookie)).table.map((t) => t.number)).toEqual([1, 2, 3, 4, 5]);
  });

  it("đổi tên (CHG-029) không mất số", async () => {
    const { ad, people } = await party(2);
    await issue(ad.cookie);
    const before = await mine(people[0].cookie);
    await ctx.database.db.update(users).set({ username: "Tên Mới", usernameLower: "tên mới" }).where(eq(users.id, people[0].id));
    expect(await mine(people[0].cookie)).toEqual(before);
  });
});

/** Mọi object lồng trong JSON */
function objects(v: unknown): Record<string, unknown>[] {
  if (Array.isArray(v)) return v.flatMap(objects);
  if (v && typeof v === "object") return [v as Record<string, unknown>, ...Object.values(v).flatMap(objects)];
  return [];
}

describe("5. số của mình, không lộ người tặng", () => {
  it("mỗi người thấy đúng số + mã của mình; mã khớp đúng 1 dòng bảng admin", async () => {
    const { ad, everyone } = await party(3);
    await issue(ad.cookie);
    const { table } = await admin(ad.cookie);
    for (const u of everyone) {
      const m = await mine(u.cookie);
      expect(Object.keys(m).sort()).toEqual(["acknowledged", "code", "issued", "number", "visible"]);
      expect(m).toMatchObject({ issued: true, visible: true, acknowledged: false });
      expect(m.code).toMatch(/^[0-9A-F]{4}·[0-9A-F]{4}$/);
      expect(table.filter((t) => t.code === m.code)).toEqual([{ number: m.number, code: m.code }]);
    }
  });

  it("JSON admin không chứa id tài khoản và không có cặp tên ↔ số đã phát", async () => {
    const { ad, everyone } = await party(3);
    const issued = await issue(ad.cookie);
    const raws = [issued.body, (await call("GET", "/api/admin/exchange", ad.cookie)).body];
    const names = new Set(everyone.map((u) => u.username));
    const hashes = (await ctx.database.db.select().from(exchangeNumbers)).map((r) => r.holderHash);
    for (const raw of raws) {
      for (const u of everyone) expect(raw).not.toContain(u.id);
      for (const h of hashes) expect(raw).not.toContain(h);
      const dto = JSON.parse(raw) as ExchangeAdminDto;
      // Không object nào vừa có tên người vừa có số
      for (const o of objects(dto)) {
        const hasName = Object.values(o).some((x) => typeof x === "string" && names.has(x));
        expect(hasName && "number" in o).toBe(false);
      }
      for (const row of dto.table) expect(Object.keys(row).sort()).toEqual(["code", "number"]);
      // Danh sách tên xếp theo tên, không theo số
      const collator = new Intl.Collator("vi");
      expect(dto.notAckNames).toEqual([...dto.notAckNames].sort(collator.compare));
      expect(dto.remainingNames).toEqual([...dto.remainingNames].sort(collator.compare));
    }
  });

  it("'Đã ghi số' làm giảm danh sách chưa xem và đồng bộ mọi thiết bị", async () => {
    const { ad, people } = await party(2);
    await issue(ad.cookie);
    expect((await admin(ad.cookie)).notAckNames).toHaveLength(4);
    const r = await call("POST", "/api/me/exchange/ack", people[0].cookie);
    expect(r.json()).toMatchObject({ acknowledged: true });
    await call("POST", "/api/me/exchange/ack", people[0].cookie); // bấm lại không đổi gì
    const dto = await admin(ad.cookie);
    expect(dto.ackCount).toBe(1);
    expect(dto.notAckNames).not.toContain(people[0].username);
    expect(dto.notAckNames).toHaveLength(3);
    const phone = await login(ctx, people[0].username, "secret123");
    expect((await mine(phone)).acknowledged).toBe(true);
    expect((await mine(people[1].cookie)).acknowledged).toBe(false);
  });

  it("số hiện tới hết 25/12, từ 26/12 visible = false", async () => {
    const { ad } = await party(1);
    await issue(ad.cookie);
    setVnTime("2026-12-25 23:59");
    expect((await mine(ad.cookie)).visible).toBe(true);
    setVnTime("2026-12-26 00:00");
    expect((await mine(ad.cookie)).visible).toBe(false);
  });
});

describe("6. quay 2 bước", () => {
  it("quay người nhận 2 lần liên tiếp (và cùng lúc) trả cùng một người; quay số khi chưa có lượt chờ → 409", async () => {
    const { ad } = await party(3);
    await issue(ad.cookie);
    expect((await drawGift(ad.cookie)).statusCode).toBe(409);
    const [a, b] = await Promise.all([drawName(ad.cookie), drawName(ad.cookie)]);
    expect(a.statusCode).toBe(200);
    expect(b.statusCode).toBe(200);
    expect(a.json().pending).toEqual(b.json().pending);
    const again = (await drawName(ad.cookie)).json() as ExchangeAdminDto;
    expect(again.pending).toEqual(a.json().pending);
    // Tải lại trang vẫn giữ người đang chờ, người đó vẫn nằm trên vòng tên
    const dto = await admin(ad.cookie);
    expect(dto.pending).toEqual(a.json().pending);
    expect(dto.remainingNames).toContain(dto.pending!.recipientName);
    expect((await drawGift(ad.cookie)).statusCode).toBe(200);
    expect((await drawGift(ad.cookie)).statusCode).toBe(409);
  });

  it("chỉ 1 người có số → 409", async () => {
    const sa = await createUser(ctx, { role: "super_admin" });
    await issue(sa.cookie);
    expect((await drawName(sa.cookie)).statusCode).toBe(409);
  });

  it("quay hết nhiều ván: không ai nhận số của mình; vòng số hiện đủ số chưa ra, kể cả số của người đang chờ", async () => {
    const { sa, ad, everyone } = await party(3);
    await issue(ad.cookie);
    const own = new Map<string, number>();
    for (const u of everyone) own.set(u.username, (await mine(u.cookie)).number!);
    const n = everyone.length;
    let shownOwn = 0;
    for (let game = 0; game < 15; game++) {
      for (let i = 1; i <= n; i++) {
        const before = (await drawName(ad.cookie)).json() as ExchangeAdminDto;
        const who = before.pending!;
        expect(who.seq).toBe(i);
        // Vòng số = đúng các số chưa ra, không bỏ số nào – kể cả số của người đang nhận (bỏ đi là lộ số đó của ai)
        const drawn = new Set(before.draws.map((d) => d.number));
        expect(before.remainingNumbers).toEqual([1, 2, 3, 4, 5].filter((x) => !drawn.has(x)));
        if (before.remainingNumbers.includes(own.get(who.recipientName)!)) shownOwn++;
        const after = (await drawGift(ad.cookie)).json() as ExchangeAdminDto;
        const got = after.draws.at(-1)!;
        expect(got).toMatchObject({ seq: i, recipientName: who.recipientName });
        expect(got.number).not.toBe(own.get(got.recipientName));
        expect(after.pending).toBeNull();
      }
      const end = await admin(ad.cookie);
      expect(end.remainingNames).toEqual([]);
      expect(end.remainingNumbers).toEqual([]);
      expect(new Set(end.draws.map((d) => d.number)).size).toBe(n);
      expect(new Set(end.draws.map((d) => d.recipientName)).size).toBe(n);
      expect((await drawName(ad.cookie)).statusCode).toBe(409);
      expect((await call("POST", "/api/admin/exchange/reset", sa.cookie)).statusCode).toBe(200);
    }
    expect(shownOwn).toBeGreaterThan(0);
  });

  it("tài khoản bị tắt sau khi phát số vẫn ở trong vòng quay", async () => {
    const { ad, people } = await party(2);
    await issue(ad.cookie);
    await ctx.database.db.update(users).set({ deactivatedAt: new Date() }).where(eq(users.id, people[0].id));
    const dto = await admin(ad.cookie);
    expect(dto.remainingNames).toContain(people[0].username);
    expect(dto.remainingNumbers).toHaveLength(4);
  });

  it("nhật ký quản trị: phát số, quay, làm lại – không ghi cặp tài khoản ↔ số đã phát", async () => {
    const { sa, ad, everyone } = await party(2);
    await issue(ad.cookie);
    await drawName(ad.cookie);
    await drawGift(ad.cookie);
    await call("POST", "/api/admin/exchange/reset", sa.cookie);
    const logs = (await ctx.database.db.select().from(auditLogs)).filter((l) => l.action.startsWith("exchange."));
    expect(logs.map((l) => l.action).sort()).toEqual(["exchange.draw_gift", "exchange.draw_recipient", "exchange.issue", "exchange.reset"]);
    const issued = logs.find((l) => l.action === "exchange.issue")!;
    expect(issued.detail).toEqual({ count: 4, from: 1, to: 4 });
    for (const u of everyone) expect(JSON.stringify(issued.detail)).not.toContain(u.username);
  });
});

describe("7. làm lại và sao lưu", () => {
  it("làm lại từ đầu xóa kết quả quay, giữ nguyên số đã phát và trạng thái đã xem", async () => {
    const { sa, ad, people } = await party(2);
    await issue(ad.cookie);
    await call("POST", "/api/me/exchange/ack", people[0].cookie);
    const before = await mine(people[0].cookie);
    await drawName(ad.cookie);
    await drawGift(ad.cookie);
    await drawName(ad.cookie);
    const dto = (await call("POST", "/api/admin/exchange/reset", sa.cookie)).json() as ExchangeAdminDto;
    expect(dto).toMatchObject({ issuedCount: 4, draws: [], pending: null });
    expect(dto.remainingNumbers).toEqual([1, 2, 3, 4]);
    expect(dto.remainingNames).toHaveLength(4);
    expect(await mine(people[0].cookie)).toEqual(before);
  });

  it("file sao lưu có 2 bảng; exchange_numbers không có user id", async () => {
    const { ad, everyone } = await party(2);
    await issue(ad.cookie);
    await drawName(ad.cookie);
    await drawGift(ad.cookie);
    const file = await runBackup(ctx.database.db, ctx.config.dataDir, 5);
    const dump = JSON.parse(gunzipSync(fs.readFileSync(file)).toString("utf8"));
    expect(dump.tables.exchange_numbers).toHaveLength(4);
    expect(dump.tables.exchange_draws).toHaveLength(1);
    for (const row of dump.tables.exchange_numbers) expect(Object.keys(row).sort()).toEqual(["ackAt", "holderHash", "issuedAt", "number"]);
    expect(dump.tables.exchange_numbers.map((r: { number: number }) => r.number)).toEqual([1, 2, 3, 4]);
    const raw = JSON.stringify(dump.tables.exchange_numbers);
    for (const u of everyone) expect(raw).not.toContain(u.id);
  });
});
