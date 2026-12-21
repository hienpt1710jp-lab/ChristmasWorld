import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState, type FormEvent } from "react";
import type { ExpenseDto, ExpenseInput, ExpenseListDto } from "../../../../shared/api-types";
import { EXPENSE_AMOUNT_MAX, EXPENSE_NAME_MAX, EXPENSE_QUANTITY_MAX, formatVnd, parseMoneyInput } from "../../../../shared/expense";
import { Icon } from "../../components/icons";
import { Banner, Button, Dialog, EmptyState, Skeleton, TextField } from "../../components/ui";
import { api, errorFields, errorMessage } from "../../lib/api";
import { useToast } from "../../lib/toast";
import { Card, fmtDateTime, PageHeader, Td, Th } from "./layout";

// CHG-035 – Quản lý chi phí: ghi lại và xem các khoản ban tổ chức đã chi. Admin và Super Admin cùng dùng.

const QUERY_KEY = ["admin", "expenses"] as const;

interface FormState {
  productName: string;
  /** Chỉ chữ số, "" = không nhập */
  quantity: string;
  /** Chỉ chữ số, "" = chưa nhập */
  amount: string;
}
type FormErrors = Partial<Record<keyof FormState, string>>;

const EMPTY: FormState = { productName: "", quantity: "", amount: "" };
const digitsOnly = (s: string) => s.replace(/\D/g, "");
const groupDigits = (digits: string) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

/** Kiểm tra nhanh ở trình duyệt (server kiểm tra lại đầy đủ). Trả về dữ liệu gửi đi hoặc danh sách lỗi theo trường */
function check(f: FormState): { input: ExpenseInput } | { errors: FormErrors } {
  const errors: FormErrors = {};
  const productName = f.productName.trim();
  if (!productName) errors.productName = "Hãy nhập tên sản phẩm.";
  else if (productName.length > EXPENSE_NAME_MAX) errors.productName = `Tên sản phẩm tối đa ${EXPENSE_NAME_MAX} ký tự.`;
  const amount = parseMoneyInput(f.amount);
  if (amount === null) errors.amount = "Hãy nhập số tiền.";
  else if (amount < 1) errors.amount = "Số tiền phải lớn hơn 0.";
  else if (amount > EXPENSE_AMOUNT_MAX) errors.amount = `Số tiền tối đa ${formatVnd(EXPENSE_AMOUNT_MAX)}.`;
  let quantity: number | null = null;
  if (f.quantity) {
    quantity = Number(f.quantity);
    if (quantity < 1) errors.quantity = "Số lượng phải từ 1 trở lên.";
    else if (quantity > EXPENSE_QUANTITY_MAX) errors.quantity = `Số lượng tối đa ${EXPENSE_QUANTITY_MAX}.`;
  }
  if (Object.keys(errors).length || amount === null) return { errors };
  return { input: { productName, quantity, amount } };
}

/** Xóa lỗi của ô vừa được sửa để người dùng không phải nhìn thông báo cũ khi đã gõ lại */
function withoutEdited(errors: FormErrors, prev: FormState, next: FormState): FormErrors {
  const out = { ...errors };
  for (const k of Object.keys(next) as (keyof FormState)[]) if (prev[k] !== next[k]) delete out[k];
  return out;
}

function toForm(e: ExpenseDto): FormState {
  return { productName: e.productName, quantity: e.quantity == null ? "" : String(e.quantity), amount: String(e.amount) };
}

/** Ba ô nhập dùng chung cho form thêm và hộp thoại sửa */
function ExpenseFields({
  value,
  onChange,
  errors,
  nameRef,
}: {
  value: FormState;
  onChange: (next: FormState) => void;
  errors: FormErrors;
  nameRef?: React.Ref<HTMLInputElement>;
}) {
  return (
    <>
      <TextField
        ref={nameRef}
        label="Tên sản phẩm"
        placeholder="VD: Giấy gói quà"
        value={value.productName}
        onChange={(e) => onChange({ ...value, productName: e.target.value })}
        error={errors.productName}
        maxLength={EXPENSE_NAME_MAX}
        autoComplete="off"
      />
      <TextField
        label="Số lượng"
        placeholder="VD: 10"
        inputMode="numeric"
        value={value.quantity}
        onChange={(e) => onChange({ ...value, quantity: digitsOnly(e.target.value).slice(0, 6) })}
        error={errors.quantity}
        helper="Không bắt buộc."
        autoComplete="off"
      />
      <TextField
        label="Số tiền (VNĐ)"
        placeholder="VD: 150.000"
        inputMode="numeric"
        value={groupDigits(value.amount)}
        onChange={(e) => onChange({ ...value, amount: digitsOnly(e.target.value).slice(0, 10) })}
        error={errors.amount}
        helper={errors.amount ? undefined : "Tổng tiền của khoản chi này."}
        autoComplete="off"
      />
    </>
  );
}

function StatTile({ icon, label, value }: { icon: "wallet" | "box"; label: string; value: string }) {
  return (
    <Card className="flex items-center gap-4 p-5">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-chip text-noel-700">
        <Icon name={icon} className="size-6" />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-muted-600">{label}</p>
        <p className="truncate text-[24px] leading-8 font-bold text-ink-900 tabular-nums md:text-[28px]">{value}</p>
      </div>
    </Card>
  );
}

function Loading() {
  return (
    <Card className="flex flex-col gap-3 p-4">
      {Array.from({ length: 4 }, (_, i) => (
        <Skeleton key={i} className="h-12 text-ink-900" />
      ))}
    </Card>
  );
}

export function ExpensesPage() {
  const toast = useToast();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: QUERY_KEY, queryFn: () => api<ExpenseListDto>("/api/admin/expenses") });
  const items = q.data?.expenses ?? [];

  // Thêm mới
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<FormErrors>({});
  const [busy, setBusy] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);

  // Sửa / xóa
  const [editing, setEditing] = useState<ExpenseDto | null>(null);
  const [editForm, setEditForm] = useState<FormState>(EMPTY);
  const [editErrors, setEditErrors] = useState<FormErrors>({});
  const [removing, setRemoving] = useState<ExpenseDto | null>(null);

  const refresh = () => qc.invalidateQueries({ queryKey: QUERY_KEY });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const r = check(form);
    if ("errors" in r) return setErrors(r.errors);
    setErrors({});
    setBusy(true);
    try {
      await api("/api/admin/expenses", { json: r.input });
      toast(`Đã ghi khoản chi: ${r.input.productName} · ${formatVnd(r.input.amount)}`, { icon: "check" });
      setForm(EMPTY);
      await refresh();
      nameRef.current?.focus();
    } catch (err) {
      const fields = errorFields(err) as FormErrors;
      if (Object.keys(fields).length) setErrors(fields);
      else toast(errorMessage(err), { icon: "warn" });
    } finally {
      setBusy(false);
    }
  };

  const openEdit = (x: ExpenseDto) => {
    setEditing(x);
    setEditForm(toForm(x));
    setEditErrors({});
  };

  const saveEdit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!editing) return;
    const r = check(editForm);
    if ("errors" in r) return setEditErrors(r.errors);
    setEditErrors({});
    setBusy(true);
    try {
      await api(`/api/admin/expenses/${editing.id}`, { method: "PUT", json: r.input });
      toast("Đã cập nhật khoản chi", { icon: "check" });
      setEditing(null);
      await refresh();
    } catch (err) {
      const fields = errorFields(err) as FormErrors;
      if (Object.keys(fields).length) setEditErrors(fields);
      else toast(errorMessage(err), { icon: "warn" });
    } finally {
      setBusy(false);
    }
  };

  const confirmRemove = async () => {
    if (!removing) return;
    setBusy(true);
    try {
      await api(`/api/admin/expenses/${removing.id}`, { method: "DELETE" });
      toast(`Đã xóa khoản chi “${removing.productName}”`, { icon: "check" });
      setRemoving(null);
      await refresh();
    } catch (err) {
      toast(errorMessage(err), { icon: "warn" });
    } finally {
      setBusy(false);
    }
  };

  const actions = (x: ExpenseDto) => (
    <span className="flex flex-wrap justify-end gap-1">
      <Button size="sm" variant="ghost" icon="edit" onClick={() => openEdit(x)} aria-label={`Sửa khoản chi ${x.productName}`}>
        Sửa
      </Button>
      <Button size="sm" variant="ghost" icon="trash" onClick={() => setRemoving(x)} aria-label={`Xóa khoản chi ${x.productName}`}>
        Xóa
      </Button>
    </span>
  );

  return (
    <>
      <PageHeader title="Chi phí" desc="Ghi lại các khoản ban tổ chức đã chi cho sự kiện." />

      {q.isError && (
        <Banner tone="error" className="mb-4" action={{ label: "Thử lại", onClick: () => q.refetch() }}>
          Không tải được danh sách chi phí.
        </Banner>
      )}

      <div className="mb-5 grid gap-4 sm:grid-cols-2">
        <StatTile icon="wallet" label="Tổng chi phí" value={q.data ? formatVnd(q.data.total) : "—"} />
        <StatTile icon="box" label="Số khoản chi" value={q.data ? String(items.length) : "—"} />
      </div>

      <Card className="mb-5 p-5 md:p-6">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-ink-900">
          <Icon name="plus" className="size-5 text-noel-700" />
          Ghi khoản chi mới
        </h2>
        <form onSubmit={submit} noValidate className="grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1.2fr)_auto] md:items-start">
          <ExpenseFields
            value={form}
            onChange={(next) => {
              setErrors((er) => withoutEdited(er, form, next));
              setForm(next);
            }}
            errors={errors}
            nameRef={nameRef}
          />
          <Button type="submit" icon="plus" size="lg" loading={busy} className="w-full md:mt-[29px] md:w-auto">
            Thêm
          </Button>
        </form>
      </Card>

      {q.isLoading ? (
        <Loading />
      ) : items.length === 0 ? (
        <Card>
          <EmptyState icon="wallet" title="Chưa có khoản chi nào">
            Nhập tên sản phẩm và số tiền ở khung phía trên để ghi khoản chi đầu tiên.
          </EmptyState>
        </Card>
      ) : (
        <>
          {/* Bảng – từ 768px */}
          <Card className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[720px]">
              <thead className="border-b border-[#E3EAF3]">
                <tr>
                  <Th>Sản phẩm</Th>
                  <Th className="text-right">Số lượng</Th>
                  <Th className="text-right">Số tiền</Th>
                  <Th>Ghi lúc</Th>
                  <Th className="text-right">Hành động</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F7]">
                {items.map((x) => (
                  <tr key={x.id} className="h-16">
                    <Td className="max-w-[320px] font-semibold">
                      <span className="line-clamp-2">{x.productName}</span>
                    </Td>
                    <Td className="text-right tabular-nums">{x.quantity ?? <span className="text-muted-600">—</span>}</Td>
                    <Td className="text-right font-semibold whitespace-nowrap tabular-nums">{formatVnd(x.amount)}</Td>
                    <Td className="whitespace-nowrap">
                      {fmtDateTime(x.createdAt)}
                      {x.createdByName && <span className="block text-xs text-muted-600">{x.createdByName}</span>}
                    </Td>
                    <Td>{actions(x)}</Td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t-2 border-[#E3EAF3]">
                <tr className="h-14">
                  <Td className="font-bold">Tổng cộng</Td>
                  <Td />
                  <Td className="text-right text-base font-bold whitespace-nowrap text-noel-700 tabular-nums">{formatVnd(q.data?.total ?? 0)}</Td>
                  <Td />
                  <Td />
                </tr>
              </tfoot>
            </table>
          </Card>

          {/* Thẻ – dưới 768px */}
          <ul className="flex flex-col gap-3 md:hidden">
            {items.map((x) => (
              <li key={x.id}>
                <Card className="flex flex-col gap-2 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-bold break-words">{x.productName}</p>
                    <p className="shrink-0 font-bold text-noel-700 tabular-nums">{formatVnd(x.amount)}</p>
                  </div>
                  <p className="text-sm text-muted-600">
                    {x.quantity != null && <>Số lượng: {x.quantity} · </>}
                    {fmtDateTime(x.createdAt)}
                    {x.createdByName && <> · {x.createdByName}</>}
                  </p>
                  <div className="-mb-2 flex justify-end">{actions(x)}</div>
                </Card>
              </li>
            ))}
          </ul>
        </>
      )}

      <Dialog
        open={!!editing}
        onClose={() => setEditing(null)}
        title="Sửa khoản chi"
        footer={
          <>
            <Button variant="secondary" size="md" onClick={() => setEditing(null)}>
              Hủy
            </Button>
            <Button size="md" onClick={() => saveEdit()} loading={busy}>
              Lưu thay đổi
            </Button>
          </>
        }
      >
        <form onSubmit={saveEdit} noValidate className="flex flex-col gap-4">
          <ExpenseFields
            value={editForm}
            onChange={(next) => {
              setEditErrors((er) => withoutEdited(er, editForm, next));
              setEditForm(next);
            }}
            errors={editErrors}
          />
          {/* Cho phép nhấn Enter để lưu */}
          <button type="submit" className="hidden" tabIndex={-1} aria-hidden />
        </form>
      </Dialog>

      <Dialog
        open={!!removing}
        onClose={() => setRemoving(null)}
        title={`Xóa khoản chi “${removing?.productName}”?`}
        footer={
          <>
            <Button variant="secondary" size="md" onClick={() => setRemoving(null)}>
              Hủy
            </Button>
            <Button variant="danger" size="md" icon="trash" onClick={confirmRemove} loading={busy}>
              Xóa
            </Button>
          </>
        }
      >
        <p className="text-[15px] leading-6">
          Khoản chi {removing ? formatVnd(removing.amount) : ""} sẽ bị xóa khỏi danh sách và khỏi tổng chi phí. Thao tác này không hoàn tác được.
        </p>
      </Dialog>
    </>
  );
}
