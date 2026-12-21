// CHG-035 – Quản lý chi phí (admin): quyền, kiểm tra dữ liệu, thêm / sửa / xóa, tổng tiền, nhật ký, sao lưu
import fs from "node:fs";
import { gunzipSync } from "node:zlib";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { ExpenseDto, ExpenseListDto } from "../shared/api-types";
import { formatVnd, parseMoneyInput } from "../shared/expense";
import { auditLogs } from "../server/db/schema";
import { runBackup } from "../server/lib/backup";
import { createTestApp, createUser, type TestCtx } from "./helpers";

let ctx: TestCtx;
beforeEach(async () => {
  ctx = await createTestApp();
});
afterEach(async () => ctx.close());

const call = (method: "GET" | "POST" | "PUT" | "DELETE", url: string, cookie?: string, payload?: unknown) =>
  ctx.app.inject({ method, url, headers: cookie ? { cookie } : {}, ...(payload !== undefined ? { payload: payload as object } : {}) });
const list = async (cookie: string) => (await call("GET", "/api/admin/expenses", cookie)).json() as ExpenseListDto;
const add = (cookie: string, body: unknown) => call("POST", "/api/admin/expenses", cookie, body);

describe("định dạng tiền", () => {
  it("formatVnd ngăn cách hàng nghìn bằng dấu chấm", () => {
    expect(formatVnd(0)).toBe("0 ₫");
    expect(formatVnd(999)).toBe("999 ₫");
    expect(formatVnd(150000)).toBe("150.000 ₫");
    expect(formatVnd(1234567)).toBe("1.234.567 ₫");
  });
  it("parseMoneyInput chỉ giữ chữ số; rỗng → null", () => {
    expect(parseMoneyInput("150.000")).toBe(150000);
    expect(parseMoneyInput(" 1,200,000 đ")).toBe(1200000);
    expect(parseMoneyInput("")).toBeNull();
    expect(parseMoneyInput("abc")).toBeNull();
  });
});

describe("quyền truy cập", () => {
  it("chưa đăng nhập → 401; người tham gia thường → 403 (xem, thêm, sửa, xóa)", async () => {
    const admin = await createUser(ctx, { role: "admin" });
    const made = (await add(admin.cookie, { productName: "Giấy gói", amount: 50000 })).json().expense as ExpenseDto;
    const p = await createUser(ctx);
    expect((await call("GET", "/api/admin/expenses")).statusCode).toBe(401);
    expect((await call("GET", "/api/admin/expenses", p.cookie)).statusCode).toBe(403);
    expect((await add(p.cookie, { productName: "x", amount: 1 })).statusCode).toBe(403);
    expect((await call("PUT", `/api/admin/expenses/${made.id}`, p.cookie, { productName: "y", amount: 2 })).statusCode).toBe(403);
    expect((await call("DELETE", `/api/admin/expenses/${made.id}`, p.cookie)).statusCode).toBe(403);
    expect((await list(admin.cookie)).expenses).toHaveLength(1);
  });

  it("Admin và Super Admin đều dùng được", async () => {
    const sa = await createUser(ctx, { role: "super_admin" });
    const admin = await createUser(ctx, { role: "admin" });
    expect((await add(sa.cookie, { productName: "Nơ", amount: 10000 })).statusCode).toBe(200);
    expect((await add(admin.cookie, { productName: "Ruy băng", amount: 20000 })).statusCode).toBe(200);
    expect((await list(sa.cookie)).total).toBe(30000);
  });
});

describe("thêm khoản chi", () => {
  it("chỉ cần tên sản phẩm + số tiền; số lượng bỏ trống → null; tên được cắt khoảng trắng", async () => {
    const admin = await createUser(ctx, { role: "admin", username: "Cô Hà" });
    const r = await add(admin.cookie, { productName: "  Hộp quà size M  ", amount: 85000 });
    expect(r.statusCode).toBe(200);
    expect(r.json().expense).toMatchObject({ productName: "Hộp quà size M", quantity: null, amount: 85000, createdByName: expect.any(String) });
    const withQty = await add(admin.cookie, { productName: "Bút", quantity: 12, amount: 96000 });
    expect(withQty.json().expense.quantity).toBe(12);
    const nullQty = await add(admin.cookie, { productName: "Kẹo", quantity: null, amount: 1000 });
    expect(nullQty.json().expense.quantity).toBeNull();
  });

  it("thiếu tên / thiếu số tiền / giá trị sai → 400 kèm lỗi theo trường", async () => {
    const admin = await createUser(ctx, { role: "admin" });
    const fieldsOf = async (body: unknown) => {
      const r = await add(admin.cookie, body);
      expect(r.statusCode).toBe(400);
      return r.json().error.fields as Record<string, string>;
    };
    expect(await fieldsOf({})).toMatchObject({ productName: expect.any(String), amount: expect.any(String) });
    expect((await fieldsOf({ productName: "   ", amount: 1000 })).productName).toBe("Hãy nhập tên sản phẩm.");
    expect((await fieldsOf({ productName: "A", amount: null })).amount).toBe("Hãy nhập số tiền.");
    expect((await fieldsOf({ productName: "A", amount: 0 })).amount).toBe("Số tiền phải lớn hơn 0.");
    expect((await fieldsOf({ productName: "A", amount: -5 })).amount).toBe("Số tiền phải lớn hơn 0.");
    expect((await fieldsOf({ productName: "A", amount: 10.5 })).amount).toBe("Số tiền phải là số nguyên (đồng).");
    expect((await fieldsOf({ productName: "A", amount: 2_000_000_000 })).amount).toContain("tối đa");
    expect((await fieldsOf({ productName: "A", amount: "100" })).amount).toBe("Hãy nhập số tiền.");
    expect((await fieldsOf({ productName: "A".repeat(121), amount: 1 })).productName).toContain("tối đa 120");
    expect((await fieldsOf({ productName: "A", amount: 1, quantity: 0 })).quantity).toBe("Số lượng phải từ 1 trở lên.");
    expect((await fieldsOf({ productName: "A", amount: 1, quantity: 2.5 })).quantity).toBe("Số lượng phải là số nguyên.");
    expect((await list(admin.cookie)).expenses).toHaveLength(0);
  });
});

describe("danh sách, sửa, xóa", () => {
  it("danh sách mới nhất trước, có tổng tiền", async () => {
    const admin = await createUser(ctx, { role: "admin" });
    await add(admin.cookie, { productName: "Một", amount: 1000 });
    await new Promise((r) => setTimeout(r, 5));
    await add(admin.cookie, { productName: "Hai", quantity: 3, amount: 2500 });
    const r = await list(admin.cookie);
    expect(r.expenses.map((e) => e.productName)).toEqual(["Hai", "Một"]);
    expect(r.total).toBe(3500);
  });

  it("sửa khoản chi: đổi nội dung, tổng cập nhật; xóa số lượng bằng null; id lạ → 404", async () => {
    const admin = await createUser(ctx, { role: "admin" });
    const made = (await add(admin.cookie, { productName: "Bóng đèn", quantity: 5, amount: 100000 })).json().expense as ExpenseDto;
    const r = await call("PUT", `/api/admin/expenses/${made.id}`, admin.cookie, { productName: "Bóng đèn LED", quantity: null, amount: 120000 });
    expect(r.statusCode).toBe(200);
    expect(r.json().expense).toMatchObject({ id: made.id, productName: "Bóng đèn LED", quantity: null, amount: 120000 });
    expect((await list(admin.cookie)).total).toBe(120000);
    const bad = await call("PUT", `/api/admin/expenses/${made.id}`, admin.cookie, { productName: "", amount: 1 });
    expect(bad.statusCode).toBe(400);
    const ghost = "00000000-0000-4000-8000-000000000000";
    expect((await call("PUT", `/api/admin/expenses/${ghost}`, admin.cookie, { productName: "A", amount: 1 })).statusCode).toBe(404);
    expect((await call("PUT", "/api/admin/expenses/khong-phai-uuid", admin.cookie, { productName: "A", amount: 1 })).statusCode).toBe(400);
  });

  it("xóa khoản chi; xóa lần hai → 404", async () => {
    const admin = await createUser(ctx, { role: "admin" });
    const made = (await add(admin.cookie, { productName: "Thiệp", amount: 30000 })).json().expense as ExpenseDto;
    expect((await call("DELETE", `/api/admin/expenses/${made.id}`, admin.cookie)).statusCode).toBe(200);
    expect((await list(admin.cookie)).total).toBe(0);
    expect((await call("DELETE", `/api/admin/expenses/${made.id}`, admin.cookie)).statusCode).toBe(404);
  });
});

describe("nhật ký và sao lưu", () => {
  it("ghi nhật ký quản trị cho thêm / sửa / xóa", async () => {
    const admin = await createUser(ctx, { role: "admin" });
    const made = (await add(admin.cookie, { productName: "Băng keo", amount: 15000 })).json().expense as ExpenseDto;
    await call("PUT", `/api/admin/expenses/${made.id}`, admin.cookie, { productName: "Băng keo trong", amount: 16000 });
    await call("DELETE", `/api/admin/expenses/${made.id}`, admin.cookie);
    const actions = (await ctx.database.db.select().from(auditLogs)).map((l) => l.action).filter((a) => a.startsWith("expense."));
    expect(actions.sort()).toEqual(["expense.create", "expense.delete", "expense.update"]);
  });

  it("file sao lưu JSON có bảng expenses", async () => {
    const admin = await createUser(ctx, { role: "admin" });
    await add(admin.cookie, { productName: "Cây thông mini", quantity: 2, amount: 240000 });
    const file = await runBackup(ctx.database.db, ctx.config.dataDir, 5);
    const dump = JSON.parse(gunzipSync(fs.readFileSync(file)).toString("utf8"));
    expect(dump.tables.expenses).toHaveLength(1);
    expect(dump.tables.expenses[0]).toMatchObject({ productName: "Cây thông mini", quantity: 2, amount: 240000 });
  });
});
