import { useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import type { MeDto, MeResponse } from "../../../shared/api-types";
import { Icon } from "../components/icons";
import { AvatarUpload, TagChipGroup } from "../components/profile-fields";
import { Garland, NightScene } from "../components/scene";
import { MusicToggle, ROLE_LABEL, useLogout } from "../components/shell";
import { Avatar, Banner, Button, PasswordField, TextArea, TextField } from "../components/ui";
import { api, errorFields, errorMessage } from "../lib/api";
import { qk, useMe } from "../lib/queries";
import { useToast } from "../lib/toast";

/** SCR-007 Hồ sơ cá nhân (FR-005, FR-009) */
export function ProfilePage() {
  const me = useMe().data!.user!;
  const qc = useQueryClient();
  const toast = useToast();
  const logout = useLogout();

  const [displayName, setDisplayName] = useState(me.displayName);
  const [tags, setTags] = useState(me.interestTags);
  const [note, setNote] = useState(me.interestNote);
  const [avatar, setAvatar] = useState<File | null>(null);
  const [pErrors, setPErrors] = useState<Record<string, string>>({});
  const [pBanner, setPBanner] = useState<string | null>(null);
  const [savingP, setSavingP] = useState(false);
  const [showAvatar, setShowAvatar] = useState(false);

  const [pw, setPw] = useState({ currentPassword: "", newPassword: "", newPasswordConfirm: "" });
  const [wErrors, setWErrors] = useState<Record<string, string>>({});
  const [savingW, setSavingW] = useState(false);

  const saveProfile = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!displayName.trim()) errs.displayName = "Hãy nhập tên hiển thị.";
    if (!tags.length) errs.interestTags = "Hãy chọn ít nhất 1 sở thích.";
    setPErrors(errs);
    if (Object.keys(errs).length) return;
    const fd = new FormData();
    fd.set("displayName", displayName.trim());
    fd.set("interestTags", JSON.stringify(tags));
    fd.set("interestNote", note.trim());
    if (avatar) fd.set("avatar", avatar);
    setSavingP(true);
    setPBanner(null);
    try {
      const r = await api<{ user: MeDto }>("/api/profile", { method: "PATCH", form: fd });
      qc.setQueryData<MeResponse>(qk.me, (old) => (old ? { ...old, user: r.user } : old));
      setAvatar(null);
      setShowAvatar(false);
      toast("Đã lưu hồ sơ", { icon: "check" });
    } catch (err) {
      setPErrors(errorFields(err));
      setPBanner(errorMessage(err));
    } finally {
      setSavingP(false);
    }
  };

  const savePassword = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!pw.currentPassword) errs.currentPassword = "Hãy nhập mật khẩu hiện tại.";
    if (pw.newPassword.length < 6) errs.newPassword = "Mật khẩu cần tối thiểu 6 ký tự.";
    if (pw.newPasswordConfirm !== pw.newPassword) errs.newPasswordConfirm = "Mật khẩu nhập lại không khớp.";
    setWErrors(errs);
    if (Object.keys(errs).length) return;
    setSavingW(true);
    try {
      await api("/api/profile/password", { json: pw });
      setPw({ currentPassword: "", newPassword: "", newPasswordConfirm: "" });
      toast("Đã đổi mật khẩu", { icon: "check" });
    } catch (err) {
      const f = errorFields(err);
      setWErrors(Object.keys(f).length ? f : { currentPassword: errorMessage(err) });
    } finally {
      setSavingW(false);
    }
  };

  return (
    <div className="min-h-dvh md:px-6 md:py-10">
      <NightScene className="fixed" />
      <div className="mx-auto md:max-w-[720px] md:overflow-hidden md:rounded-card md:shadow-dialog lg:max-w-[960px]">
        <div className="on-dark relative overflow-hidden bg-night-900 px-5 pt-10 pb-12 md:px-10">
          <Garland />
          <div className="flex items-center gap-2">
            <Link to="/" aria-label="Về Lịch" className="-ml-2 flex size-11 items-center justify-center rounded-xl text-white hover:bg-white/10">
              <Icon name="back" className="size-6" />
            </Link>
            <h1 className="flex-1 text-[24px] font-bold text-white">Hồ sơ</h1>
            <MusicToggle />
          </div>
          <div className="mt-5 flex items-center gap-4">
            <Avatar src={me.avatarUrl} name={me.displayName} size={72} className="border-2 border-white" />
            <div className="min-w-0">
              <p className="truncate text-xl font-bold text-white">{me.displayName}</p>
              <p className="text-[15px] text-muted-dark">
                @{me.username} · {ROLE_LABEL[me.role]}
              </p>
              <button className="mt-1 text-sm font-semibold text-star-400 hover:underline" onClick={() => setShowAvatar((s) => !s)}>
                Đổi ảnh
              </button>
            </div>
          </div>
        </div>

        <div className="relative -mt-7 grid gap-8 rounded-t-[28px] bg-white px-5 pt-7 pb-10 md:px-10 lg:grid-cols-[1fr_340px]">
          <form onSubmit={saveProfile} noValidate className="flex flex-col gap-5">
            <h2 className="text-lg font-bold">Thông tin cá nhân</h2>
            {pBanner && <Banner tone="error">{pBanner}</Banner>}
            {showAvatar && (
              <AvatarUpload
                size={120}
                file={avatar}
                currentUrl={me.avatarUrl}
                name={displayName}
                error={pErrors.avatar}
                onChange={(f, err) => {
                  setAvatar(f);
                  setPErrors((x) => ({ ...x, avatar: err ?? "" }));
                }}
              />
            )}
            <TextField label="Tên hiển thị" value={displayName} onChange={(e) => setDisplayName(e.target.value)} error={pErrors.displayName} maxLength={30} />
            <TextField label="Tên đăng nhập" value={me.username} readOnly helper="Không đổi được" />
            <TagChipGroup value={tags} onChange={setTags} error={pErrors.interestTags || undefined} />
            <TextArea label="Mô tả thêm về sở thích (không bắt buộc)" value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} />
            <Button type="submit" loading={savingP} loadingText="Đang lưu…">
              Lưu thay đổi
            </Button>
          </form>

          <div className="flex flex-col gap-8">
            <form onSubmit={savePassword} noValidate className="flex flex-col gap-5 border-t border-[#E3EAF3] pt-6 lg:border-0 lg:pt-0">
              <h2 className="text-lg font-bold">Đổi mật khẩu</h2>
              <PasswordField label="Mật khẩu hiện tại" autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} error={wErrors.currentPassword} />
              <PasswordField label="Mật khẩu mới" autoComplete="new-password" helper="Tối thiểu 6 ký tự." value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} error={wErrors.newPassword} />
              <PasswordField label="Nhập lại mật khẩu mới" autoComplete="new-password" value={pw.newPasswordConfirm} onChange={(e) => setPw({ ...pw, newPasswordConfirm: e.target.value })} error={wErrors.newPasswordConfirm} />
              <Button type="submit" variant="secondary" loading={savingW} loadingText="Đang đổi…">
                Đổi mật khẩu
              </Button>
            </form>
            <Button variant="ghost" icon="logout" onClick={logout}>
              Đăng xuất
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
