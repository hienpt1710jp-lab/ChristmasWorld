// CHG-029 SCR-007: khối "Tên của bạn" – đổi tên (một tên cho đăng nhập và hiển thị), xem trước, trạng thái Premium.
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLocation } from "react-router";
import type { MeDto, MeResponse } from "../../../shared/api-types";
import { checkNewName, NAME_MAX, normalizeUsername } from "../../../shared/names";
import { api, ApiError, errorFields, errorMessage } from "../lib/api";
import { qk } from "../lib/queries";
import { useToast } from "../lib/toast";
import { SleighSvg } from "./illustrations";
import { PremiumOfferDialog, PremiumStatus } from "./premium";
import { Banner, Button, cx, TextField } from "./ui";

export const NAME_ANCHOR = "ten-hien-thi";

function NamePreview({ name }: { name: string }) {
  return (
    <div className="np" role="img" aria-label={`Trên dải tuần lộc: ${name} đã trúng Voucher cà phê`}>
      <SleighSvg className="np-sl" />
      <span className="np-rib">
        <b className="np-n">{name || "…"}</b> đã trúng <b className="np-g">Voucher cà phê</b>
      </span>
    </div>
  );
}

export function NameCard({ me }: { me: MeDto }) {
  const qc = useQueryClient();
  const toast = useToast();
  const loc = useLocation();
  const [value, setValue] = useState(me.username);
  const [error, setError] = useState("");
  const [netErr, setNetErr] = useState(false);
  const [saving, setSaving] = useState(false);
  const [flash, setFlash] = useState(false);
  const [dlg, setDlg] = useState(false);
  const section = useRef<HTMLElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const status = useRef<HTMLDivElement>(null);
  const choice = me.premiumChoice ?? null;

  // Vào từ POP-003 "Đổi tên ngay" → /profile#ten-hien-thi: cuộn tới khối, focus ô tên + bôi đen, viền vàng sáng 1 lần
  useEffect(() => {
    if (loc.hash !== `#${NAME_ANCHOR}`) return;
    const t = setTimeout(() => {
      section.current?.scrollIntoView({ block: "start", behavior: "smooth" });
      input.current?.focus({ preventScroll: true });
      input.current?.select();
      setFlash(true);
    }, 80);
    const u = setTimeout(() => setFlash(false), 1900);
    return () => {
      clearTimeout(t);
      clearTimeout(u);
    };
  }, [loc.hash, loc.key]);

  const preview = normalizeUsername(value) || me.username;
  const len = Array.from(normalizeUsername(value)).length;

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    const c = checkNewName(value, me.username);
    if (!c.ok) {
      setError(c.message);
      input.current?.focus();
      return;
    }
    setSaving(true);
    setError("");
    setNetErr(false);
    try {
      const r = await api<{ user: MeDto }>("/api/profile/name", { method: "PATCH", json: { name: c.value } });
      qc.setQueryData<MeResponse>(qk.me, (old) => (old ? { ...old, user: { ...r.user, premiumChoice: r.user.premiumChoice ?? old.user?.premiumChoice } } : old));
      setValue(r.user.username);
      toast(`Đã đổi tên thành «${r.user.username}» – lần sau đăng nhập bằng tên này nhé.`, { icon: "check" });
      // Dải tuần lộc, Giỏ quà (thẻ ước đã tặng) dùng tên mới
      qc.invalidateQueries({ queryKey: qk.ticker });
      qc.invalidateQueries({ queryKey: qk.myGifts });
    } catch (err) {
      const f = errorFields(err);
      if (f.name) {
        setError(f.name);
        input.current?.focus();
      } else if (err instanceof ApiError && (err.isNetwork || err.status >= 500)) {
        setNetErr(true);
      } else {
        setError(errorMessage(err));
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <section ref={section} id={NAME_ANCHOR} aria-labelledby="nc-h" tabIndex={-1} className={cx("nc", flash && "nc-flash")}>
      <form onSubmit={save} noValidate className="flex flex-col gap-4">
        <h2 id="nc-h" className="flex items-center gap-2 text-lg font-bold">
          Tên của bạn
          <span className="nc-new">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M12 2l2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4z" />
            </svg>
            Mới
          </span>
        </h2>
        {netErr && (
          <Banner tone="error" action={{ label: "Thử lại", onClick: () => void save({ preventDefault() {} } as FormEvent) }}>
            Chưa lưu được tên mới. Kiểm tra kết nối rồi thử lại nhé – tên cũ vẫn giữ nguyên.
          </Banner>
        )}
        <TextField
          ref={input}
          label="Tên đăng nhập & tên hiển thị"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (error) setError("");
          }}
          maxLength={NAME_MAX}
          autoComplete="username"
          readOnly={saving}
          counter={`${len}/${NAME_MAX}`}
          error={error || undefined}
          helper="2–30 ký tự: chữ có dấu, số, khoảng trắng và . _ - · Đổi tên thì lần sau đăng nhập bằng tên mới nhé."
        />
        <div className="flex flex-col gap-1.5">
          <p className="text-sm text-muted-600">Trên dải tuần lộc khi bạn trúng quà, mọi người sẽ thấy:</p>
          <NamePreview name={preview} />
        </div>
        <PremiumStatus choice={choice} onOpen={() => setDlg(true)} statusRef={status} />
        <Button type="submit" variant="secondary" loading={saving} loadingText="Đang lưu…" className="md:self-start md:min-w-[200px]">
          Lưu tên mới
        </Button>
      </form>
      <PremiumOfferDialog
        open={dlg}
        onClose={() => {
          setDlg(false);
          // Vừa thành Premium → nút mở hộp thoại biến mất → focus về dòng trạng thái
          setTimeout(() => status.current?.focus(), 0);
        }}
      />
    </section>
  );
}
