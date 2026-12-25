import { useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router";
import type { MeDto, MeResponse } from "../../../shared/api-types";
import { Garland, Logo, NightScene } from "../components/scene";
import { MusicToggle } from "../components/shell";
import { Banner, Button, Dialog, PasswordField, TextField, cx } from "../components/ui";
import { TILE_MOTIFS } from "../lib/tiles";
import { api, ApiError, errorMessage } from "../lib/api";
import { qk, useMediaQuery, useMe } from "../lib/queries";

function MotifTile({ day, className, style }: { day: number; className?: string; style?: React.CSSProperties }) {
  const m = TILE_MOTIFS[day];
  return (
    <span className={cx("relative block aspect-[64/68] overflow-hidden rounded-tile", className)} style={{ ...m?.style, ...style }} aria-hidden>
      <span className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(/tiles/day-${String(day).padStart(2, "0")}.svg)` }} />
      <span className="absolute top-[5%] left-[9%] font-day text-[26px] leading-none lg:text-[34px]" style={{ color: m?.number }}>
        {day}
      </span>
    </span>
  );
}

function useAfterLogin() {
  const qc = useQueryClient();
  const nav = useNavigate();
  const [params] = useSearchParams();
  return (user: MeDto, welcome?: boolean) => {
    qc.setQueryData<MeResponse>(qk.me, (old) => ({
      noticeVersion: 1,
      signupOpen: true,
      announcementPopupEnabled: false,
      serverNow: new Date().toISOString(),
      exchangeAt: new Date(0).toISOString(), // chưa có dữ liệu phiên → không hiện đếm ngược
      ...old,
      user,
    }));
    qc.removeQueries({ queryKey: qk.calendar });
    const next = params.get("next");
    nav(next && next.startsWith("/") && !next.startsWith("//") ? next : "/", { replace: true, state: welcome ? { welcome: user.displayName } : undefined });
  };
}

// ---------------- SCR-001 Đăng nhập ----------------
export function LoginPage() {
  const after = useAfterLogin();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ msg: string; network: boolean } | null>(null);
  const [forgot, setForgot] = useState(false);
  const signupOpen = useMe().data?.signupOpen ?? true;

  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await api<{ user: MeDto; created: boolean }>("/api/auth/login", { json: { username, password } });
      after(res.user, res.created);
    } catch (err) {
      setPassword("");
      setError({ msg: errorMessage(err), network: err instanceof ApiError && err.isNetwork });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-2">
      {/* Hero */}
      <div className="on-dark relative isolate flex h-[230px] flex-col items-center justify-end overflow-hidden px-5 pb-12 min-[390px]:h-[248px] md:h-auto md:min-h-dvh md:justify-center md:pb-0 lg:min-h-dvh">
        <NightScene ground={false} />
        <div className="absolute top-8 right-4 md:top-6 md:right-6">
          <MusicToggle />
        </div>
        <div className="mb-4 flex items-end gap-2 md:hidden" aria-hidden>
          {[3, 8, 12, 18, 24].map((d, i) => (
            <MotifTile key={d} day={d} className="w-11" style={{ transform: `rotate(${[-8, 4, -3, 6, -5][i]}deg)` }} />
          ))}
        </div>
        <div className="hidden w-full max-w-[520px] grid-cols-5 gap-3 lg:grid" aria-hidden>
          {Array.from({ length: 24 }, (_, i) => (
            <MotifTile key={i} day={i + 1} />
          ))}
          <span className="flex aspect-[64/68] items-center justify-center rounded-tile" style={{ background: "repeating-linear-gradient(90deg, #1E4A8C 0 6px, #F2F6FA 6px 8px)" }}>
            <span className="flex size-3/5 items-center justify-center rounded-full border-2 border-noel-700 bg-white font-day text-3xl text-noel-700">25</span>
          </span>
        </div>
        <div className="text-center lg:mt-10">
          <Logo className="text-[40px] lg:text-[52px]" />
          <p className="mt-2 text-[15px] text-muted-dark">Lịch quà Giáng sinh · 01 → 25/12</p>
        </div>
      </div>

      {/* Form */}
      <div className="relative -mt-7 rounded-t-[28px] bg-white px-5 pt-8 pb-10 md:absolute md:top-1/2 md:left-1/2 md:mt-0 md:w-[480px] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-card md:p-10 md:shadow-dialog lg:static lg:flex lg:w-auto lg:translate-x-0 lg:translate-y-0 lg:items-center lg:justify-center lg:rounded-none lg:shadow-none">
        <form onSubmit={submit} className="mx-auto flex w-full max-w-[400px] flex-col gap-5" noValidate>
          <div>
            <h1 className="text-[26px] font-bold text-ink-900 lg:text-[32px]">Vào chơi</h1>
            <p className="mt-1 text-[15px] text-muted-600">Mỗi ngày một món quà bất ngờ đang chờ bạn.</p>
          </div>
          {error && (
            <Banner tone="error" action={error.network ? { label: "Thử lại", onClick: () => submit() } : undefined}>
              {error.msg}
            </Banner>
          )}
          <TextField label="Tên" helper={signupOpen ? "Không đổi được đâu nhé!" : undefined} autoComplete="username" autoCapitalize="none" value={username} onChange={(e) => setUsername(e.target.value)} maxLength={30} required />
          <div className="flex flex-col gap-2">
            <PasswordField label="Mật khẩu" autoComplete="current-password" helper="Tối thiểu 6 ký tự." value={password} onChange={(e) => setPassword(e.target.value)} required />
            <button type="button" className="self-end rounded-lg px-1 text-sm font-semibold text-noel-700 hover:underline" onClick={() => setForgot(true)}>
              Quên mật khẩu?
            </button>
          </div>
          <Button type="submit" fullWidth loading={loading} loadingText="Đang vào…">
            {signupOpen ? "Đăng nhập / Tạo tài khoản" : "Đăng nhập"}
          </Button>
        </form>
      </div>

      <Dialog open={forgot} onClose={() => setForgot(false)} title="Quên mật khẩu?" footer={<Button onClick={() => setForgot(false)}>Đã hiểu</Button>}>
        <p className="text-[15px] leading-6 text-ink-900">
          Liên hệ ban tổ chức để đặt lại mật khẩu. Ban tổ chức sẽ đặt một mật khẩu tạm và báo trực tiếp cho bạn; sau khi đăng nhập, bạn có thể tự đổi mật khẩu trong Cài đặt tài khoản.
        </p>
      </Dialog>
    </div>
  );
}
