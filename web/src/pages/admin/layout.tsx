import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import type { MeDto } from "../../../../shared/api-types";
import { Icon, type IconName } from "../../components/icons";
import { Logo } from "../../components/scene";
import { MusicToggle, ROLE_LABEL } from "../../components/shell";
import { Avatar, cx } from "../../components/ui";
import { useMusic } from "../../lib/music";
import { useMe } from "../../lib/queries";

const NAV: { to: string; label: string; icon: IconName; sa?: boolean }[] = [
  { to: "/admin/gifts", label: "Kho quà", icon: "box" },
  { to: "/admin/answers", label: "Câu trả lời", icon: "message" },
  { to: "/admin/expenses", label: "Chi phí", icon: "wallet" },
  { to: "/admin/exchange", label: "Đổi quà", icon: "gift" },
  { to: "/admin/winners", label: "Ai trúng quà gì", icon: "trophy", sa: true },
  { to: "/admin/users", label: "Người dùng", icon: "users", sa: true },
  { to: "/admin/settings", label: "Cài đặt", icon: "settings", sa: true },
];

function NavItem({ to, label, icon, onClick }: { to: string; label: string; icon: IconName; onClick?: () => void }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        cx(
          "flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] font-semibold transition-colors",
          isActive ? "bg-noel-700 text-white" : "text-ink-900 hover:bg-chip",
        )
      }
    >
      <Icon name={icon} className="size-5" />
      {label}
    </NavLink>
  );
}

function MusicRow() {
  const m = useMusic();
  if (!m.available) return null;
  return (
    <button onClick={m.toggle} role="switch" aria-checked={m.enabled} className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-3 text-[15px] font-semibold text-ink-900 hover:bg-chip">
      <span className="flex items-center gap-3">
        <Icon name={m.enabled ? "music" : "music-off"} className="size-5 text-noel-700" />
        Nhạc nền
      </span>
      <span className={cx("relative h-6 w-11 rounded-full transition-colors", m.enabled ? "bg-noel-700" : "bg-line-400")}>
        <span className={cx("absolute top-0.5 size-5 rounded-full bg-white transition-transform", m.enabled ? "translate-x-5" : "translate-x-0.5")} />
      </span>
    </button>
  );
}

function SidebarBody({ me, onNavigate }: { me: MeDto; onNavigate?: () => void }) {
  const sa = me.role === "super_admin";
  return (
    <div className="flex h-full flex-col gap-2 p-4">
      <Link to="/admin/gifts" className="mb-4 px-2" onClick={onNavigate}>
        <Logo onDark={false} className="text-[30px]" />
        <span className="mt-1 block text-sm font-semibold text-muted-600">Quản trị</span>
      </Link>
      <nav className="flex flex-col gap-1" aria-label="Quản trị">
        {NAV.filter((n) => !n.sa).map((n) => (
          <NavItem key={n.to} {...n} onClick={onNavigate} />
        ))}
        {sa && (
          <>
            <p className="mt-4 mb-1 px-3 text-xs font-bold tracking-wider text-muted-600">CHỈ SUPER ADMIN</p>
            {NAV.filter((n) => n.sa).map((n) => (
              <NavItem key={n.to} {...n} onClick={onNavigate} />
            ))}
          </>
        )}
      </nav>
      <div className="mt-auto flex flex-col gap-1 border-t border-[#E3EAF3] pt-3">
        <MusicRow />
        <Link to="/" className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] font-semibold text-noel-700 hover:bg-chip" onClick={onNavigate}>
          <Icon name="back" className="size-5" />
          Về Lịch
        </Link>
        <div className="mt-2 flex items-center gap-3 rounded-2xl bg-snow-50 p-3">
          <Avatar src={me.avatarUrl} name={me.displayName} size={40} />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">{me.displayName}</p>
            <p className="text-xs text-muted-600">{ROLE_LABEL[me.role]}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/** AdminShell – sidebar 260 (≥ 1280) / thanh trên + drawer (< 1280) */
export function AdminLayout() {
  const me = useMe().data!.user!;
  const [drawer, setDrawer] = useState(false);
  const loc = useLocation();
  useEffect(() => setDrawer(false), [loc.pathname]);
  return (
    <div className="min-h-dvh bg-snow-50">
      <aside className="fixed inset-y-0 left-0 hidden w-[260px] border-r border-[#E3EAF3] bg-white xl:block">
        <SidebarBody me={me} />
      </aside>
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#E3EAF3] bg-white px-3 xl:hidden">
        <button onClick={() => setDrawer(true)} aria-label="Mở menu quản trị" className="flex size-11 items-center justify-center rounded-xl text-noel-700 hover:bg-chip">
          <Icon name="menu" className="size-6" />
        </button>
        <Logo onDark={false} className="text-[24px]" />
        <MusicToggle surface="light" size={40} />
      </header>
      {drawer && (
        <div className="fixed inset-0 z-50 xl:hidden">
          <div className="anim-fade absolute inset-0 bg-[rgba(10,22,42,.5)]" onClick={() => setDrawer(false)} />
          <div className="anim-rise absolute inset-y-0 left-0 w-[280px] bg-white shadow-dialog">
            <SidebarBody me={me} onNavigate={() => setDrawer(false)} />
          </div>
        </div>
      )}
      <main className="px-4 py-6 md:px-8 md:py-8 xl:ml-[260px] xl:px-12 xl:py-10">
        <Outlet />
      </main>
    </div>
  );
}

export function PageHeader({ title, desc, action }: { title: string; desc?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="text-[26px] leading-tight font-bold text-ink-900 md:text-[28px]">{title}</h1>
        {desc && <p className="mt-1 text-[15px] text-muted-600">{desc}</p>}
      </div>
      {action}
    </div>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("rounded-[20px] bg-white shadow-card", className)}>{children}</div>;
}

export function Th({ children, className }: { children?: ReactNode; className?: string }) {
  return <th className={cx("px-4 py-3 text-left text-xs font-semibold tracking-wide whitespace-nowrap text-muted-600 uppercase", className)}>{children}</th>;
}

export function Td({ children, className }: { children?: ReactNode; className?: string }) {
  return <td className={cx("px-4 py-3 align-middle text-sm text-ink-900", className)}>{children}</td>;
}

export function FilterTabs<T extends string>({ value, onChange, tabs }: { value: T; onChange: (v: T) => void; tabs: { value: T; label: string; count?: number }[] }) {
  return (
    <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0" role="tablist">
      {tabs.map((t) => (
        <button
          key={t.value}
          role="tab"
          aria-selected={value === t.value}
          onClick={() => onChange(t.value)}
          className={cx(
            "inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors",
            value === t.value ? "bg-noel-700 text-white" : "bg-white text-ink-900 ring-1 ring-[#D5DFEB] hover:bg-chip",
          )}
        >
          {t.label}
          {t.count != null && <span className={cx("rounded-full px-1.5 text-xs", value === t.value ? "bg-white/20" : "bg-chip")}>{t.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <label className="relative block w-full md:w-[320px]">
      <span className="sr-only">{placeholder}</span>
      <Icon name="search" className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted-600" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-11 w-full rounded-input border border-line-400 bg-white pr-3 pl-11 text-[15px] outline-none focus:border-2 focus:border-noel-700"
      />
    </label>
  );
}

export function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cx(
        "inline-flex h-10 items-center gap-1.5 rounded-full border px-3.5 text-sm font-semibold",
        on ? "border-noel-700 bg-noel-700 text-white" : "border-line-400 bg-white text-ink-900 hover:bg-chip",
      )}
    >
      {on && <Icon name="check" className="size-4" strokeWidth={2.6} />}
      {children}
    </button>
  );
}

export function fmtDateTime(iso: string) {
  const d = new Date(new Date(iso).getTime() + 7 * 3600_000);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getUTCDate())}/${p(d.getUTCMonth() + 1)} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`;
}
