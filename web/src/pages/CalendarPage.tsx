import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router";
import type { CalendarDto, CalendarTileDto, DayOpensResponse, MeResponse, OpenDto, OpenResponse } from "../../../shared/api-types";
import { ddmm, vnLongDate, vnParts, VN_OFFSET_MS } from "../../../shared/calendar";
import { ANNOUNCEMENTS, type Announcement } from "../announcements";
import { canShowAnnouncement, markSeen, pickAnnouncement, readSeen } from "../announcements/select";
import { visit } from "../announcements/visit";
import { AnnouncementModal } from "../components/announcement";
import { CalendarTile, Countdown } from "../components/calendar";
import { ExchangeNumberButton, ExchangeNumberModal } from "../components/exchange-number";
import { GiftCard, GiftOverlay } from "../components/gift";
import { HeirDialog } from "../components/heir";
import { Icon } from "../components/icons";
import { NightScene } from "../components/scene";
import { AppHeader, MobileTabs, NoticePopup } from "../components/shell";
import { StreakCard, StreakChip, StreakDialog } from "../components/streak";
import { WinnerTicker } from "../components/ticker";
import { isWeekend } from "../../../shared/streak";
import type { MyExchangeDto } from "../../../shared/exchange";
import type { HeirSeenResponse } from "../../../shared/heir";
import { Banner, Button, cx, Dialog, IconButton, Skeleton, Spinner, useModalBehavior } from "../components/ui";
import { api, ApiError, errorMessage } from "../lib/api";
import { qk, useCalendar, useHeir, useMe, useMyExchange, useReducedMotion, useTick } from "../lib/queries";
import { useToast } from "../lib/toast";

/**
 * Lớp phủ SCR-005 (vừa mở) / SCR-006 (xem lại).
 * Mỗi ngày có thể có nhiều quà (CHG-022): `opens` theo thứ tự lượt, `index` là quà đang hiện.
 */
type Overlay = {
  day: number;
  mode: "open" | "view";
  animating: boolean;
  opens: OpenDto[];
  index: number;
  error: string | null;
  loading: boolean;
  /** CHG-030: lớp phủ mở bù cuối tuần ngày 25/12 */
  makeup?: boolean;
};

/** CTA "Mở quà" theo lượt còn lại hôm nay (SCR-004 – CHG-022) */
function todayCta(d: CalendarDto): { label: string; canOpen: boolean } {
  const base = d.drawLimitToday - d.bonusDrawsToday;
  if (d.drawsUsedToday === 0) return { label: "Mở quà hôm nay", canOpen: true };
  if (d.drawsLeftToday > 0 && d.drawsUsedToday < base) return { label: `Mở tiếp · còn ${d.drawsLeftToday} lượt`, canOpen: true };
  if (d.drawsLeftToday > 0) return { label: "Mở thêm 1 quà · lượt thưởng", canOpen: true };
  return { label: "Xem lại quà hôm nay", canOpen: false };
}

/** Banner mở bù trên lưới ngày 25/12 – chỉ người đủ chuỗi (CHG-030, Q-30.8) */
function MakeupBanner({ makeup }: { makeup: NonNullable<CalendarDto["makeup"]> }) {
  if (makeup.status === "none" || makeup.status === "closed") return null;
  const n = makeup.days.length;
  const left = makeup.days.filter((d) => !d.opened).length;
  const list = makeup.days.map((d) => d.date.slice(8, 10)).join(", ");
  if (n === 0)
    return (
      <Banner tone="success">
        <b>Siêng quá!</b> Bạn giữ đủ chuỗi và không lỡ ngày cuối tuần nào – không có quà cần mở bù.
      </Banner>
    );
  if (makeup.status === "wait")
    return (
      <Banner tone="info">
        <b>Bạn giữ đủ chuỗi chăm chỉ!</b> Đúng 15:15 hôm nay mở bù {n} quà cuối tuần đã lỡ ({list}/12).
      </Banner>
    );
  if (left > 0)
    return (
      <Banner tone="warn">
        <b>Đến giờ mở bù rồi!</b> Còn {left} quà cuối tuần – bấm ô viền vàng hoặc nút "Mở bù", trước 23:59 hôm nay.
      </Banner>
    );
  return (
    <Banner tone="success">
      <b>Đã mở bù đủ {n} quà cuối tuần.</b> Giáng sinh an lành!
    </Banner>
  );
}

/** Câu "Đã lỡ" theo ngữ cảnh mở bù (CHG-030, DLG-002) */
function missedText(t: CalendarTileDto, d: CalendarDto | undefined): string {
  const base = `Đã lỡ – ô ${ddmm(t.date)} không mở bù được`;
  const st = d?.streak;
  if (!d || !st) return base;
  const year = d.eventYear;
  const weekend = isWeekend(year, t.day) && t.day <= 20;
  const xmas = d.today === `${year}-12-25`;
  if (!xmas && d.today < `${year}-12-25` && weekend && st.status !== "broken")
    return `Đã lỡ – giữ chuỗi chăm chỉ 14 → 24/12 để mở bù ô ${ddmm(t.date)} vào ngày 25/12.`;
  if (xmas && weekend && st.status !== "complete") return `Đã lỡ – ô ${ddmm(t.date)} không mở bù được: chưa đủ chuỗi chăm chỉ 14 → 24/12.`;
  if (xmas && !weekend && st.status === "complete") return "Đã lỡ – chỉ thứ Bảy, Chủ nhật mới được mở bù.";
  return base;
}

export function CalendarPage() {
  const me = useMe().data!.user!;
  const noticeVersion = useMe().data!.noticeVersion;
  const popupEnabled = useMe().data!.announcementPopupEnabled === true;
  const cal = useCalendar();
  const qc = useQueryClient();
  const toast = useToast();
  const reduced = useReducedMotion();
  const location = useLocation();
  const nav = useNavigate();
  const [params, setParams] = useSearchParams();
  const [overlay, setOverlay] = useState<Overlay | null>(null);
  const [christmasOpen, setChristmasOpen] = useState(false);
  const [notice, setNotice] = useState(false); // POP-001 tự hiện ở Root khi mở web; ở đây chỉ mở lại từ menu
  const [announcement, setAnnouncement] = useState<Announcement | null>(null); // POP-002 (CHG-028)
  const [streakDlg, setStreakDlg] = useState(false); // DLG-012 (CHG-030)
  const streakToast = useRef<string | null>(null); // hiện sau khi đóng thẻ quà
  const [numberOpen, setNumberOpen] = useState(false); // POP-004 (CHG-037)
  const [ackSaving, setAckSaving] = useState(false);
  const exchange = useMyExchange(me.id);
  const myNumber = exchange.data?.visible && exchange.data.number != null ? { ...exchange.data, number: exchange.data.number } : null;
  const needsNumberPopup = !!myNumber && !myNumber.acknowledged;
  const [heirOpen, setHeirOpen] = useState(false); // POP-005 (CHG-038)
  const heir = useHeir(me.id);
  const needsHeirPopup = !!heir.data?.pending;
  const tileRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const ctaRef = useRef<HTMLButtonElement>(null);
  useTick(1000);

  const data = cal.data;
  const offset = data ? Date.parse(data.serverNow) - cal.dataUpdatedAt : 0;
  const serverNow = useCallback(() => new Date(Date.now() + offset), [offset]);

  // Toast chào mừng sau đăng ký / hoàn thiện hồ sơ
  useEffect(() => {
    const st = location.state as { welcome?: string } | null;
    if (st?.welcome) {
      toast(`Chào mừng ${st.welcome}!`, { icon: "gift" });
      nav(location.pathname + location.search, { replace: true, state: null });
    }
  }, [location, nav, toast]);

  // Qua 00:00 (giờ VN): tự làm mới lịch
  useEffect(() => {
    if (!data) return;
    const n = serverNow();
    const p = vnParts(n);
    const nextMidnight = Date.UTC(p.year, p.month - 1, p.day + 1) - VN_OFFSET_MS;
    const ms = nextMidnight - n.getTime() + 500;
    const t = setTimeout(async () => {
      await qc.invalidateQueries({ queryKey: qk.calendar });
      toast("Đã sang ngày mới – mở quà hôm nay nhé!", { icon: "gift" });
    }, Math.min(ms, 2 ** 31 - 1));
    return () => clearTimeout(t);
  }, [data, serverNow, qc, toast]);

  const dayParam = Number(params.get("day") ?? 0);

  // Deep link /?day=08 → xem lại quà đã mở (mọi lượt của ngày đó)
  useEffect(() => {
    if (!data || !dayParam) return;
    if (overlay?.day === dayParam) return;
    const tile = data.tiles[dayParam - 1];
    if (!tile || !(tile.state === "opened" || tile.state === "today_opened")) {
      setParams({}, { replace: true });
      return;
    }
    setOverlay({ day: dayParam, mode: "view", animating: false, opens: [], index: 0, error: null, loading: true });
    api<DayOpensResponse>(`/api/calendar/days/${dayParam}`)
      .then((r) => setOverlay((o) => (o && o.day === dayParam ? { ...o, opens: r.opens, index: 0, loading: false } : o)))
      .catch((e) => setOverlay((o) => (o && o.day === dayParam ? { ...o, error: errorMessage(e), loading: false } : o)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, dayParam]);

  // POP-002: 600 ms sau khi lịch tải xong, nếu không có lớp phủ nào khác (BR-051, BR-052). Mọi thay đổi trong lúc chờ → tính lại.
  const today = data?.today;
  const giftOverlayOpen = !!overlay || dayParam > 0;
  useEffect(() => {
    // CHG-037: chờ biết số quà đã; POP-004 được ưu tiên trên POP-002 / POP-003
    if (!today || announcement || exchange.isPending || needsNumberPopup || heir.isPending || needsHeirPopup || heirOpen) return;
    const ctx = () => ({
      enabled: popupEnabled,
      signedIn: true,
      calendarLoaded: true,
      noticeShownThisVisit: visit.noticeShown || notice,
      giftOverlayOpen,
      christmasDialogOpen: christmasOpen,
      deepLink: visit.deepLink,
      alreadyShownThisVisit: visit.announcementShown,
    });
    if (!canShowAnnouncement(ctx())) return;
    const t = setTimeout(() => {
      if (!canShowAnnouncement(ctx())) return;
      const next = pickAnnouncement(ANNOUNCEMENTS, today, readSeen(me.id));
      if (!next) return;
      visit.announcementShown = true;
      setAnnouncement(next);
    }, 600);
    return () => clearTimeout(t);
  }, [today, popupEnabled, notice, giftOverlayOpen, christmasOpen, announcement, me.id, exchange.isPending, needsNumberPopup, heir.isPending, needsHeirPopup, heirOpen]);

  // POP-004 (CHG-037): đã phát số, chưa bấm "Đã ghi số" → hiện 600 ms sau khi lịch tải. Nhường như POP-002 (và DLG-012),
  // nhưng không phụ thuộc ANNOUNCEMENT_POPUP_ENABLED. Đã hiện thì lượt vào này không hiện POP-002 nữa
  useEffect(() => {
    if (!today || !needsNumberPopup || numberOpen || announcement) return;
    const ctx = () => ({
      enabled: true,
      signedIn: true,
      calendarLoaded: true,
      noticeShownThisVisit: visit.noticeShown || notice,
      giftOverlayOpen,
      christmasDialogOpen: christmasOpen || streakDlg,
      deepLink: visit.deepLink,
      alreadyShownThisVisit: visit.announcementShown,
    });
    if (!canShowAnnouncement(ctx())) return;
    const t = setTimeout(() => {
      if (!canShowAnnouncement(ctx())) return;
      visit.announcementShown = true;
      setNumberOpen(true);
    }, 600);
    return () => clearTimeout(t);
  }, [today, needsNumberPopup, numberOpen, announcement, notice, giftOverlayOpen, christmasOpen, streakDlg]);

  // POP-005 (CHG-038): nhường POP-001, POP-004 và các lớp phủ; đứng trước POP-002. Máy chủ ghi "đã xem"
  // ngay trước khi hiện nên mỗi tài khoản chỉ thấy đúng 1 lần
  useEffect(() => {
    if (!today || !needsHeirPopup || announcement || numberOpen || exchange.isPending || needsNumberPopup) return;
    const ctx = () => ({
      enabled: true,
      signedIn: true,
      calendarLoaded: true,
      noticeShownThisVisit: visit.noticeShown || notice,
      giftOverlayOpen,
      christmasDialogOpen: christmasOpen || streakDlg,
      deepLink: visit.deepLink,
      alreadyShownThisVisit: visit.announcementShown,
    });
    if (!canShowAnnouncement(ctx())) return;
    const t = setTimeout(async () => {
      if (!canShowAnnouncement(ctx())) return;
      visit.announcementShown = true;
      try {
        const r = await api<HeirSeenResponse>("/api/me/heir/seen", { method: "POST" });
        if (r.show) setHeirOpen(true);
        qc.setQueryData(qk.heir(me.id), { pending: false });
      } catch {
        visit.announcementShown = false; // chưa ghi được – lần sau hiện lại
      }
    }, 600);
    return () => clearTimeout(t);
  }, [today, needsHeirPopup, announcement, numberOpen, exchange.isPending, needsNumberPopup, notice, giftOverlayOpen, christmasOpen, streakDlg, me.id, qc]);

  const openNumber = () => {
    visit.announcementShown = true;
    setNumberOpen(true);
  };

  /** "Đã ghi số": ghi ở máy chủ (đồng bộ mọi thiết bị), không tự hiện nữa */
  const ackNumber = async () => {
    setAckSaving(true);
    try {
      const r = await api<MyExchangeDto>("/api/me/exchange/ack", { method: "POST" });
      qc.setQueryData(qk.myExchange(me.id), r);
      setNumberOpen(false);
    } catch (e) {
      toast(errorMessage(e), { icon: "info" });
    } finally {
      setAckSaving(false);
    }
  };

  // Mọi cách đóng đều ghi "đã xem" (BR-053); nút chính ở trang cuối có đích thì chuyển trang
  const closeAnnouncement = (to?: string) => {
    if (announcement) markSeen(me.id, announcement.id);
    setAnnouncement(null);
    if (to) nav(to);
  };

  /** Ghi kết quả mở quà vào bộ nhớ đệm của lịch để ô và CTA cập nhật ngay */
  const applyOpened = (r: OpenResponse) => {
    qc.setQueryData<CalendarDto>(qk.calendar, (old) => {
      if (!old) return old;
      const isToday = r.open.date === old.today;
      return {
        ...old,
        ...(isToday
          ? {
              todayOpened: true,
              drawLimitToday: r.drawLimitToday,
              drawsUsedToday: r.drawsUsedToday,
              drawsLeftToday: r.drawsLeftToday,
            }
          : {}),
        ...(r.open.isMakeup && old.makeup
          ? { makeup: { ...old.makeup, days: old.makeup.days.map((d) => (d.date === r.open.date ? { ...d, opened: true } : d)) } }
          : {}),
        tiles: old.tiles.map((t) =>
          t.day === r.open.day
            ? {
                ...t,
                ...(r.open.isMakeup ? { makeup: "done" as const } : {}),
                state: isToday ? "today_opened" : "opened",
                giftType: t.giftType ?? r.open.gift.type,
                ...(r.drawsUsedToday >= 2 ? { draws: r.drawsUsedToday } : {}),
              }
            : t,
        ),
      };
    });
    qc.invalidateQueries({ queryKey: qk.calendar }); // đồng bộ số lượt / kho với máy chủ
    qc.invalidateQueries({ queryKey: qk.ticker }); // GL-05: đổi sang câu chúc mừng / trêu theo quà vừa mở
    qc.invalidateQueries({ queryKey: qk.myGifts }); // huy hiệu giỏ quà trên header
  };

  /** Mở 1 lượt (lượt kế tiếp của hôm nay). `more` = bấm "Mở tiếp" ngay trên thẻ quà */
  const openDraw = async (day: number, more = false) => {
    const isToday = data?.today === data?.tiles[day - 1]?.date;
    // Xin đúng lượt kế tiếp → bấm đúp / 2 tab không tiêu thêm lượt (idempotent theo lượt)
    const drawNo = isToday && data ? data.drawsUsedToday + 1 : undefined;
    setOverlay((o) =>
      more && o
        ? { ...o, mode: "open", animating: !reduced, loading: true, error: null }
        : { day, mode: "open", animating: !reduced, opens: [], index: 0, error: null, loading: true },
    );
    try {
      const r = await api<OpenResponse>("/api/calendar/open", { json: drawNo ? { day, drawNo } : { day } });
      setOverlay((o) => {
        if (!o) return o;
        const opens = [...o.opens.filter((x) => x.drawNo !== r.open.drawNo), r.open].sort((a, b) => a.drawNo - b.drawNo);
        // Cập nhật tổng lượt trên các thẻ đã có (VD vừa nhận thêm lượt thưởng)
        const synced = opens.map((x) => ({ ...x, drawsTotal: Math.max(x.drawsTotal, r.drawLimitToday, opens.length) }));
        return {
          ...o,
          mode: "open",
          opens: synced,
          index: synced.findIndex((x) => x.drawNo === r.open.drawNo),
          loading: false,
          animating: r.alreadyOpened ? false : o.animating,
        };
      });
      setParams({ day: String(day).padStart(2, "0") }, { replace: true });
      // CHG-030: lượt đầu của một ngày bắt buộc → toast tiến độ chuỗi khi đóng thẻ
      const st = data?.streak;
      if (st && !r.alreadyOpened && st.status !== "broken" && st.days.some((x) => x.date === r.open.date && x.state === "today")) {
        const n = st.done + 1;
        streakToast.current = n >= st.required ? `Đủ chuỗi chăm chỉ ${st.required}/${st.required}! Hẹn 15:15 ngày 25/12 mở bù quà cuối tuần.` : `Chuỗi chăm chỉ ${n}/${st.required} – giữ vững nhé!`;
      }
      applyOpened(r);
    } catch (e) {
      if (e instanceof ApiError && e.code === "DAILY_LIMIT_REACHED") {
        // Hết lượt (VD mở ở tab khác): báo nhẹ và làm mới trạng thái ô
        toast(e.message, { icon: "info" });
        qc.invalidateQueries({ queryKey: qk.calendar });
        setOverlay((o) => (o && o.opens.length > 0 ? { ...o, loading: false, animating: false, error: null } : null));
        return;
      }
      if (more) {
        toast(errorMessage(e), { icon: "info" });
        setOverlay((o) => (o ? { ...o, loading: false, animating: false, error: null } : o));
        return;
      }
      setOverlay((o) => (o ? { ...o, loading: false, animating: false, error: errorMessage(e) } : o));
    }
  };

  /** CHG-030: mở bù 1 ngày cuối tuần đã lỡ (25/12, 15:15 → 23:59) */
  const openMakeup = async (day: number, more = false) => {
    setOverlay((o) =>
      more && o
        ? { ...o, day, mode: "open", animating: !reduced, loading: true, error: null, makeup: true }
        : { day, mode: "open", animating: !reduced, opens: [], index: 0, error: null, loading: true, makeup: true },
    );
    try {
      const r = await api<OpenResponse>("/api/calendar/makeup", { json: { day } });
      setOverlay((o) => (o ? { ...o, day, opens: [r.open], index: 0, loading: false, animating: r.alreadyOpened ? false : o.animating } : o));
      applyOpened(r);
    } catch (e) {
      qc.invalidateQueries({ queryKey: qk.calendar });
      setOverlay((o) => (o ? { ...o, loading: false, animating: false, error: e instanceof ApiError && e.isNetwork ? errorMessage(e) : "Không mở được quà mở bù. Quà chưa được tạo, bạn có thể thử lại." } : o));
    }
  };
  const makeupLeft = data?.makeup?.status === "open" ? data.makeup.days.filter((d) => !d.opened) : [];
  const isXmas = !!data && Number(data.today.slice(8, 10)) === 25 && data.today.slice(5, 7) === "12";
  // Thẻ / chip chuỗi: tới hết 24/12; 25/12 chỉ cho người đủ chuỗi có ngày lỡ (chip mở bù)
  const showStreak = !!data?.streak && data.phase !== "ended" && (!isXmas || (data.makeup?.status !== "none" && (data.makeup?.days.length ?? 0) > 0));

  const onTile = (t: CalendarTileDto) => {
    if (t.makeup === "ready") return openMakeup(t.day);
    if (t.makeup === "wait") return toast("Mở bù lúc 15:15 hôm nay – quay lại nhé!", { icon: "clock" });
    switch (t.state) {
      case "today":
        return openDraw(t.day);
      case "today_opened":
      case "opened":
        return setParams({ day: String(t.day).padStart(2, "0") });
      case "locked":
        return toast(data?.startDay == null ? "Lịch sắp bắt đầu – ban tổ chức đang chuẩn bị quà." : `Mở vào ngày ${ddmm(t.date)} – quay lại nhé!`, { icon: "lock" });
      case "missed":
        return toast(missedText(t, data), { icon: "info" });
      case "christmas":
        return setChristmasOpen(true);
      default:
        return;
    }
  };

  const closeOverlay = () => {
    const day = overlay?.day;
    setOverlay(null);
    if (streakToast.current) {
      const m = streakToast.current;
      streakToast.current = null;
      setTimeout(() => toast(m, { icon: "calendar" }), 200);
    }
    setParams({}, { replace: true });
    if (day) setTimeout(() => tileRefs.current[day - 1]?.focus(), 30);
  };

  const closeNotice = () => {
    setNotice(false);
    if (me.noticeSeenVersion < noticeVersion) {
      api("/api/profile/notice-seen", { json: { version: noticeVersion } }).catch(() => {});
      qc.setQueryData<MeResponse>(qk.me, (old) => (old?.user ? { ...old, user: { ...old.user, noticeSeenVersion: noticeVersion } } : old));
    }
    setTimeout(() => ctaRef.current?.focus(), 30);
  };

  const now = serverNow();
  const msLeft = data ? Date.parse(data.matchAt) - now.getTime() : 0;
  const todayTile = data?.tiles.find((t) => t.date === data.today);
  const canOpenToday = data?.phase === "running" && todayTile && todayTile.day <= 24;
  const cta = data ? todayCta(data) : null;
  const multi = !!data && data.drawLimitToday > 1;

  const onCta = () => {
    if (!todayTile || !cta) return;
    if (cta.canOpen) openDraw(todayTile.day);
    else setParams({ day: String(todayTile.day).padStart(2, "0") });
  };

  // Nút "Mở tiếp" trên thẻ quà: chỉ khi đang ở quà vừa mở mới nhất của hôm nay và còn lượt
  const nextMakeup = overlay?.makeup && overlay.mode === "open" && !overlay.loading ? makeupLeft.find((d) => Number(d.date.slice(8, 10)) !== overlay.day) : undefined;
  const nextInfo = nextMakeup
    ? { label: `Mở bù tiếp · còn ${makeupLeft.filter((d) => Number(d.date.slice(8, 10)) !== overlay!.day).length}` }
    : overlay && !overlay.makeup && overlay.mode === "open" && data && cta?.canOpen && todayTile?.day === overlay.day && overlay.index === overlay.opens.length - 1
      ? { label: cta.label }
      : null;

  return (
    <div className="on-dark relative isolate min-h-dvh pb-28 min-[720px]:pb-24">
      <NightScene className="fixed" />
      <AppHeader me={me} stockEmpty={data?.stockEmpty} onShowNotice={() => setNotice(true)} tabs="calendar" />

      <main className="mx-auto mt-4 flex w-full max-w-[1200px] flex-col gap-5 px-5 md:max-w-[700px] md:px-8 lg:mt-10 lg:max-w-[1200px] lg:flex-row lg:items-start lg:gap-12 xl:gap-16 xl:px-0">
        {/* Cột trái: lời chào, ngày, đếm ngược, CTA */}
        <section className="flex flex-col gap-4 lg:sticky lg:top-10 lg:w-[380px] lg:shrink-0 xl:w-[420px]">
          <div className="md:flex md:items-end md:justify-between md:gap-4 lg:block">
            <div>
              <p className="text-[17px] text-muted-dark">Chào {me.displayName},</p>
              <h1 className="mt-1 text-[28px] leading-tight font-bold text-white lg:text-[44px]">{vnLongDate(now)}</h1>
              <p className="mt-2 hidden text-[15px] leading-6 text-muted-dark lg:block">
                {multi ? "Hôm nay bạn có nhiều lượt mở quà. Bỏ lỡ là mất – nhớ mở trước 23:59." : "Mỗi ngày một món quà bất ngờ. Bỏ lỡ là mất – nhớ mở trước 23:59."}
              </p>
            </div>
          </div>
          {data && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-2 text-sm font-semibold text-muted-dark">
                  <Icon name="clock" className="size-4" />
                  Event đổi quà 25/12
                </p>
                {data.streak && showStreak && (
                  <span className="lg:hidden">
                    <StreakChip streak={data.streak} makeup={data.makeup} onClick={() => setStreakDlg(true)} />
                  </span>
                )}
              </div>
              <Countdown msLeft={msLeft} size="lg" />
            </div>
          )}
          {data && canOpenToday && cta && (
            <div className="mt-2 hidden lg:block">
              <Button ref={ctaRef} surface="dark" icon="gift" variant={cta.canOpen ? "primary" : "secondary"} fullWidth onClick={onCta}>
                {cta.label}
              </Button>
            </div>
          )}
          {data && myNumber && (
            <div className="-mt-1 hidden lg:block">
              <ExchangeNumberButton acknowledged={myNumber.acknowledged} onClick={openNumber} />
            </div>
          )}
          {data?.streak && showStreak && !isXmas && (
            <div className="hidden lg:block">
              <StreakCard streak={data.streak} makeup={data.makeup} onDetails={() => setStreakDlg(true)} />
            </div>
          )}
          {makeupLeft.length > 0 && (
            <div className="mt-2 hidden lg:block">
              <Button surface="dark" icon="gift" fullWidth onClick={() => openMakeup(Number(makeupLeft[0].date.slice(8, 10)))}>
                Mở bù quà cuối tuần · còn {makeupLeft.length}
              </Button>
            </div>
          )}
          <Legend className="hidden lg:flex" />
          {makeupLeft.length > 0 && (
            <p className="hidden items-center gap-2 text-sm text-muted-dark lg:flex">
              <span className="size-4 rounded-[4px] border-2 border-dashed border-star-400 bg-noel-700" aria-hidden />
              Viền vàng – cuối tuần được mở bù
            </p>
          )}
        </section>

        {/* Lưới lịch */}
        <section className="flex flex-1 flex-col gap-5" aria-label="Lịch quà tháng 12">
          {cal.isError && (
            <Banner tone="error" action={{ label: "Thử lại", onClick: () => cal.refetch() }}>
              Không tải được lịch.
            </Banner>
          )}
          {data?.bonusAvailable && (
            <Banner tone="info" action={{ label: "Đến Quảng trường", onClick: () => nav("/plaza") }}>
              {data.bonusAmountToday > 1 ? (
                <>
                  Viết một lời chúc ở Quảng trường để nhận <b>+{data.bonusAmountToday} lượt</b> mở quà (duy nhất hôm nay)
                </>
              ) : (
                "Viết một lời chúc ở Quảng trường để nhận +1 lượt mở quà hôm nay"
              )}
            </Banner>
          )}
          {data?.makeup && isXmas && <MakeupBanner makeup={data.makeup} />}
          {data?.phase === "not_configured" && <Banner tone="info">Lịch sắp bắt đầu – ban tổ chức đang chuẩn bị quà.</Banner>}
          {data?.phase === "before" && data.startDay != null && (
            <Banner tone="info">Lịch bắt đầu từ ngày {String(data.startDay).padStart(2, "0")}/12 – hẹn gặp bạn!</Banner>
          )}
          {data?.phase === "ended" && <Banner tone="info">Mùa Giáng sinh {data.eventYear} đã kết thúc. Bạn vẫn xem lại được các món quà đã mở.</Banner>}

          <div className="grid w-full grid-cols-5 gap-[6px] md:mx-auto md:w-[568px] md:gap-3 xl:w-[616px] xl:gap-[14px]">
            {data
              ? data.tiles.map((t, i) => (
                  <CalendarTile
                    key={t.day}
                    ref={(el) => void (tileRefs.current[i] = el)}
                    tile={t}
                    onClick={() => onTile(t)}
                    reducedMotion={reduced}
                    drawsLeft={multi && t.date === data.today ? data.drawsLeftToday : 0}
                  />
                ))
              : Array.from({ length: 25 }, (_, i) => <Skeleton key={i} className="aspect-[64/68] bg-white/10" />)}
          </div>

          {makeupLeft.length > 0 && (
            <div className="md:mx-auto md:w-[320px] lg:hidden">
              <Button surface="dark" icon="gift" fullWidth onClick={() => openMakeup(Number(makeupLeft[0].date.slice(8, 10)))}>
                Mở bù quà cuối tuần · còn {makeupLeft.length}
              </Button>
            </div>
          )}
          {data && canOpenToday && cta && (
            <div className="md:mx-auto md:w-[320px] lg:hidden">
              <Button surface="dark" icon="gift" variant={cta.canOpen ? "primary" : "secondary"} fullWidth onClick={onCta}>
                {cta.label}
              </Button>
            </div>
          )}
          {data && myNumber && (
            <div className="-mt-2 md:mx-auto md:w-[320px] lg:hidden">
              <ExchangeNumberButton acknowledged={myNumber.acknowledged} onClick={openNumber} />
            </div>
          )}
          <p className="flex items-center justify-center gap-1.5 text-sm text-muted-dark lg:hidden">
            {makeupLeft.length > 0 ? "Ô viền vàng: cuối tuần được mở bù · " : ""}Ô tối: ngày đã qua · <Icon name="lock" className="size-3.5" /> chưa đến
          </p>
        </section>
      </main>

      <GiftModal
        overlay={overlay}
        onClose={closeOverlay}
        onRetry={() => overlay && (overlay.makeup ? openMakeup(overlay.day) : openDraw(overlay.day))}
        onUpdate={(o) => setOverlay((x) => (x ? { ...x, opens: x.opens.map((y) => (y.drawNo === o.drawNo ? o : y)) } : x))}
        onIndex={(i) => setOverlay((x) => (x ? { ...x, index: i } : x))}
        onNext={nextInfo ? () => overlay && (nextMakeup ? openMakeup(Number(nextMakeup.date.slice(8, 10)), true) : openDraw(overlay.day, true)) : undefined}
        nextLabel={nextInfo?.label}
        onAnimDone={() => setOverlay((x) => (x ? { ...x, animating: false } : x))}
        reduced={reduced}
      />

      <Dialog
        open={christmasOpen}
        onClose={() => setChristmasOpen(false)}
        footer={
          <Button size="md" onClick={() => setChristmasOpen(false)}>
            Đóng
          </Button>
        }
      >
        <div className="flex flex-col items-center gap-4 py-2 text-center">
          <span className="flex size-20 items-center justify-center rounded-2xl" style={{ background: "repeating-linear-gradient(90deg, #1E4A8C 0 6px, #F2F6FA 6px 8px)" }}>
            <span className="flex size-12 items-center justify-center rounded-full border-2 border-noel-700 bg-white font-day text-2xl text-noel-700">25</span>
          </span>
          <h2 className="font-display text-[34px] font-bold text-red-500">Ngày Giáng sinh</h2>
          <p className="text-[15px] leading-6 text-ink-900">
            Chuẩn bị quà và chuẩn bị nhận quà nhé 🎁
          </p>
          <div className="rounded-2xl bg-night-900 p-4">
            <Countdown msLeft={msLeft} />
          </div>
          {data?.makeup && data.makeup.days.some((d) => !d.opened) && (data.makeup.status === "open" || data.makeup.status === "wait") && (
            <div className="flex flex-col items-center gap-2">
              <p className="text-[15px] text-ink-900">Bạn còn {data.makeup.days.filter((d) => !d.opened).length} quà cuối tuần được mở bù</p>
              {data.makeup.status === "open" ? (
                <Button
                  size="md"
                  icon="gift"
                  onClick={() => {
                    setChristmasOpen(false);
                    openMakeup(Number(data.makeup!.days.find((d) => !d.opened)!.date.slice(8, 10)));
                  }}
                >
                  Mở bù ngay
                </Button>
              ) : (
                <p className="text-sm font-semibold text-noel-700">Mở bù lúc 15:15</p>
              )}
            </div>
          )}
        </div>
      </Dialog>

      {data?.streak && (
        <StreakDialog open={streakDlg} onClose={() => setStreakDlg(false)} streak={data.streak} makeup={data.makeup} isChristmas={isXmas} />
      )}
      <NoticePopup open={notice} onClose={closeNotice} />
      <MobileTabs current="calendar" />
      <WinnerTicker paused={!!announcement || streakDlg || numberOpen || heirOpen} />
      {heirOpen && <HeirDialog onClose={() => setHeirOpen(false)} />}
      {numberOpen && myNumber && (
        <ExchangeNumberModal number={myNumber.number} code={myNumber.code!} saving={ackSaving} onClose={() => setNumberOpen(false)} onAck={() => void ackNumber()} />
      )}
      {announcement && (
        <AnnouncementModal announcement={announcement} onClose={closeAnnouncement} ctx={{ today: data?.today ?? announcement.from, bonusAmount: data?.bonusAmountToday ?? 1 }} />
      )}
    </div>
  );
}

function Legend({ className }: { className?: string }) {
  const items: [React.ReactNode, string][] = [
    [<span className="block size-5 rounded-md bg-noel-700 shadow-[0_0_0_2px_#F2B84B]" />, "Hôm nay – bấm để mở quà"],
    [
      <span className="flex size-5 items-center justify-center rounded-md bg-[#3A5275]">
        <Icon name="lock" className="size-3 text-white" />
      </span>,
      "Chưa đến",
    ],
    [
      <span className="flex size-5 items-center justify-center rounded-md bg-[#F5F8FC]">
        <Icon name="gift" className="size-3 text-noel-700" />
      </span>,
      "Đã mở – bấm để xem lại",
    ],
    [<span className="block size-5 rounded-md bg-past-dark ring-1 ring-white/10" />, "Ngày đã qua"],
  ];
  return (
    <ul className={cx("mt-2 flex-col gap-2.5", className)}>
      {items.map(([el, label]) => (
        <li key={label} className="flex items-center gap-3 text-sm text-muted-dark">
          <span aria-hidden>{el}</span>
          {label}
        </li>
      ))}
    </ul>
  );
}

/** SCR-005 / SCR-006 – overlay toàn màn (mobile) / modal 520 (desktop) */
function GiftModal({
  overlay,
  onClose,
  onRetry,
  onUpdate,
  onIndex,
  onNext,
  nextLabel,
  onAnimDone,
  reduced,
}: {
  overlay: Overlay | null;
  onClose: () => void;
  onRetry: () => void;
  onUpdate: (o: OpenDto) => void;
  onIndex: (i: number) => void;
  onNext?: () => void;
  nextLabel?: string;
  onAnimDone: () => void;
  reduced: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  useModalBehavior(!!overlay, ref, onClose);
  if (!overlay) return null;
  const showAnim = overlay.animating;
  const current = overlay.opens[overlay.index] ?? null;
  const n = overlay.opens.length;
  // SCR-006: ngày có nhiều quà → thanh "‹ Quà i / n ›", vuốt ngang trên mobile
  const pager = overlay.mode === "view" && n > 1 && !overlay.loading && !overlay.error;
  const go = (d: number) => onIndex(Math.min(n - 1, Math.max(0, overlay.index + d)));
  return (
    <div className="fixed inset-0 z-[70] flex items-stretch justify-center md:items-center md:p-6">
      <div className="anim-fade absolute inset-0 bg-night-900 md:bg-[rgba(14,39,71,.78)]" onClick={onClose} aria-hidden />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={`Quà ngày ${String(overlay.day).padStart(2, "0")}/12`}
        className="on-dark relative isolate flex w-full flex-col overflow-y-auto px-4 pt-16 pb-8 md:max-h-[90dvh] md:w-[520px] md:rounded-card md:px-0 md:pt-0 md:pb-0"
        onTouchStart={(e) => {
          const t = e.touches[0];
          touch.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchEnd={(e) => {
          const s = touch.current;
          touch.current = null;
          if (!s || !pager) return;
          const t = e.changedTouches[0];
          const dx = t.clientX - s.x;
          const dy = t.clientY - s.y;
          if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
        }}
      >
        <div className="md:hidden">
          <NightScene ground={false} className="fixed" />
        </div>
        <IconButton icon="close" label="Đóng" surface="dark" onClick={onClose} className="fixed top-4 right-4 z-10 bg-white/10 md:absolute md:top-3 md:right-3 md:bg-black/20" />
        {showAnim ? (
          <GiftOverlay reducedMotion={reduced} onDone={onAnimDone} />
        ) : overlay.loading ? (
          <div className="flex min-h-[320px] items-center justify-center rounded-card md:bg-white">
            <Spinner className="size-10 text-star-400 md:text-noel-700" />
          </div>
        ) : overlay.error ? (
          <div className="flex flex-col gap-4 rounded-card bg-white p-6">
            <Banner tone="error" action={{ label: "Thử lại", onClick: onRetry }}>
              Không mở được quà. Quà chưa được tạo, bạn có thể thử lại.
              <span className="mt-1 block text-sm opacity-80">{overlay.error}</span>
            </Banner>
            <Button variant="ghost" size="md" onClick={onClose}>
              Về lịch
            </Button>
          </div>
        ) : current ? (
          <div className="anim-rise" key={current.drawNo}>
            {pager && (
              <div className="mb-3 flex justify-center md:mt-3">
                <div className="flex items-center gap-1 rounded-full bg-night-900 px-1 text-white ring-1 ring-white/25">
                  <IconButton icon="back" label="Quà trước" surface="dark" disabled={overlay.index === 0} onClick={() => go(-1)} />
                  <span className="min-w-24 text-center text-[15px] font-bold tabular-nums" aria-live="polite">
                    Quà {overlay.index + 1} / {n}
                  </span>
                  <IconButton icon="chevron-right" label="Quà sau" surface="dark" disabled={overlay.index === n - 1} onClick={() => go(1)} />
                </div>
              </div>
            )}
            {!overlay.animating && <OpenedMeta open={current} />}
            <GiftCard open={current} onClose={onClose} onUpdate={onUpdate} onNext={onNext} nextLabel={nextLabel} />
          </div>
        ) : null}
      </div>
    </div>
  );
}

function OpenedMeta({ open }: { open: OpenDto }) {
  const d = new Date(open.openedAt);
  const p = vnParts(d);
  return (
    <p className="mb-3 text-center text-sm text-muted-dark md:hidden">
      Quà ngày {ddmm(open.date)} · mở lúc {String(p.hour).padStart(2, "0")}:{String(p.minute).padStart(2, "0")}
    </p>
  );
}
