// CHG-035 – Quản lý chi phí (admin). Giới hạn và định dạng dùng chung cho web + server.

export const EXPENSE_NAME_MAX = 120;
export const EXPENSE_QUANTITY_MAX = 100_000;
export const EXPENSE_AMOUNT_MAX = 1_000_000_000;

/** 1234567 → "1.234.567 ₫" (dấu chấm ngăn cách hàng nghìn, không phụ thuộc ICU của máy) */
export function formatVnd(n: number): string {
  return `${String(Math.trunc(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".")} ₫`;
}

/** Lấy số nguyên dương từ chữ người dùng gõ ("150.000", "150,000 đ" → 150000). Rỗng / không có chữ số → null */
export function parseMoneyInput(raw: string): number | null {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return null;
  const n = Number(digits);
  return Number.isSafeInteger(n) ? n : null;
}
