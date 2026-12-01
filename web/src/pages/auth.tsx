import { useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import type { MeDto, MeResponse } from "../../../shared/api-types";
import { TAG_MAX, TAG_MIN } from "../../../shared/tags";
import { AvatarUpload, TagChipGroup } from "../components/profile-fields";
import { Garland, Logo, NightScene } from "../components/scene";
import { MusicToggle } from "../components/shell";
import { Banner, Button, Dialog, PasswordField, TextArea, TextField, cx } from "../components/ui";
import { TILE_MOTIFS } from "../lib/tiles";
import { api, ApiError, errorFields, errorMessage } from "../lib/api";
import { qk, useMediaQuery, useMe } from "../lib/queries";

const USERNAME_RE = /^[a-zA-Z0-9._]{2,30}$/;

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
    qc.setQueryData<MeResponse>(qk.me, (old) => ({ user, noticeVersion: old?.noticeVersion ?? 1 }));
    qc.removeQueries({ queryKey: qk.calendar });
    if (!user.profileComplete) return nav("/onboarding", { replace: true });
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

  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await api<{ user: MeDto }>("/api/auth/login", { json: { username, password } });
      after(res.user);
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
            <h1 className="text-[26px] font-bold text-ink-900 lg:text-[32px]">Đăng nhập</h1>
            <p className="mt-1 text-[15px] text-muted-600">Mỗi ngày một món quà bất ngờ đang chờ bạn.</p>
          </div>
          {error && (
            <Banner tone="error" action={error.network ? { label: "Thử lại", onClick: () => submit() } : undefined}>
              {error.msg}
            </Banner>
          )}
          <TextField label="Tên đăng nhập" autoComplete="username" autoCapitalize="none" value={username} onChange={(e) => setUsername(e.target.value)} required />
          <div className="flex flex-col gap-2">
            <PasswordField label="Mật khẩu" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <button type="button" className="self-end rounded-lg px-1 text-sm font-semibold text-noel-700 hover:underline" onClick={() => setForgot(true)}>
              Quên mật khẩu?
            </button>
          </div>
          <Button type="submit" fullWidth loading={loading} loadingText="Đang đăng nhập…">
            Đăng nhập
          </Button>
          <div className="flex items-center gap-3 text-sm text-muted-600">
            <span className="h-px flex-1 bg-[#E3EAF3]" />
            Chưa có tài khoản?
            <span className="h-px flex-1 bg-[#E3EAF3]" />
          </div>
          <Link
            to="/register"
            className="inline-flex h-[52px] items-center justify-center rounded-btn border-2 border-noel-700 font-bold text-noel-700 hover:bg-chip lg:h-14"
          >
            Tạo tài khoản
          </Link>
        </form>
      </div>

      <Dialog open={forgot} onClose={() => setForgot(false)} title="Quên mật khẩu?" footer={<Button onClick={() => setForgot(false)}>Đã hiểu</Button>}>
        <p className="text-[15px] leading-6 text-ink-900">
          Liên hệ ban tổ chức để đặt lại mật khẩu. Ban tổ chức sẽ đặt một mật khẩu tạm và báo trực tiếp cho bạn; sau khi đăng nhập, bạn có thể tự đổi mật khẩu trong Hồ sơ.
        </p>
      </Dialog>
    </div>
  );
}

// ---------------- Khung chung cho Đăng ký / Hoàn thiện hồ sơ ----------------
function SheetFrame({ title, subtitle, onBack, stepper, children }: { title: string; subtitle?: ReactNode; onBack?: () => void; stepper?: ReactNode; children: ReactNode }) {
  return (
    <div className="min-h-dvh md:flex md:items-start md:justify-center md:px-6 md:py-12">
      <NightScene className="fixed" />
      <div className="md:w-full md:max-w-[720px] md:overflow-hidden md:rounded-card md:shadow-dialog">
        <div className="on-dark relative overflow-hidden bg-night-900 px-5 pt-10 pb-12 md:px-10 md:pt-12">
          <Garland />
          <div className="flex items-center gap-2">
            {onBack && (
              <button onClick={onBack} aria-label="Quay lại" className="-ml-2 flex size-11 items-center justify-center rounded-xl text-white hover:bg-white/10">
                <Icon />
              </button>
            )}
            <h1 className="flex-1 text-[24px] font-bold text-white md:text-[28px]">{title}</h1>
            <MusicToggle />
          </div>
          {subtitle && <p className="mt-2 text-[15px] leading-6 text-muted-dark">{subtitle}</p>}
          {stepper}
        </div>
        <div className="relative -mt-7 rounded-t-[28px] bg-white px-5 pt-7 pb-10 md:px-10">{children}</div>
      </div>
    </div>
  );
}

function Icon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
}

const STEPS = ["Tài khoản", "Ảnh", "Sở thích"];

function Stepper({ step }: { step: number }) {
  return (
    <div className="mt-5">
      <div className="flex gap-2" aria-hidden>
        {STEPS.map((_, i) => (
          <span key={i} className={cx("h-1.5 flex-1 rounded-full", i < step ? "bg-star-400" : i === step ? "bg-white" : "bg-white/25")} />
        ))}
      </div>
      <p className="mt-2 text-sm font-semibold text-muted-dark">
        Bước {step + 1}/3 · {STEPS[step]}
      </p>
    </div>
  );
}

// ---------------- SCR-002 Đăng ký ----------------
export function RegisterPage() {
  const after = useAfterLogin();
  const nav = useNavigate();
  const wide = useMediaQuery("(min-width: 768px)");
  const [step, setStep] = useState(0);
  const [f, setF] = useState({ username: "", password: "", passwordConfirm: "", displayName: "", interestNote: "" });
  const [tags, setTags] = useState<string[]>([]);
  const [avatar, setAvatar] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [loading, setLoading] = useState(false);
  const [leave, setLeave] = useState(false);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((s) => ({ ...s, [k]: e.target.value }));
  const dirty = Object.values(f).some(Boolean) || !!avatar || tags.length > 0;

  const validateAccount = (): Record<string, string> => {
    const e: Record<string, string> = {};
    if (!f.username.trim()) e.username = "Hãy nhập tên đăng nhập.";
    else if (!USERNAME_RE.test(f.username.trim())) e.username = "Tên đăng nhập 2–30 ký tự: chữ không dấu, số, dấu . và _";
    if (f.password.length < 6) e.password = "Mật khẩu cần tối thiểu 6 ký tự.";
    if (f.passwordConfirm !== f.password) e.passwordConfirm = "Mật khẩu nhập lại không khớp.";
    if (!f.displayName.trim()) e.displayName = "Hãy nhập tên hiển thị.";
    else if (f.displayName.trim().length > 30) e.displayName = "Tên hiển thị tối đa 30 ký tự.";
    return e;
  };
  const validateAvatar = (): Record<string, string> => (avatar ? {} : { avatar: errors.avatar && errors.avatar !== "Hãy chọn ảnh đại diện." ? errors.avatar : "Hãy chọn ảnh đại diện." });
  const validateTags = (): Record<string, string> =>
    tags.length < TAG_MIN ? { interestTags: "Hãy chọn ít nhất 1 sở thích." } : tags.length > TAG_MAX ? { interestTags: "Chỉ chọn tối đa 5 sở thích." } : {};

  const checkUsername = async (): Promise<boolean> => {
    setChecking(true);
    try {
      const r = await api<{ valid: boolean; available: boolean }>(`/api/auth/username-available?username=${encodeURIComponent(f.username.trim())}`);
      if (!r.available) {
        setErrors((x) => ({ ...x, username: "Tên đăng nhập đã có người dùng. Hãy chọn tên khác." }));
        return false;
      }
      return true;
    } catch (err) {
      setBanner(errorMessage(err));
      return false;
    } finally {
      setChecking(false);
    }
  };

  const next = async () => {
    setBanner(null);
    if (step === 0) {
      const e = validateAccount();
      setErrors(e);
      if (Object.keys(e).length) return;
      if (!(await checkUsername())) return;
      setStep(1);
    } else if (step === 1) {
      const e = validateAvatar();
      setErrors((x) => ({ ...x, ...e }));
      if (Object.keys(e).length) return;
      setStep(2);
    }
    window.scrollTo({ top: 0 });
  };

  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    setBanner(null);
    const errs = { ...validateAccount(), ...validateAvatar(), ...validateTags() };
    setErrors(errs);
    if (Object.keys(errs).length) {
      if (errs.username || errs.password || errs.passwordConfirm || errs.displayName) setStep(0);
      else if (errs.avatar) setStep(1);
      return;
    }
    const fd = new FormData();
    fd.set("username", f.username.trim());
    fd.set("password", f.password);
    fd.set("passwordConfirm", f.passwordConfirm);
    fd.set("displayName", f.displayName.trim());
    fd.set("interestTags", JSON.stringify(tags));
    fd.set("interestNote", f.interestNote.trim());
    fd.set("avatar", avatar!);
    setLoading(true);
    try {
      const res = await api<{ user: MeDto }>("/api/auth/register", { form: fd });
      after(res.user, true);
    } catch (err) {
      const fields = errorFields(err);
      setErrors(fields);
      if (fields.username || fields.password || fields.passwordConfirm || fields.displayName) setStep(0);
      else if (fields.avatar) setStep(1);
      if (!Object.keys(fields).length) setBanner(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const back = () => {
    if (step > 0 && !wide) setStep(step - 1);
    else if (dirty) setLeave(true);
    else nav("/login");
  };

  const accountSection = (
    <div className="flex flex-col gap-5">
      <TextField
        label="Tên đăng nhập"
        helper="2–30 ký tự: chữ không dấu, số, dấu . và _"
        autoComplete="username"
        autoCapitalize="none"
        value={f.username}
        onChange={set("username")}
        error={errors.username}
        maxLength={30}
      />
      <PasswordField label="Mật khẩu" helper="Tối thiểu 6 ký tự." autoComplete="new-password" value={f.password} onChange={set("password")} error={errors.password} />
      <PasswordField label="Nhập lại mật khẩu" autoComplete="new-password" value={f.passwordConfirm} onChange={set("passwordConfirm")} error={errors.passwordConfirm} />
      <TextField label="Tên hiển thị" helper="Tên mọi người sẽ thấy" value={f.displayName} onChange={set("displayName")} error={errors.displayName} maxLength={30} />
    </div>
  );
  const avatarSection = (
    <AvatarUpload
      file={avatar}
      name={f.displayName}
      error={errors.avatar}
      onChange={(file, err) => {
        setAvatar(file);
        setErrors((x) => {
          const { avatar: _a, ...rest } = x;
          return err ? { ...rest, avatar: err } : rest;
        });
      }}
    />
  );
  const tagSection = (
    <div className="flex flex-col gap-5">
      <TagChipGroup value={tags} onChange={(v) => { setTags(v); setErrors((x) => ({ ...x, interestTags: "" })); }} error={errors.interestTags || undefined} />
      <TextArea label="Mô tả thêm về sở thích (không bắt buộc)" value={f.interestNote} onChange={set("interestNote")} maxLength={200} placeholder="VD: thích cà phê sữa, mê mèo…" />
    </div>
  );

  return (
    <SheetFrame title="Tạo tài khoản" onBack={back} stepper={wide ? undefined : <Stepper step={step} />} subtitle={wide ? "Chỉ mất 1 phút: tài khoản, ảnh đại diện và sở thích." : undefined}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-6">
        {banner && <Banner tone="error">{banner}</Banner>}
        {wide ? (
          <>
            <Section n={1} title="Tài khoản">{accountSection}</Section>
            <Section n={2} title="Ảnh đại diện">{avatarSection}</Section>
            <Section n={3} title="Sở thích">{tagSection}</Section>
            <div className="flex flex-col-reverse gap-3 md:flex-row md:justify-between">
              <Link to="/login" className="self-center text-[15px] font-semibold text-noel-700 hover:underline">
                Đã có tài khoản? Đăng nhập
              </Link>
              <Button type="submit" loading={loading} loadingText="Đang tạo tài khoản…">
                Tạo tài khoản
              </Button>
            </div>
          </>
        ) : (
          <>
            {step === 0 && accountSection}
            {step === 1 && avatarSection}
            {step === 2 && tagSection}
            {step < 2 ? (
              <Button type="button" fullWidth onClick={next} loading={checking}>
                Tiếp tục
              </Button>
            ) : (
              <Button type="submit" fullWidth loading={loading} loadingText="Đang tạo tài khoản…">
                Tạo tài khoản
              </Button>
            )}
            {step > 0 ? (
              <Button type="button" variant="ghost" size="md" onClick={() => setStep(step - 1)}>
                Quay lại
              </Button>
            ) : (
              <Link to="/login" className="self-center py-2 text-[15px] font-semibold text-noel-700 hover:underline">
                Đã có tài khoản? Đăng nhập
              </Link>
            )}
          </>
        )}
      </form>
      <Dialog
        open={leave}
        onClose={() => setLeave(false)}
        title="Rời trang đăng ký?"
        footer={
          <>
            <Button variant="secondary" size="md" onClick={() => setLeave(false)}>
              Ở lại
            </Button>
            <Button size="md" onClick={() => nav("/login")}>
              Rời trang
            </Button>
          </>
        }
      >
        <p className="text-[15px]">Thông tin bạn đã nhập sẽ không được lưu.</p>
      </Dialog>
    </SheetFrame>
  );
}

function Section({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 border-b border-[#E3EAF3] pb-6">
      <h2 className="flex items-center gap-3 text-lg font-bold text-ink-900">
        <span className="flex size-8 items-center justify-center rounded-full bg-noel-700 text-sm text-white">{n}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

// ---------------- SCR-003 Hoàn thiện hồ sơ lần đầu ----------------
export function OnboardingPage() {
  const after = useAfterLogin();
  const { data } = useMe();
  const me = data?.user;
  const [displayName, setDisplayName] = useState(me?.displayName ?? "");
  const [note, setNote] = useState(me?.interestNote ?? "");
  const [tags, setTags] = useState<string[]>(me?.interestTags ?? []);
  const [avatar, setAvatar] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!displayName.trim()) errs.displayName = "Hãy nhập tên hiển thị.";
    if (!avatar && !me?.avatarUrl) errs.avatar = errors.avatar || "Hãy chọn ảnh đại diện.";
    if (!tags.length) errs.interestTags = "Hãy chọn ít nhất 1 sở thích.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const fd = new FormData();
    fd.set("displayName", displayName.trim());
    fd.set("interestTags", JSON.stringify(tags));
    fd.set("interestNote", note.trim());
    if (avatar) fd.set("avatar", avatar);
    setLoading(true);
    setBanner(null);
    try {
      const res = await api<{ user: MeDto }>("/api/auth/onboarding", { form: fd });
      after(res.user, true);
    } catch (err) {
      setErrors(errorFields(err));
      setBanner(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SheetFrame title="Hoàn thiện hồ sơ" subtitle="Chào Super Admin! Như mọi người, bạn cần tên, ảnh và sở thích trước khi bắt đầu.">
      <form onSubmit={submit} noValidate className="flex flex-col gap-6">
        {banner && <Banner tone="error">{banner}</Banner>}
        <TextField label="Tên hiển thị" helper="Tên mọi người sẽ thấy" value={displayName} onChange={(e) => setDisplayName(e.target.value)} error={errors.displayName} maxLength={30} />
        <div className="flex flex-col gap-2">
          <span className="text-[15px] font-semibold">Ảnh đại diện</span>
          <AvatarUpload
            size={120}
            file={avatar}
            currentUrl={me?.avatarUrl}
            name={displayName}
            error={errors.avatar}
            onChange={(file, err) => {
              setAvatar(file);
              setErrors((x) => ({ ...x, avatar: err ?? "" }));
            }}
          />
        </div>
        <TagChipGroup value={tags} onChange={setTags} error={errors.interestTags || undefined} />
        <TextArea label="Mô tả thêm về sở thích (không bắt buộc)" value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} />
        <Button type="submit" fullWidth loading={loading} loadingText="Đang lưu…">
          Lưu và vào Lịch
        </Button>
      </form>
    </SheetFrame>
  );
}

