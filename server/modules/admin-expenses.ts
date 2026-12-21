import { desc, eq } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { ExpenseDto, ExpenseListDto } from "../../shared/api-types";
import { EXPENSE_AMOUNT_MAX, EXPENSE_NAME_MAX, EXPENSE_QUANTITY_MAX, formatVnd } from "../../shared/expense";
import { expenses, users } from "../db/schema";
import { audit } from "../lib/audit";
import { requireAdmin } from "../lib/auth";
import { now } from "../lib/clock";
import { notFound } from "../lib/http";

// CHG-035 – Quản lý chi phí: Admin và Super Admin cùng xem / ghi. Tên sản phẩm + số tiền bắt buộc, số lượng tùy chọn.
const expenseSchema = z.object({
  productName: z
    .string({ error: "Hãy nhập tên sản phẩm." })
    .trim()
    .min(1, "Hãy nhập tên sản phẩm.")
    .max(EXPENSE_NAME_MAX, `Tên sản phẩm tối đa ${EXPENSE_NAME_MAX} ký tự.`),
  quantity: z
    .number({ error: "Số lượng phải là số." })
    .int("Số lượng phải là số nguyên.")
    .min(1, "Số lượng phải từ 1 trở lên.")
    .max(EXPENSE_QUANTITY_MAX, `Số lượng tối đa ${EXPENSE_QUANTITY_MAX}.`)
    .nullish()
    .transform((v) => v ?? null),
  amount: z
    .number({ error: "Hãy nhập số tiền." })
    .int("Số tiền phải là số nguyên (đồng).")
    .min(1, "Số tiền phải lớn hơn 0.")
    .max(EXPENSE_AMOUNT_MAX, `Số tiền tối đa ${formatVnd(EXPENSE_AMOUNT_MAX)}.`),
});

const idParams = z.object({ id: z.uuid() });

export async function adminExpenseRoutes(app: FastifyInstance) {
  const { db } = app;

  const load = async (id?: string): Promise<ExpenseDto[]> => {
    const rows = await db
      .select({ e: expenses, by: users.displayName })
      .from(expenses)
      .leftJoin(users, eq(users.id, expenses.createdBy))
      .where(id ? eq(expenses.id, id) : undefined)
      .orderBy(desc(expenses.createdAt), desc(expenses.id));
    return rows.map(({ e, by }) => ({
      id: e.id,
      productName: e.productName,
      quantity: e.quantity,
      amount: e.amount,
      createdAt: e.createdAt.toISOString(),
      createdByName: by,
    }));
  };

  app.get("/api/admin/expenses", async (req): Promise<ExpenseListDto> => {
    requireAdmin(req);
    const list = await load();
    return { expenses: list, total: list.reduce((s, x) => s + x.amount, 0) };
  });

  app.post("/api/admin/expenses", async (req) => {
    const me = requireAdmin(req);
    const input = expenseSchema.parse(req.body ?? {});
    const [row] = await db.insert(expenses).values({ ...input, createdBy: me.id }).returning();
    await audit(db, me.id, "expense.create", { type: "expense", id: row.id }, { productName: row.productName, quantity: row.quantity, amount: row.amount });
    return { expense: (await load(row.id))[0] };
  });

  app.put("/api/admin/expenses/:id", async (req) => {
    const me = requireAdmin(req);
    const { id } = idParams.parse(req.params);
    const input = expenseSchema.parse(req.body ?? {});
    const [row] = await db.update(expenses).set({ ...input, updatedAt: now() }).where(eq(expenses.id, id)).returning();
    if (!row) throw notFound("Không tìm thấy khoản chi.");
    await audit(db, me.id, "expense.update", { type: "expense", id }, { productName: row.productName, quantity: row.quantity, amount: row.amount });
    return { expense: (await load(id))[0] };
  });

  app.delete("/api/admin/expenses/:id", async (req) => {
    const me = requireAdmin(req);
    const { id } = idParams.parse(req.params);
    const [row] = await db.delete(expenses).where(eq(expenses.id, id)).returning();
    if (!row) throw notFound("Không tìm thấy khoản chi.");
    await audit(db, me.id, "expense.delete", { type: "expense", id }, { productName: row.productName, quantity: row.quantity, amount: row.amount });
    return { ok: true };
  });
}
