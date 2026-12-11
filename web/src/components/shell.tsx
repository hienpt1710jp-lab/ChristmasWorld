import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import type { MeDto } from "../../../shared/api-types";
import { api } from "../lib/api";
import { useMusic } from "../lib/music";
import { useMediaQuery } from "../lib/queries";
import { BasketButton } from "./basket";
import { Icon, type IconName } from "./icons";
import { Garland, Logo } from "./scene";
import { Avatar, Button, cx, Dialog, useModalBehavior } from "./ui";

export const ROLE_LABEL: Record<MeDto["role"], string> = {
  participant: "Người tham gia",
  admin: "Admin",
  super_admin: "Super Admin",
};

/** MusicToggle – GL-04 */
export function MusicToggle({ surface = "dark", size = 44 }: { surface?: "dark" | "light"; size?: number }) {
  const m = useMusic();
  if (!m.available) return null;
  const on = m.enabled;
  return (
    <button
      type="button"
      onClick={m.toggle}
      aria-pressed={on}
      aria-label={on ? "Tắt nhạc nền" : "Bật nhạc nền"}
      title={on ? "Tắt nhạc nền" : "Bật nhạc nền"}
      style={{ width: size, height: size }}
      className={cx(
        "relative inline-flex shrink-0 items-center justify-center rounded-full border-2 transition-colors",
        surface === "dark"
          ? on
            ? "border-star-400 bg-white/10 text-white"
            : "border-white/40 text-white/80"
          : on
            ? "border-noel-700 bg-chip text-noel-700"
            : "border-line-400 text-muted-600",
      )}
    >
      <Icon name={on ? "music" : "music-off"} className="size-5" />
      {on && m.playing && (
        <span className="absolute right-1.5 bottom-1.5 flex h-2.5 items-end gap-px" aria-hidden>
          {[0, 0.2, 0.4].map((d) => (
            <span key={d} className={cx("wave-bar h-full w-[2px] rounded", surface === "dark" ? "bg-star-400" : "bg-noel-700")} style={{ animationDelay: `${d}s` }} />
          ))}
        </span>
      )}
    </button>
  );
}

export function useLogout() {
  const qc = useQueryClient();
  const nav = useNavigate();
  return async () => {
    await api("/api/auth/logout", { method: "POST" }).catch(() => {});
    qc.clear();
    nav("/login", { replace: true });
  };
}

/** AccountMenu – bottom sheet (mobile) / dropdown (desktop) */
export function AccountMenu({
  me,
  stockEmpty,
  onShowNotice,
  surface = "dark",
}: {
  me: MeDto;
  stockEmpty?: boolean;
  onShowNotice?: () => void;
  surface?: "dark" | "light";
}) {
  const [open, setOpen] = useState(false);
  const desktop = useMediaQuery("(min-width: 768px)");
  const logout = useLogout();
  const isAdmin = me.role !== "participant";
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || !desktop) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, desktop]);

  const items: { icon: IconName; label: string; to?: string; onClick?: () => void; badge?: string }[] = [
    { icon: "basket", label: "Giỏ quà", to: "/gifts" }, // CHG-027: đứng đầu menu
    { icon: "user", label: "Cài đặt tài khoản", to: "/profile" },
    ...(isAdmin ? [{ icon: "box" as IconName, label: "Quản trị", to: "/admin/gifts", badge: stockEmpty ? "Kho hết" : undefined }] : []),
    ...(onShowNotice ? [{ icon: "gift" as IconName, label: "Thể lệ đổi quà", onClick: onShowNotice }] : []),
    { icon: "logout", label: "Đăng xuất", onClick: logout },
  ];

  const list = (
    <ul className="flex flex-col py-1">
      {items.map((it) => {
        const inner = (
          <>
            <Icon name={it.icon} className="size-5 text-noel-700" />
            <span className="flex-1">{it.label}</span>
            {it.badge && <span className="rounded-full bg-[#FFF1D2] px-2 py-0.5 text-xs font-bold text-[#7A5410]">{it.badge}</span>}
          </>
        );
        const cls = "flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-left text-[15px] font-semibold text-ink-900 hover:bg-chip";
        return (
          <li key={it.label}>
            {it.to ? (
              <Link to={it.to} className={cls} onClick={() => setOpen(false)}>
                {inner}
              </Link>
            ) : (
              <button
                className={cls}
                onClick={() => {
                  setOpen(false);
                  it.onClick?.();
                }}
              >
                {inner}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );

  const head = (
    <div className="flex items-center gap-3 border-b border-[#E3EAF3] px-3 pb-3">
      <Avatar src={me.avatarUrl} name={me.displayName || me.username} size={48} />
      <div className="min-w-0">
        <p className="truncate font-bold text-ink-900">{me.displayName || me.username}</p>
        <p className="text-sm text-muted-600">{ROLE_LABEL[me.role]}</p>
      </div>
    </div>
  );

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Mở menu tài khoản"
        className={cx(
          "flex min-h-11 items-center gap-2 rounded-full p-0.5 md:pr-3",
          surface === "dark" ? "text-white hover:bg-white/10" : "text-ink-900 hover:bg-chip",
        )}
      >
        <span className="relative">
          <Avatar src={me.avatarUrl} name={me.displayName || me.username} size={40} />
          {stockEmpty && <span className="absolute -top-0.5 -right-0.5 size-3 rounded-full border-2 border-night-900 bg-star-400" aria-hidden />}
        </span>
        <span className="hidden max-w-36 truncate text-[15px] font-semibold md:inline">{me.displayName}</span>
        <Icon name="chevron-down" className="hidden size-4 md:inline" />
      </button>
      {desktop ? (
        open && (
          <div role="menu" className="anim-rise absolute top-full right-0 z-50 mt-2 w-72 rounded-2xl bg-white p-2 pt-3 shadow-dialog">
            {head}
            {list}
          </div>
        )
      ) : (
        <Dialog open={open} onClose={() => setOpen(false)}>
          {head}
          {list}
        </Dialog>
      )}
    </div>
  );
}

/** Tab điều hướng khu người tham gia (CHG-021): "Lịch Advent" · "Quảng trường" */
const TABS: { to: string; label: string; icon: IconName }[] = [
  { to: "/", label: "Lịch Advent", icon: "calendar" },
  { to: "/plaza", label: "Quảng trường", icon: "tree" },
];

/** Desktop (≥ 720px): pill ở header, tab đang chọn nền vàng */
export function HeaderTabs({ current }: { current: "calendar" | "plaza" }) {
  return (
    <nav aria-label="Điều hướng chính" className="hidden gap-1 rounded-full bg-white/10 p-1 min-[720px]:flex">
      {TABS.map((t) => {
        const on = (t.to === "/") === (current === "calendar");
        return (
          <Link
            key={t.to}
            to={t.to}
            aria-current={on ? "page" : undefined}
            className={cx(
              "flex min-h-10 items-center gap-2 rounded-full px-4 text-[15px] font-semibold transition-colors",
              on ? "bg-star-400 text-[#1B1405]" : "text-white/85 hover:bg-white/10",
            )}
          >
            <Icon name={t.icon} className="size-[18px]" />
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}

/** Mobile (< 720px): thanh tab dưới – "Điều ước" mở thẳng Bộ sưu tập ở Quảng trường */
export function MobileTabs({ current }: { current: "calendar" | "plaza" }) {
  const items: { to: string; label: string; icon: IconName; on: boolean }[] = [
    { to: "/", label: "Lịch Advent", icon: "calendar", on: current === "calendar" },
    { to: "/plaza", label: "Quảng trường", icon: "tree", on: current === "plaza" },
    { to: "/plaza?collection=1", label: "Điều ước", icon: "star-line", on: false },
  ];
  return (
    <nav
      aria-label="Điều hướng chính"
      className="on-dark fixed inset-x-0 bottom-0 z-30 flex border-t border-white/15 bg-[rgba(8,24,48,.96)] pb-[env(safe-area-inset-bottom)] backdrop-blur min-[720px]:hidden"
    >
      {items.map((t) => (
        <Link
          key={t.label}
          to={t.to}
          aria-current={t.on ? "page" : undefined}
          className={cx("flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-xs font-semibold", t.on ? "text-star-400" : "text-white/75")}
        >
          <Icon name={t.icon} className="size-6" />
          {t.label}
        </Link>
      ))}
    </nav>
  );
}

/** AppHeader khu người tham gia: logo + (tab) + nhạc + avatar */
export function AppHeader({ me, stockEmpty, onShowNotice, tabs }: { me: MeDto; stockEmpty?: boolean; onShowNotice?: () => void; tabs?: "calendar" | "plaza" }) {
  return (
    <header className="on-dark relative z-20 mx-auto flex w-full max-w-[1200px] items-center justify-between gap-3 px-5 pt-6 md:px-8 xl:px-0">
      <Link to="/" className="rounded-lg" aria-label="Christmas World – về Lịch">
        <Logo className="text-[34px] md:text-[40px]" />
      </Link>
      {tabs && <HeaderTabs current={tabs} />}
      <div className="flex items-center gap-2 md:gap-3">
        <BasketButton />
        <MusicToggle />
        <AccountMenu me={me} stockEmpty={stockEmpty} onShowNotice={onShowNotice} />
      </div>
    </header>
  );
}

/** POP-001 Thông báo mùa đổi quà (DQ-07) – nội dung giữ nguyên chữ của BTC */
export function NoticePopup({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useModalBehavior(open, ref, onClose);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center md:items-center md:p-6">
      <div className="anim-fade absolute inset-0 bg-[rgba(10,22,42,.7)]" onClick={onClose} aria-hidden />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pop-title"
        className="anim-sheet md:anim-rise relative flex h-[calc(100dvh-36px)] w-full flex-col overflow-hidden rounded-t-[28px] bg-white shadow-dialog md:h-auto md:max-h-[92dvh] md:max-w-[980px] md:rounded-card"
      >
        <div className="on-dark relative h-[200px] shrink-0 overflow-hidden bg-night-900 px-6 pt-12 md:h-[190px] md:px-8">
          <Garland />
          <div className="mb-3 flex gap-2" aria-hidden>
            {[18, 12, 9].map((d) => (
              <span key={d} className="h-12 w-11 rotate-[-4deg] rounded-md bg-cover bg-center odd:rotate-[5deg]" style={{ backgroundColor: "#1E4A8C", backgroundImage: `url(/tiles/day-${String(d).padStart(2, "0")}.svg)` }} />
            ))}
          </div>
          <h2 id="pop-title" className="pr-10 text-[19px] leading-7 font-bold text-white md:text-[22px]">
            SANTA CLAUS CHUẨN BỊ GHÉ THĂM – MÙA ĐỔI QUÀ CHÍNH THỨC KHỞI ĐỘNG!
          </h2>
          <button onClick={onClose} aria-label="Đóng" className="absolute top-10 right-4 flex size-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20">
            <Icon name="close" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6 md:px-8" tabIndex={0}>
          <div className="grid gap-8 md:grid-cols-2">
            <div className="flex flex-col gap-4">
              <p className="font-display text-[30px] leading-tight font-bold text-red-500">Noel này, thay vì chỉ nhận tasks, chúng ta sẽ nhận quà!</p>
              <p className="text-[15px] leading-6 text-ink-900">
                Để không khí Giáng sinh thêm phần rộn ràng, mỗi thành viên hãy chuẩn bị <strong>1 món quà trị giá không quá 100.000 VNĐ</strong>, được gói ghém theo phong cách tự do.
                Đẹp, xấu, dễ thương hay khó hiểu đều được, miễn là có tâm (hoặc ít nhất là có giấy gói).
              </p>
              <p className="hidden rounded-2xl border-2 border-dashed border-star-400 bg-[#FFF8E6] p-4 text-[15px] leading-6 md:block">
                Chúc mọi người có một mùa Noel vui vẻ, bốc trúng quà xịn, tránh xa quà troll và đặc biệt là không ai ra về tay trắng (trừ khi Santa biển thủ)!
              </p>
            </div>
            <div className="flex flex-col gap-6">
              <section>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold tracking-wide text-noel-700">
                  <Icon name="calendar" className="size-4" />
                  THỂ LỆ THAM GIA
                </h3>
                <ol className="flex flex-col gap-3 border-l-2 border-ice-200 pl-4">
                  <li>
                    <p className="font-bold text-red-500">24/12/2026</p>
                    <p className="text-[15px] leading-6">Mỗi người mang quà đến công ty và đặt dưới gốc cây thông Noel.</p>
                  </li>
                  <li>
                    <p className="font-bold text-red-500">25/12/2026</p>
                    <p className="text-[15px] leading-6">Chính thức diễn ra sự kiện đổi quà. Mỗi người sẽ bốc thăm tên một đồng nghiệp và nhận món quà tương ứng từ người đó.</p>
                  </li>
                </ol>
              </section>
              <section>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold tracking-wide text-noel-700">
                  <Icon name="info" className="size-4" />
                  MỘT VÀI LƯU Ý NHỎ
                </h3>
                <ul className="flex flex-col gap-2">
                  {[
                    ["ticket", "Ngân sách tối đa:", "100.000 VNĐ/món quà."],
                    ["gift", "Phong cách gói quà:", "Tự do sáng tạo, không giới hạn trí tưởng tượng."],
                    ["heart", "Quà tặng:", "Vui lòng có giá trị sử dụng hoặc không, có giá trị tinh thần hoặc không, có thể hữu ích hoặc là không, có thể vô tri hoặc là không, có thể to, có thể nhỏ, có thể khiến người nhận vui vẻ, cũng có thể khiến người nhận suy ngẫm về cuộc đời. Nói chung, quà là được, còn lại tùy duyên! 🐰"],
                  ].map(([icon, b, t]) => (
                    <li key={b} className="flex gap-3 rounded-2xl bg-snow-50 p-3 text-[15px] leading-6">
                      <Icon name={icon} className="mt-0.5 size-5 shrink-0 text-noel-700" />
                      <span>
                        <strong>{b}</strong> {t}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
              <p className="rounded-2xl border-2 border-dashed border-star-400 bg-[#FFF8E6] p-4 text-[15px] leading-6 md:hidden">
                Chúc mọi người có một mùa Noel vui vẻ, bốc trúng quà xịn, tránh xa quà troll và đặc biệt là không ai ra về tay trắng (trừ khi Santa biển thủ)!
              </p>
            </div>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-center gap-2 border-t border-[#E3EAF3] px-6 py-4 md:flex-row-reverse md:justify-between md:px-8">
          <Button icon="gift" onClick={onClose} className="w-full md:w-auto">
            Đã hiểu, vào mở quà thôi
          </Button>
          <p className="text-xs text-muted-600">Xem lại bất cứ lúc nào: menu tài khoản → Thể lệ đổi quà</p>
        </div>
      </div>
    </div>
  );
}
