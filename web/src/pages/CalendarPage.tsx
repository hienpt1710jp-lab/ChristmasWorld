import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router";
import type { CalendarDto, CalendarTileDto, MeDto, MeResponse, OpenDto, OpenResponse } from "../../../shared/api-types";
import { ddmm, vnLongDate, vnParts, VN_OFFSET_MS } from "../../../shared/calendar";
import { CalendarTile, Countdown } from "../components/calendar";
import { GiftCard, GiftOverlay } from "../components/gift";
import { Icon } from "../components/icons";
import { NightScene } from "../components/scene";
import { AppHeader, NoticePopup } from "../components/shell";
import { WinnerTicker } from "../components/ticker";
import { Banner, Button, cx, Dialog, IconButton, Skeleton, Spinner, useModalBehavior } from "../components/ui";
import { api, errorMessage } from "../lib/api";
import { qk, useCalendar, useMe, useReducedMotion, useTick } from "../lib/queries";
import { useToast } from "../lib/toast";

type Overlay = {
  day: number;
  animating: boolean;
  data: OpenDto | null;
  error: string | null;
  loading: boolean;
};

export function CalendarPage() {
  const me = useMe().data!.user!;
  const noticeVersion = useMe().data!.noticeVersion;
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

  // Deep link /?day=08 → xem lại quà đã mở
  useEffect(() => {
    if (!data || !dayParam) return;
    if (overlay?.day === dayParam) return;
    const tile = data.tiles[dayParam - 1];
    if (!tile || !(tile.state === "opened" || tile.state === "today_opened")) {
      setParams({}, { replace: true });
      return;
    }
    setOverlay({ day: dayParam, animating: false, data: null, error: null, loading: true });
    api<{ open: OpenDto }>(`/api/calendar/days/${dayParam}`)
      .then((r) => setOverlay((o) => (o && o.day === dayParam ? { ...o, data: r.open, loading: false } : o)))
      .catch((e) => setOverlay((o) => (o && o.day === dayParam ? { ...o, error: errorMessage(e), loading: false } : o)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, dayParam]);

  const openToday = async (day: number) => {
    setOverlay({ day, animating: !reduced, data: null, error: null, loading: true });
    try {
      const r = await api<OpenResponse>("/api/calendar/open", { json: { day } });
      setOverlay((o) => (o ? { ...o, data: r.open, loading: false, animating: r.alreadyOpened ? false : o.animating } : o));
      setParams({ day: String(day).padStart(2, "0") }, { replace: true });
      qc.setQueryData<CalendarDto>(qk.calendar, (old) =>
        old
          ? {
              ...old,
              todayOpened: true,
              tiles: old.tiles.map((t) => (t.day === day ? { ...t, state: "today_opened", giftType: r.open.gift.type } : t)),
            }
          : old,
      );
      if (me.role !== "participant") qc.invalidateQueries({ queryKey: qk.calendar });
      qc.invalidateQueries({ queryKey: qk.ticker }); // GL-05: đổi sang câu chúc mừng / trêu theo quà vừa mở
    } catch (e) {
      setOverlay((o) => (o ? { ...o, loading: false, animating: false, error: errorMessage(e) } : o));
    }
  };

  const onTile = (t: CalendarTileDto) => {
    switch (t.state) {
      case "today":
        return openToday(t.day);
      case "today_opened":
      case "opened":
        return setParams({ day: String(t.day).padStart(2, "0") });
      case "locked":
        return toast(data?.startDay == null ? "Lịch sắp bắt đầu – ban tổ chức đang chuẩn bị quà." : `Mở vào ngày ${ddmm(t.date)} – quay lại nhé!`, { icon: "lock" });
      case "missed":
        return toast(`Đã lỡ – ô ${ddmm(t.date)} không mở bù được`, { icon: "info" });
      case "christmas":
        return setChristmasOpen(true);
      default:
        return;
    }
  };

  const closeOverlay = () => {
    const day = overlay?.day;
    setOverlay(null);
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

  return (
    <div className="on-dark relative isolate min-h-dvh pb-24">
      <NightScene className="fixed" />
      <AppHeader me={me} stockEmpty={data?.stockEmpty} onShowNotice={() => setNotice(true)} />

      <main className="mx-auto mt-4 flex w-full max-w-[1200px] flex-col gap-5 px-5 md:max-w-[700px] md:px-8 lg:mt-10 lg:max-w-[1200px] lg:flex-row lg:items-start lg:gap-12 xl:gap-16 xl:px-0">
        {/* Cột trái: lời chào, ngày, đếm ngược, CTA */}
        <section className="flex flex-col gap-4 lg:sticky lg:top-10 lg:w-[380px] lg:shrink-0 xl:w-[420px]">
          <div className="md:flex md:items-end md:justify-between md:gap-4 lg:block">
            <div>
              <p className="text-[17px] text-muted-dark">Chào {me.displayName},</p>
              <h1 className="mt-1 text-[28px] leading-tight font-bold text-white lg:text-[44px]">{vnLongDate(now)}</h1>
              <p className="mt-2 hidden text-[15px] leading-6 text-muted-dark lg:block">Mỗi ngày một món quà bất ngờ. Bỏ lỡ là mất – nhớ mở trước 23:59.</p>
            </div>
          </div>
          {data && (
            <div className="flex flex-col gap-3">
              <p className="flex items-center gap-2 text-sm font-semibold text-muted-dark">
                <Icon name="clock" className="size-4" />
                Event đổi quà 25/12
              </p>
              <Countdown msLeft={msLeft} size="lg" />
            </div>
          )}
          {data && canOpenToday && (
            <div className="mt-2 hidden lg:block">
              <Button
                ref={ctaRef}
                surface="dark"
                icon="gift"
                variant={data.todayOpened ? "secondary" : "primary"}
                fullWidth
                onClick={() => (data.todayOpened ? setParams({ day: String(todayTile!.day).padStart(2, "0") }) : openToday(todayTile!.day))}
              >
                {data.todayOpened ? "Xem lại quà hôm nay" : "Mở quà hôm nay"}
              </Button>
            </div>
          )}
          <Legend className="hidden lg:flex" />
        </section>

        {/* Lưới lịch */}
        <section className="flex flex-1 flex-col gap-5" aria-label="Lịch quà tháng 12">
          {cal.isError && (
            <Banner tone="error" action={{ label: "Thử lại", onClick: () => cal.refetch() }}>
              Không tải được lịch.
            </Banner>
          )}
          {data?.phase === "not_configured" && <Banner tone="info">Lịch sắp bắt đầu – ban tổ chức đang chuẩn bị quà.</Banner>}
          {data?.phase === "before" && data.startDay != null && (
            <Banner tone="info">Lịch bắt đầu từ ngày {String(data.startDay).padStart(2, "0")}/12 – hẹn gặp bạn!</Banner>
          )}
          {data?.phase === "ended" && <Banner tone="info">Mùa Giáng sinh {data.eventYear} đã kết thúc. Bạn vẫn xem lại được các món quà đã mở.</Banner>}

          <div className="grid w-full grid-cols-5 gap-[6px] md:mx-auto md:w-[568px] md:gap-3 xl:w-[616px] xl:gap-[14px]">
            {data
              ? data.tiles.map((t, i) => (
                  <CalendarTile key={t.day} ref={(el) => void (tileRefs.current[i] = el)} tile={t} onClick={() => onTile(t)} reducedMotion={reduced} />
                ))
              : Array.from({ length: 25 }, (_, i) => <Skeleton key={i} className="aspect-[64/68] bg-white/10" />)}
          </div>

          {data && canOpenToday && (
            <div className="md:mx-auto md:w-[320px] lg:hidden">
              <Button
                surface="dark"
                icon="gift"
                variant={data.todayOpened ? "secondary" : "primary"}
                fullWidth
                onClick={() => (data.todayOpened ? setParams({ day: String(todayTile!.day).padStart(2, "0") }) : openToday(todayTile!.day))}
              >
                {data.todayOpened ? "Xem lại quà hôm nay" : "Mở quà hôm nay"}
              </Button>
            </div>
          )}
          <p className="flex items-center justify-center gap-1.5 text-sm text-muted-dark lg:hidden">
            Ô tối: ngày đã qua · <Icon name="lock" className="size-3.5" /> chưa đến
          </p>
        </section>
      </main>

      <GiftModal overlay={overlay} onClose={closeOverlay} onRetry={() => overlay && openToday(overlay.day)} onUpdate={(o) => setOverlay((x) => (x ? { ...x, data: o } : x))} onAnimDone={() => setOverlay((x) => (x ? { ...x, animating: false } : x))} reduced={reduced} />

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
        </div>
      </Dialog>

      <NoticePopup open={notice} onClose={closeNotice} />
      <WinnerTicker />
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
  onAnimDone,
  reduced,
}: {
  overlay: Overlay | null;
  onClose: () => void;
  onRetry: () => void;
  onUpdate: (o: OpenDto) => void;
  onAnimDone: () => void;
  reduced: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useModalBehavior(!!overlay, ref, onClose);
  if (!overlay) return null;
  const showAnim = overlay.animating;
  return (
    <div className="fixed inset-0 z-[70] flex items-stretch justify-center md:items-center md:p-6">
      <div className="anim-fade absolute inset-0 bg-night-900 md:bg-[rgba(14,39,71,.78)]" onClick={onClose} aria-hidden />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={`Quà ngày ${String(overlay.day).padStart(2, "0")}/12`}
        className="on-dark relative isolate flex w-full flex-col overflow-y-auto px-4 pt-16 pb-8 md:max-h-[90dvh] md:w-[520px] md:rounded-card md:px-0 md:pt-0 md:pb-0"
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
        ) : overlay.data ? (
          <div className="anim-rise">
            {!overlay.animating && overlay.data && <OpenedMeta open={overlay.data} />}
            <GiftCard open={overlay.data} onClose={onClose} onUpdate={onUpdate} />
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

