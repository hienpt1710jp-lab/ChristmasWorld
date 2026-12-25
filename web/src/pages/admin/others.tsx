import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import type { AnswerGroupDto, SettingsDto, UserAdminDto, WinnerDto } from "../../../../shared/api-types";
import { ddmm, hhmm, vnLongDate } from "../../../../shared/calendar";
import { GIFT_TYPE_META, GIFT_TYPES, type GiftType } from "../../../../shared/gift-types";
import { GiftTypeBadge } from "../../components/gift";
import { Icon } from "../../components/icons";
import { ROLE_LABEL } from "../../components/shell";
import { Avatar, Badge, Banner, Button, Dialog, EmptyState, Skeleton, TextField } from "../../components/ui";
import { api, errorFields, errorMessage } from "../../lib/api";
import { useMe } from "../../lib/queries";
import { useToast } from "../../lib/toast";
import { Card, Chip, fmtDateTime, PageHeader, SearchBox, Td, Th } from "./layout";

const selectCls = "h-11 rounded-input border border-line-400 bg-white px-3 text-[15px] outline-none focus:border-2 focus:border-noel-700";

function Loading() {
  return (
    <Card className="flex flex-col gap-3 p-4">
      {Array.from({ length: 4 }, (_, i) => (
        <Skeleton key={i} className="h-12 text-ink-900" />
      ))}
    </Card>
  );
}

// ---------------- SCR-010 Câu trả lời ----------------
export function AnswersPage() {
  const me = useMe().data!.user!;
  const [type, setType] = useState<GiftType | "">("");
  const q = useQuery({
    queryKey: ["admin", "answers", type],
    queryFn: () => api<{ groups: AnswerGroupDto[] }>(`/api/admin/answers${type ? `?type=${type}` : ""}`),
  });
  const answerable = GIFT_TYPES.filter((t) => GIFT_TYPE_META[t].answerable);
  return (
    <>
      <PageHeader
        title="Câu trả lời"
        desc={me.role === "super_admin" ? "Câu trả lời của người trúng câu đố, thử thách, câu hỏi thật lòng." : "Câu trả lời được hiển thị ẩn danh."}
        action={
          <label className="flex items-center gap-2 text-sm font-semibold">
            Loại
            <select className={selectCls} value={type} onChange={(e) => setType(e.target.value as GiftType | "")}>
              <option value="">Tất cả</option>
              {answerable.map((t) => (
                <option key={t} value={t}>
                  {GIFT_TYPE_META[t].label}
                </option>
              ))}
            </select>
          </label>
        }
      />
      {q.isError && <Banner tone="error">Không tải được câu trả lời.</Banner>}
      {q.isLoading ? (
        <Loading />
      ) : !q.data?.groups.length ? (
        <Card>
          <EmptyState icon="message" title="Chưa có câu trả lời nào." />
        </Card>
      ) : (
        <div className="flex flex-col gap-5">
          {q.data.groups.map((g) => (
            <Card key={g.key} className="p-5 md:p-6">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <GiftTypeBadge type={g.type} />
                <span className="font-bold">{g.title}</span>
                <span className="text-sm text-muted-600">· {g.answers.length} câu trả lời</span>
              </div>
              <p className="mb-4 rounded-2xl bg-snow-50 p-3 text-[15px] whitespace-pre-line">{g.question}</p>
              <ul className="flex flex-col divide-y divide-[#EEF2F7]">
                {g.answers.map((a) => (
                  <li key={a.id} className="flex gap-3 py-3">
                    {a.user ? (
                      <Avatar src={a.user.avatarUrl} name={a.user.displayName} size={36} />
                    ) : (
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-chip text-muted-600">
                        <Icon name="user" className="size-4" />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm">
                        <strong>{a.user?.displayName ?? "Ẩn danh"}</strong>
                        <span className="text-muted-600">
                          {" "}
                          · {fmtDateTime(a.answeredAt)}
                          {a.edited && " · đã sửa"}
                        </span>
                      </p>
                      <p className="mt-1 text-[15px] whitespace-pre-line">{a.answer}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}

// ---------------- SCR-011 Ai trúng quà gì ----------------
export function WinnersPage() {
  const toast = useToast();
  const qc = useQueryClient();
  const [day, setDay] = useState("");
  const [type, setType] = useState<GiftType | "">("");
  const [handOnly, setHandOnly] = useState(false);
  const [undelivered, setUndelivered] = useState(false);
  const params = new URLSearchParams();
  if (day) params.set("day", day);
  if (type) params.set("type", type);
  if (handOnly) params.set("handOnly", "1");
  if (undelivered) params.set("undelivered", "1");
  const key = ["admin", "winners", params.toString()];
  const q = useQuery({ queryKey: key, queryFn: () => api<{ winners: WinnerDto[] }>(`/api/admin/winners?${params}`) });
  // Cột "Lượt" (CHG-022) chỉ hiện khi có người mở nhiều hơn 1 lượt / ngày – còn lại giữ như R1
  const multiDraw = !!q.data?.winners.some((w) => w.drawNo > 1 || w.isBonus || w.isMakeup);

  const mark = async (w: WinnerDto, delivered: boolean, undo = true) => {
    try {
      await api(`/api/admin/winners/${w.id}/delivered`, { json: { delivered } });
      qc.invalidateQueries({ queryKey: ["admin", "winners"] });
      if (undo) {
        toast(delivered ? `Đã đánh dấu: ${w.user.displayName} – ${w.gift.title}` : `Đã bỏ đánh dấu: ${w.user.displayName}`, {
          icon: "check",
          action: { label: "Hoàn tác", onClick: () => mark(w, !delivered, false) },
        });
      }
    } catch (e) {
      toast(errorMessage(e), { icon: "warn" });
    }
  };

  return (
    <>
      <PageHeader title="Ai trúng quà gì" desc="Chỉ Super Admin xem được. Mã voucher hiển thị đầy đủ." />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <select className={selectCls} value={day} onChange={(e) => setDay(e.target.value)} aria-label="Lọc theo ngày">
          <option value="">Mọi ngày</option>
          {Array.from({ length: 24 }, (_, i) => (
            <option key={i} value={i + 1}>
              Ngày {String(i + 1).padStart(2, "0")}/12
            </option>
          ))}
        </select>
        <select className={selectCls} value={type} onChange={(e) => setType(e.target.value as GiftType | "")} aria-label="Lọc theo loại quà">
          <option value="">Mọi loại quà</option>
          {GIFT_TYPES.map((t) => (
            <option key={t} value={t}>
              {GIFT_TYPE_META[t].label}
            </option>
          ))}
        </select>
        <Chip on={handOnly} onClick={() => setHandOnly((x) => !x)}>
          Chỉ quà trao tận tay
        </Chip>
        <Chip on={undelivered} onClick={() => setUndelivered((x) => !x)}>
          Chưa trao
        </Chip>
      </div>
      {q.isLoading ? (
        <Loading />
      ) : !q.data?.winners.length ? (
        <Card>
          <EmptyState icon="trophy" title="Chưa có ai trúng quà phù hợp bộ lọc." />
        </Card>
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[760px]">
            <thead className="border-b border-[#E3EAF3]">
              <tr>
                <Th>Ngày</Th>
                {multiDraw && <Th>Lượt</Th>}
                <Th>Người trúng</Th>
                <Th>Quà</Th>
                <Th>Cách trao</Th>
                <Th>Mã</Th>
                <Th>Đã trao</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F7]">
              {q.data.winners.map((w) => (
                <tr key={w.id} className="h-16">
                  <Td className="whitespace-nowrap">
                    <strong>{ddmm(w.day)}</strong>
                    <span className="block text-xs text-muted-600">{hhmm(new Date(w.openedAt))}</span>
                  </Td>
                  {multiDraw && <Td className="whitespace-nowrap">{w.isMakeup ? "Mở bù" : w.isBonus ? "Thưởng" : w.drawNo}</Td>}
                  <Td>
                    <span className="flex items-center gap-2">
                      <Avatar src={w.user.avatarUrl} name={w.user.displayName} size={32} />
                      <span>
                        <span className="block font-semibold">{w.user.displayName}</span>
                        <span className="text-xs text-muted-600">@{w.user.username}</span>
                      </span>
                    </span>
                  </Td>
                  <Td>
                    <span className="flex flex-col items-start gap-1">
                      <GiftTypeBadge type={w.gift.type} />
                      <span className="font-semibold">{w.gift.title}</span>
                      {w.gift.fallback && <span className="text-xs text-muted-600">(kho hết)</span>}
                      {w.gift.giverName && <span className="text-xs text-muted-600">Thành viên tặng: {w.gift.giverName}</span>}
                    </span>
                  </Td>
                  <Td>{w.delivery === "code" ? "Hiện mã" : w.delivery === "hand" ? "Trao tận tay" : "—"}</Td>
                  <Td className="font-mono">{w.code ?? "—"}</Td>
                  <Td>
                    {w.delivery === "hand" ? (
                      <label className="flex size-11 cursor-pointer items-center justify-center">
                        <input
                          type="checkbox"
                          className="size-[22px] accent-noel-700"
                          checked={!!w.deliveredAt}
                          onChange={(e) => mark(w, e.target.checked)}
                          aria-label={`Đã trao quà cho ${w.user.displayName}`}
                        />
                      </label>
                    ) : (
                      <span className="text-muted-600">—</span>
                    )}
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </>
  );
}

// ---------------- SCR-012 Người dùng ----------------
export function UsersPage() {
  const me = useMe().data!.user!;
  const toast = useToast();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const q = useQuery({ queryKey: ["admin", "users", search], queryFn: () => api<{ users: UserAdminDto[] }>(`/api/admin/users?q=${encodeURIComponent(search)}`) });
  const [reset, setReset] = useState<UserAdminDto | null>(null);
  const [role, setRole] = useState<UserAdminDto | null>(null);
  const [toggle, setToggle] = useState<UserAdminDto | null>(null);
  const [busy, setBusy] = useState(false);

  const changeRole = async () => {
    if (!role) return;
    const next = role.role === "admin" ? "participant" : "admin";
    setBusy(true);
    try {
      await api(`/api/admin/users/${role.id}/role`, { json: { role: next } });
      toast(next === "admin" ? `Đã cấp quyền Admin cho ${role.displayName}` : `Đã thu quyền Admin của ${role.displayName}`, { icon: "check" });
      qc.invalidateQueries({ queryKey: ["admin", "users"] });
      setRole(null);
    } catch (e) {
      toast(errorMessage(e), { icon: "warn" });
    } finally {
      setBusy(false);
    }
  };

  const changeActive = async () => {
    if (!toggle) return;
    const enable = !!toggle.deactivatedAt;
    setBusy(true);
    try {
      await api(`/api/admin/users/${toggle.id}/active`, { json: { active: enable } });
      toast(enable ? `Đã bật lại tài khoản ${toggle.displayName}` : `Đã tắt tài khoản ${toggle.displayName}`, { icon: "check" });
      qc.invalidateQueries({ queryKey: ["admin", "users"] });
      setToggle(null);
    } catch (e) {
      toast(errorMessage(e), { icon: "warn" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Người dùng" desc={q.data ? `${q.data.users.length} tài khoản` : " "} action={<SearchBox value={search} onChange={setSearch} placeholder="Tìm theo tên / tên đăng nhập" />} />
      {q.isLoading ? (
        <Loading />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[720px]">
            <thead className="border-b border-[#E3EAF3]">
              <tr>
                <Th>Người dùng</Th>
                <Th>Tên đăng nhập</Th>
                <Th>Vai trò</Th>
                <Th className="hidden xl:table-cell">Ngày tạo</Th>
                <Th className="text-right">Hành động</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F7]">
              {q.data?.users.map((u) => (
                <tr key={u.id} className="h-16">
                  <Td>
                    <span className="flex items-center gap-2">
                      <Avatar src={u.avatarUrl} name={u.displayName || u.username} size={36} />
                      <span className={u.deactivatedAt ? "font-semibold text-muted-600 line-through" : "font-semibold"}>{u.displayName || u.username}</span>
                      {u.deactivatedAt && <Badge icon="warn" className="bg-[#FBE9EA] text-red-700">Đã tắt</Badge>}
                      {u.isHeir && <Badge icon="trophy" className="bg-star-400 text-[#1B1405]">Người thừa kế</Badge>}
                    </span>
                  </Td>
                  <Td>@{u.username}</Td>
                  <Td>
                    <Badge
                      icon={u.role === "participant" ? "user" : "shield"}
                      className={u.role === "super_admin" ? "bg-[#FBE9EA] text-red-700" : u.role === "admin" ? "bg-chip text-noel-700" : "bg-[#ECEFF3] text-muted-600"}
                    >
                      {ROLE_LABEL[u.role]}
                    </Badge>
                  </Td>
                  <Td className="hidden whitespace-nowrap xl:table-cell">{fmtDateTime(u.createdAt)}</Td>
                  <Td>
                    <span className="flex flex-wrap justify-end gap-2">
                      <Button size="sm" variant="secondary" icon="key" onClick={() => setReset(u)}>
                        Đặt lại mật khẩu
                      </Button>
                      {u.id !== me.id && u.role !== "super_admin" && (
                        <Button size="sm" variant="ghost" icon={u.deactivatedAt ? "check" : "warn"} onClick={() => setToggle(u)}>
                          {u.deactivatedAt ? "Bật lại" : "Tắt tài khoản"}
                        </Button>
                      )}
                      {u.id !== me.id && u.role !== "super_admin" && !u.deactivatedAt && (
                        <Button size="sm" variant="ghost" icon="shield" onClick={() => setRole(u)}>
                          {u.role === "admin" ? "Thu quyền Admin" : "Cấp quyền Admin"}
                        </Button>
                      )}
                    </span>
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
          {q.data?.users.length === 0 && <p className="p-6 text-center text-muted-600">Không tìm thấy người dùng.</p>}
        </Card>
      )}
      <Dialog
        open={!!toggle}
        onClose={() => setToggle(null)}
        title={toggle?.deactivatedAt ? `Bật lại tài khoản ${toggle.displayName}?` : `Tắt tài khoản ${toggle?.displayName}?`}
        footer={
          <>
            <Button variant="secondary" size="md" onClick={() => setToggle(null)}>
              Hủy
            </Button>
            <Button size="md" onClick={changeActive} loading={busy}>
              {toggle?.deactivatedAt ? "Bật lại" : "Tắt tài khoản"}
            </Button>
          </>
        }
      >
        <p className="text-[15px] leading-6">
          {toggle?.deactivatedAt
            ? "Người này sẽ đăng nhập và bốc quà lại được bình thường."
            : "Người này sẽ bị đăng xuất khỏi mọi thiết bị và không đăng nhập được nữa. Lịch sử bốc quà, mã voucher và câu trả lời vẫn được giữ nguyên. Bạn có thể bật lại bất cứ lúc nào."}
        </p>
      </Dialog>
      <ResetPasswordDialog user={reset} onClose={() => setReset(null)} />
      <Dialog
        open={!!role}
        onClose={() => setRole(null)}
        title={role?.role === "admin" ? `Thu quyền Admin của ${role.displayName}?` : `Cấp quyền Admin cho ${role?.displayName}?`}
        footer={
          <>
            <Button variant="secondary" size="md" onClick={() => setRole(null)}>
              Hủy
            </Button>
            <Button size="md" onClick={changeRole} loading={busy}>
              {role?.role === "admin" ? "Thu quyền" : "Cấp quyền"}
            </Button>
          </>
        }
      >
        <p className="text-[15px] leading-6">
          Admin được thêm / sửa / ẩn quà online và xem câu trả lời ẩn danh. Admin không xem được ai trúng quà gì và chỉ thấy mã voucher đã che.
        </p>
      </Dialog>
    </>
  );
}

const ALPHABET = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function randomPw(n = 10) {
  const arr = new Uint32Array(n);
  crypto.getRandomValues(arr);
  return Array.from(arr, (x) => ALPHABET[x % ALPHABET.length]).join("");
}

/** DLG-004 Đặt lại mật khẩu */
function ResetPasswordDialog({ user, onClose }: { user: UserAdminDto | null; onClose: () => void }) {
  const [pw, setPw] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [done, setDone] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const close = () => {
    setPw("");
    setDone(null);
    setError(undefined);
    onClose();
  };
  const save = async () => {
    if (!user) return;
    if (pw.length < 6) return setError("Mật khẩu cần tối thiểu 6 ký tự.");
    setBusy(true);
    try {
      await api(`/api/admin/users/${user.id}/reset-password`, { json: { password: pw } });
      setDone(pw);
    } catch (e) {
      setError(errorFields(e).password ?? errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog
      open={!!user}
      onClose={close}
      title="Đặt lại mật khẩu"
      footer={
        done ? (
          <Button size="md" onClick={close}>
            Đã báo, đóng
          </Button>
        ) : (
          <>
            <Button variant="secondary" size="md" onClick={close}>
              Hủy
            </Button>
            <Button size="md" onClick={save} loading={busy}>
              Lưu mật khẩu tạm
            </Button>
          </>
        )
      }
    >
      {user && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3 rounded-2xl bg-snow-50 p-3">
            <Avatar src={user.avatarUrl} name={user.displayName || user.username} size={40} />
            <div>
              <p className="font-bold">{user.displayName || user.username}</p>
              <p className="text-sm text-muted-600">@{user.username}</p>
            </div>
          </div>
          {done ? (
            <Banner tone="success">
              Đã đặt mật khẩu tạm. Hãy báo trực tiếp cho người dùng:
              <span className="mt-2 block rounded-xl border-2 border-dashed border-success-700/50 bg-white p-2 text-center font-mono text-xl font-bold tracking-wider text-ink-900 select-all">{done}</span>
            </Banner>
          ) : (
            <>
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <TextField label="Mật khẩu tạm" value={pw} onChange={(e) => { setPw(e.target.value); setError(undefined); }} error={error} autoComplete="off" />
                </div>
                <Button type="button" variant="secondary" size="md" icon="refresh" className={error ? "mb-7" : ""} onClick={() => { setPw(randomPw()); setError(undefined); }}>
                  Tạo ngẫu nhiên
                </Button>
              </div>
              <Banner tone="warn">Sau khi lưu, mật khẩu tạm chỉ hiện một lần. Người dùng sẽ bị đăng xuất khỏi mọi thiết bị và tự đổi mật khẩu trong Cài đặt tài khoản.</Banner>
            </>
          )}
        </div>
      )}
    </Dialog>
  );
}

// ---------------- SCR-013 Cài đặt ----------------
export function SettingsPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const q = useQuery({ queryKey: ["admin", "settings"], queryFn: () => api<SettingsDto>("/api/admin/settings") });
  const [day, setDay] = useState<number | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const s = q.data;
  const chosen = day ?? s?.startDay ?? null;

  const save = async () => {
    if (chosen == null) return;
    setBusy(true);
    setError(null);
    try {
      await api<SettingsDto>("/api/admin/settings", { method: "PUT", json: { startDay: chosen } });
      toast(`Đã đặt ngày bắt đầu lịch: ${String(chosen).padStart(2, "0")}/12`, { icon: "check" });
      qc.invalidateQueries({ queryKey: ["admin", "settings"] });
      qc.invalidateQueries({ queryKey: ["calendar"] });
      setConfirm(false);
      setDay(null);
    } catch (e) {
      setError(errorMessage(e));
      setConfirm(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Cài đặt" desc="Chỉ Super Admin." />
      {q.isLoading || !s ? (
        <Loading />
      ) : (
        <div className="flex max-w-[720px] flex-col gap-5">
          <Card className="flex flex-col gap-4 p-5 md:p-7">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Icon name="calendar" className="size-5 text-noel-700" />
              Ngày bắt đầu lịch
            </h2>
            <p className="text-[15px] leading-6 text-muted-600">
              Ngày bắt đầu = ngày go-live. Các ô trước ngày này hiển thị xám giống ngày đã qua, không click được và không có quà (BR-028). Quà random có từ ngày bắt đầu đến 24/12.
            </p>
            {s.startDay == null && <Banner tone="warn">Chưa đặt ngày bắt đầu – người tham gia chưa mở được quà.</Banner>}
            {s.locked ? (
              <Banner tone="info">Lịch đã bắt đầu từ {String(s.startDay).padStart(2, "0")}/12 – không thể đổi.</Banner>
            ) : (
              <>
                <div className="flex flex-wrap items-end gap-3">
                  <label className="flex flex-col gap-1.5 text-[15px] font-semibold">
                    Chọn ngày (01 → 24/12)
                    <select className={`${selectCls} h-[52px] w-48`} value={chosen ?? ""} onChange={(e) => setDay(Number(e.target.value))}>
                      <option value="" disabled>
                        — Chọn ngày —
                      </option>
                      {Array.from({ length: 24 }, (_, i) => i + 1).map((d) => (
                        <option key={d} value={d} disabled={d < s.minDay}>
                          {String(d).padStart(2, "0")}/12{d < s.minDay ? " (đã qua)" : ""}
                        </option>
                      ))}
                    </select>
                  </label>
                  <Button size="md" disabled={chosen == null || chosen === s.startDay} onClick={() => setConfirm(true)}>
                    Lưu
                  </Button>
                </div>
                <Banner tone="info">Chỉ đổi được khi chưa tới ngày đang đặt. Khi lịch đã bắt đầu, ngày bắt đầu bị khóa.</Banner>
              </>
            )}
            {error && <Banner tone="error">{error}</Banner>}
          </Card>
          <Card className="flex flex-col gap-2 p-5 md:p-7">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Icon name="clock" className="size-5 text-noel-700" />
              Giờ máy chủ
            </h2>
            <p className="text-[15px]">
              {vnLongDate(new Date(s.serverNow))} · {hhmm(new Date(s.serverNow))} (giờ Việt Nam, UTC+7)
            </p>
            <p className="text-sm text-muted-600">Ô lịch mở lúc 00:00 và hết hạn lúc 23:59:59 theo giờ máy chủ. Nếu giờ sai, hãy bật đồng bộ giờ trên máy chủ.</p>
          </Card>
        </div>
      )}
      <Dialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title={`Đặt ngày bắt đầu ${String(chosen ?? 0).padStart(2, "0")}/12?`}
        footer={
          <>
            <Button variant="secondary" size="md" onClick={() => setConfirm(false)}>
              Hủy
            </Button>
            <Button size="md" onClick={save} loading={busy}>
              Đặt ngày
            </Button>
          </>
        }
      >
        <p className="text-[15px] leading-6">Từ ngày này mọi người mở được quà mỗi ngày. Khi tới ngày bắt đầu, bạn không đổi được nữa.</p>
      </Dialog>
    </>
  );
}
