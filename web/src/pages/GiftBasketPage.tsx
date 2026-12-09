// SCR-018 Giỏ quà (CHG-027): mọi quà mình đã nhận, mới nhất trước.
import { useQueryClient } from "@tanstack/react-query";
import { useState, type KeyboardEvent } from "react";
import { Link } from "react-router";
import type { MyGiftItemDto, OpenDto } from "../../../shared/api-types";
import { BASKET_GROUPS, type BasketGroup } from "../../../shared/gift-types";
import { GiftTagCard } from "../components/basket";
import { GiftModal, type GiftViewState } from "../components/gift";
import { BasketIllustration, EmptyBasketIllustration } from "../components/illustrations";
import { Icon } from "../components/icons";
import { NightScene } from "../components/scene";
import { AppHeader, NoticePopup } from "../components/shell";
import { Banner, Button, Skeleton } from "../components/ui";
import { api, errorMessage } from "../lib/api";
import { qk, useMe, useMyGifts, useReducedMotion } from "../lib/queries";

type Tab = "gift" | "luck";

export function GiftBasketPage() {
  const me = useMe().data!.user!;
  const qc = useQueryClient();
  const q = useMyGifts();
  const reduced = useReducedMotion();
  const [tab, setTab] = useState<Tab>("gift");
  const [group, setGroup] = useState<BasketGroup>("all");
  const [view, setView] = useState<GiftViewState | null>(null);
  const [notice, setNotice] = useState(false);

  const items = q.data?.items ?? [];
  const counts = q.data?.counts;
  const gifts = items.filter((i) => !i.isLuck);
  const luck = items.filter((i) => i.isLuck);
  const groupDef = BASKET_GROUPS.find((g) => g.key === group) ?? BASKET_GROUPS[0];
  const rows = tab === "luck" ? luck : gifts.filter((i) => !groupDef.types || groupDef.types.includes(i.type));
  const empty = !!q.data && items.length === 0;

  const fetchOpen = (day: number) =>
    api<{ open: OpenDto }>(`/api/calendar/days/${day}`)
      .then((r) => setView((v) => (v && v.day === day ? { ...v, data: r.open, loading: false, error: null } : v)))
      .catch((e) => setView((v) => (v && v.day === day ? { ...v, error: errorMessage(e), loading: false } : v)));

  // Bấm thẻ → thẻ quà như SCR-006 (nội dung lưu lúc trúng, dùng API xem lại sẵn có)
  const openCard = (item: MyGiftItemDto) => {
    setView({ day: item.day, animating: false, data: null, error: null, loading: true });
    void fetchOpen(item.day);
  };

  const onTabKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const next: Tab = tab === "gift" ? "luck" : "gift";
    setTab(next);
    document.getElementById(`gb-tab-${next}`)?.focus();
  };

  return (
    <div className="on-dark relative isolate min-h-dvh pb-16">
      <NightScene className="fixed" />
      <AppHeader me={me} onShowNotice={() => setNotice(true)} />

      <main className="mx-auto mt-2 w-full max-w-[1200px] px-5 md:px-8 xl:px-0">
        <Link to="/" className="inline-flex min-h-11 items-center gap-1.5 text-[15px] font-semibold text-muted-dark hover:text-white">
          <Icon name="back" className="size-5" />
          Về Lịch
        </Link>

        {/* Hero: tiêu đề + số liệu, giỏ mây đầy quà */}
        <section className="my-1 mb-5 grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_300px]">
          <div className="text-center md:text-left">
            <h1 className="mb-2 font-display text-[40px] leading-[1.05] font-bold text-[#FFE3A3] md:text-[56px]">Giỏ quà của bạn</h1>
            <p className="mx-auto mb-4 max-w-[52ch] text-[15px] text-muted-dark md:mx-0 md:text-base">
              Tất cả quà bạn đã nhận mùa Giáng sinh này, mới nhất ở trên. Bấm vào một món để xem lại.
            </p>
            {q.isLoading ? (
              <div className="grid grid-cols-3 gap-2 md:flex md:gap-2.5" aria-hidden>
                {[0, 1, 2].map((i) => (
                  <Skeleton key={i} className="h-[66px] bg-white/10 md:w-36" />
                ))}
              </div>
            ) : (
              q.data && (
                <>
                  <p className="sr-only">
                    {empty
                      ? "Bạn chưa có món quà nào."
                      : `Bạn có ${counts!.gifts} món quà, ${counts!.waiting} món chờ nhận tận tay và ${counts!.luck} lời chúc may mắn.`}
                  </p>
                  <div className="grid grid-cols-3 gap-2 md:flex md:flex-wrap md:gap-2.5" aria-hidden>
                    {empty ? (
                      <Stat n={0} label="món quà" />
                    ) : (
                      <>
                        <Stat n={counts!.gifts} label="món quà" />
                        <Stat n={counts!.waiting} label="chờ nhận tận tay" />
                        <Stat n={counts!.luck} label="lời chúc may mắn" />
                      </>
                    )}
                  </div>
                </>
              )
            )}
          </div>
          <BasketIllustration className="order-first mx-auto -mb-1.5 w-full max-w-[220px] md:order-none md:mb-0 md:max-w-[300px] md:justify-self-end" />
        </section>

        {q.isError && (
          <Banner tone="error" action={{ label: "Thử lại", onClick: () => q.refetch() }}>
            Không tải được giỏ quà.
          </Banner>
        )}

        {q.isLoading && (
          <ul className="mt-4 grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))" }} aria-label="Đang tải giỏ quà" aria-busy>
            {Array.from({ length: 6 }, (_, i) => (
              <li key={i}>
                <Skeleton className="h-[150px] bg-white/10" />
              </li>
            ))}
          </ul>
        )}

        {empty && (
          <div className="flex flex-col items-center gap-3 px-4 pt-9 pb-5 text-center text-muted-dark">
            <EmptyBasketIllustration />
            <h2 className="font-display text-[34px] leading-tight font-bold text-white">Giỏ quà đang trống</h2>
            <p>Mở quà hôm nay để món đầu tiên rơi vào giỏ nhé!</p>
            <Link
              to="/"
              className="mt-1 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-star-400 px-6 font-bold text-[#1B1405] shadow-press-star hover:brightness-105 active:translate-y-[2px] active:shadow-none"
            >
              <Icon name="gift" className="size-5" />
              Mở quà hôm nay
            </Link>
          </div>
        )}

        {q.data && !empty && (
          <>
            <div className="gb-tabs" role="tablist" aria-label="Loại" onKeyDown={onTabKey}>
              <button
                role="tab"
                id="gb-tab-gift"
                aria-selected={tab === "gift"}
                aria-controls="gb-panel"
                tabIndex={tab === "gift" ? 0 : -1}
                onClick={() => setTab("gift")}
              >
                Quà ({counts!.gifts})
              </button>
              <button
                role="tab"
                id="gb-tab-luck"
                aria-selected={tab === "luck"}
                aria-controls="gb-panel"
                tabIndex={tab === "luck" ? 0 : -1}
                onClick={() => setTab("luck")}
              >
                Lời chúc may mắn ({counts!.luck})
              </button>
            </div>

            {tab === "gift" && (
              <div className="gb-chips" role="group" aria-label="Lọc theo loại quà">
                {BASKET_GROUPS.map((g) => (
                  <button key={g.key} type="button" aria-pressed={group === g.key} onClick={() => setGroup(g.key)}>
                    {g.label}
                  </button>
                ))}
              </div>
            )}

            <div id="gb-panel" role="tabpanel" aria-labelledby={`gb-tab-${tab}`}>
              {rows.length > 0 ? (
                <ul className="grid gap-4 pt-1" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))" }}>
                  {rows.map((item) => (
                    <GiftTagCard key={`${item.date}-${item.drawNo ?? 0}`} item={item} onOpen={openCard} />
                  ))}
                </ul>
              ) : (
                <div className="flex flex-col items-center gap-3 px-4 py-9 text-center text-muted-dark">
                  <p className="text-lg font-bold text-white">
                    {tab === "luck" ? "Chưa có lời chúc may mắn nào." : group === "all" ? "Chưa có món quà nào." : "Chưa có quà loại này."}
                  </p>
                  {tab === "gift" && group !== "all" && (
                    <Button surface="dark" variant="secondary" size="md" onClick={() => setGroup("all")}>
                      Xem tất cả
                    </Button>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </main>

      <GiftModal
        overlay={view}
        onClose={() => setView(null)}
        onRetry={() => {
          if (!view) return;
          setView({ ...view, error: null, loading: true });
          void fetchOpen(view.day);
        }}
        onUpdate={(o) => {
          setView((x) => (x ? { ...x, data: o } : x));
          void qc.invalidateQueries({ queryKey: qk.myGifts }); // chip "Đã trả lời"
        }}
        onAnimDone={() => {}}
        reduced={reduced}
        closeLabel="Đóng"
      />
      <NoticePopup open={notice} onClose={() => setNotice(false)} />
    </div>
  );
}

function Stat({ n, label }: { n: number; label: string }) {
  return (
    <div className="gb-stat">
      <b>{n}</b>
      <span>{label}</span>
    </div>
  );
}
