// SCR-019 Đổi quà Giáng sinh (CHG-037) – toàn màn hình, tối ưu iPad ngang / dọc.
// Port từ docs/design/prototype/gift-exchange/ipad.html. Mọi kết quả do máy chủ chọn và lưu trước khi vòng quay chạy.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Link } from "react-router";
import { giftNo, type ExchangeAdminDto, type ExchangeDrawDto } from "../../../../shared/exchange";
import { PrizeWheel, type PrizeWheelHandle } from "../../components/prize-wheel";
import { Banner, Spinner, useModalBehavior } from "../../components/ui";
import { api, errorMessage } from "../../lib/api";
import { qk, useMe, useReducedMotion } from "../../lib/queries";
import { useToast } from "../../lib/toast";

type Tab = "issue" | "table" | "spin";

/** Những gì 2 vòng quay đang hiển thị. Giữ lại (`hold`) trong một lượt để vòng không đổi trước khi bấm "Lượt tiếp theo" */
interface Frame {
  names: string[];
  numbers: number[];
  /** Số lượt đã xong trước lượt này */
  count: number;
  pending: string | null;
}

const frameOf = (d: ExchangeAdminDto): Frame => ({
  names: d.remainingNames,
  numbers: d.remainingNumbers,
  count: d.draws.length,
  pending: d.pending?.recipientName ?? null,
});

const post = (action: "issue" | "draw-recipient" | "draw-gift" | "reset") => api<ExchangeAdminDto>(`/api/admin/exchange/${action}`, { method: "POST" });

const Svg = ({ children, w = 2.2, className }: { children: ReactNode; w?: number; className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    {children}
  </svg>
);
const ArrowIcon = () => (
  <Svg w={2.4}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Svg>
);
const CheckIcon = () => (
  <Svg w={3}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </Svg>
);
const TagIcon = () => (
  <Svg>
    <path d="M3 12V5a2 2 0 0 1 2-2h7l9 9-9 9-9-9z" />
    <circle cx="8" cy="8" r="1.6" fill="currentColor" />
  </Svg>
);

function Garland() {
  return (
    <svg className="ex-garland" viewBox="0 0 1180 34" preserveAspectRatio="none" aria-hidden>
      <path d="M0 6Q74 30 147 8T295 8T442 8T590 8T737 8T885 8T1032 8T1180 6" fill="none" stroke="rgba(6,16,32,.8)" strokeWidth="1.6" />
      {Array.from({ length: 24 }, (_, i) => {
        const c = ["#F2B84B", "#E0464B", "#5FB98A", "#9FD3F0"][i % 4];
        return (
          <g key={i} transform={`translate(${24 + i * 49} ${15 + (i % 3) * 3})`}>
            <circle cy="8" r="8" fill={c} opacity=".25" />
            <ellipse cy="8" rx="3.6" ry="5.4" fill={c} />
          </g>
        );
      })}
    </svg>
  );
}

function TagsArt() {
  return (
    <svg className="ex-tags" viewBox="0 0 230 120" aria-hidden>
      <g transform="rotate(-12 60 70)">
        <path d="M24 40h62l18 18v34H24z" fill="#FBF4E4" stroke="#C9962E" strokeWidth="2" />
        <circle cx="94" cy="62" r="5" fill="#0E2747" stroke="#C9962E" strokeWidth="2" />
        <text x="56" y="86" textAnchor="middle" fontFamily="var(--font-day)" fontSize="40" fill="#D7353B">03</text>
      </g>
      <g transform="translate(16 4) rotate(8 170 64)">
        <path d="M140 34h62l18 18v34h-80z" fill="#FBF4E4" stroke="#C9962E" strokeWidth="2" />
        <circle cx="210" cy="56" r="5" fill="#0E2747" stroke="#C9962E" strokeWidth="2" />
        <text x="172" y="80" textAnchor="middle" fontFamily="var(--font-day)" fontSize="40" fill="#D7353B">12</text>
      </g>
      <g>
        <path d="M80 22h70l20 20v40H80z" fill="#FFF8EC" stroke="#F2B84B" strokeWidth="2.5" />
        <circle cx="160" cy="48" r="6" fill="#0E2747" stroke="#F2B84B" strokeWidth="2.5" />
        <path d="M166 48c20-6 34 4 44-8" fill="none" stroke="#F2B84B" strokeWidth="2" />
        <text x="115" y="76" textAnchor="middle" fontFamily="var(--font-day)" fontSize="50" fill="#A8242A">07</text>
      </g>
    </svg>
  );
}

/** Hộp xác nhận (nền kem). Esc / "Hủy" đóng; bấm nền không đóng */
function Confirm({ title, body, ok, busy, onOk, onCancel }: { title: string; body: string; ok: string; busy: boolean; onOk: () => void; onCancel: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useModalBehavior(true, ref, busy ? undefined : onCancel);
  return (
    <div className="ex-ovl">
      <div ref={ref} className="ex-dlg" role="alertdialog" aria-modal="true" aria-labelledby="ex-dlg-t" aria-describedby="ex-dlg-d">
        <h2 id="ex-dlg-t">{title}</h2>
        <p id="ex-dlg-d">{body}</p>
        <div className="ex-row">
          <button type="button" className="ex-ghost" onClick={onCancel} disabled={busy}>
            Hủy
          </button>
          <button type="button" className="ex-btn" onClick={onOk} disabled={busy}>
            {ok}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Popup công bố kết quả một lượt – số to cho cả phòng đọc */
function Result({ draw, total, reducedMotion, onNext }: { draw: ExchangeDrawDto; total: number; reducedMotion: boolean; onNext: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useModalBehavior(true, ref); // không đóng bằng Esc: chỉ đi tiếp bằng nút
  const [confetti] = useState(() =>
    Array.from({ length: reducedMotion ? 0 : 70 }, () => ({
      left: `${Math.random() * 100}%`,
      background: ["#D7353B", "#F2B84B", "#1F6B4A", "#9FD3F0", "#E0464B"][Math.floor(Math.random() * 5)],
      animationDuration: `${1.6 + Math.random() * 1.8}s`,
      animationDelay: `${Math.random() * 0.5}s`,
      transform: `rotate(${Math.random() * 180}deg)`,
    })),
  );
  return (
    <div className="ex-ovl">
      <div ref={ref} className="ex-res" role="dialog" aria-modal="true" aria-labelledby="ex-res-name" aria-describedby="ex-res-inv">
        <div className="ex-conf" aria-hidden>
          {confetti.map((style, i) => (
            <i key={i} style={style as CSSProperties} />
          ))}
        </div>
        <p className="ex-k">
          Lượt {draw.seq} / {total}
        </p>
        <h2 id="ex-res-name">{draw.recipientName}</h2>
        <p className="ex-mid">nhận món quà số</p>
        <div className="ex-bigtag">
          <svg viewBox="0 0 340 190" aria-hidden>
            <path d="M14 14h250l62 62v38l-62 62H14z" fill="#FFF8EC" stroke="#F2B84B" strokeWidth="5" strokeLinejoin="round" />
            <path d="M26 26h233l55 55v28l-55 55H26z" fill="none" stroke="#D7353B" strokeWidth="2" strokeDasharray="8 7" opacity=".55" />
            <circle cx="282" cy="95" r="13" fill="#0E2747" stroke="#F2B84B" strokeWidth="4" />
          </svg>
          <b>{giftNo(draw.number)}</b>
        </div>
        <p className="ex-inv" id="ex-res-inv">
          Mời {draw.recipientName} lên nhận quà số {giftNo(draw.number)} nhé!
        </p>
        <button type="button" className="ex-btn ex-gold" data-autofocus onClick={onNext}>
          {draw.seq >= total ? "Xem tổng kết" : "Lượt tiếp theo"}
          <ArrowIcon />
        </button>
      </div>
    </div>
  );
}

const DrawList = ({ draws, className }: { draws: ExchangeDrawDto[]; className?: string }) => (
  <ol className={className ? `ex-hl ${className}` : "ex-hl"}>
    {draws.map((d) => (
      <li key={d.seq}>
        <small>#{d.seq}</small>
        <span>{d.recipientName}</span>
        <b>{giftNo(d.number)}</b>
      </li>
    ))}
  </ol>
);

function History({ draws, onClose }: { draws: ExchangeDrawDto[]; onClose: () => void }) {
  const ref = useRef<HTMLElement>(null);
  useModalBehavior(true, ref, onClose);
  return (
    <aside ref={ref} className="ex-sheet" role="dialog" aria-modal="true" aria-label="Kết quả đổi quà">
      <header>
        <h2>Kết quả ({draws.length})</h2>
        <button type="button" className="ex-xbtn" onClick={onClose} aria-label="Đóng">
          <Svg w={2.4}>
            <path d="M6 6l12 12M18 6L6 18" />
          </Svg>
        </button>
      </header>
      <DrawList draws={draws} />
    </aside>
  );
}

export function ExchangePage() {
  const me = useMe().data!.user!;
  const superAdmin = me.role === "super_admin";
  const qc = useQueryClient();
  const toast = useToast();
  const reducedMotion = useReducedMotion();
  const q = useQuery({ queryKey: qk.exchange, queryFn: () => api<ExchangeAdminDto>("/api/admin/exchange"), staleTime: 0 });

  const [tab, setTab] = useState<Tab | null>(null);
  const [busy, setBusy] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [hold, setHold] = useState<Frame | null>(null);
  const [result, setResult] = useState<ExchangeDrawDto | null>(null);
  const [history, setHistory] = useState(false);
  const [confirm, setConfirm] = useState<"issue" | "reset" | "reset-again" | null>(null);
  const nameWheel = useRef<PrizeWheelHandle>(null);
  const numWheel = useRef<PrizeWheelHandle>(null);
  const goRef = useRef<HTMLButtonElement>(null);

  const data = q.data;
  const issued = !!data && data.issuedCount > 0;
  const total = data?.issuedCount ?? 0;
  const view: Tab = !issued ? "issue" : (tab ?? (data.draws.length || data.pending ? "spin" : "table"));
  const done = issued && data.draws.length > 0 && data.remainingNames.length === 0;
  const showDone = view === "spin" && done && !hold;
  const frame = data ? (hold ?? frameOf(data)) : null;
  const update = (d: ExchangeAdminDto) => qc.setQueryData(qk.exchange, d);

  /** Lỗi mạng / trang đang cũ: báo và lấy lại trạng thái thật trên máy chủ */
  const recover = async (e: unknown) => {
    toast(errorMessage(e), { icon: "info" });
    setHold(null);
    return (await q.refetch()).data;
  };

  const run = async (action: "issue" | "reset") => {
    setBusy(true);
    try {
      update(await post(action));
      setHold(null);
      setTab(action === "issue" ? "table" : "spin");
    } catch (e) {
      await recover(e);
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  };

  /** Bước 1 / 2: máy chủ chọn người nhận rồi vòng tên mới quay tới đó */
  const spinName = async (now: Frame) => {
    const next = await post("draw-recipient");
    const f = frameOf(next);
    flushSync(() => setHold({ ...f, pending: now.pending }));
    await nameWheel.current?.spinTo(f.names.indexOf(f.pending!));
    setHold(f);
    update(next);
  };

  /** Bước 2 / 2: máy chủ chọn và lưu số quà rồi vòng số mới quay */
  const spinGift = async (now: Frame) => {
    const seq = data!.pending?.seq ?? now.count + 1;
    flushSync(() => setHold(now));
    let next: ExchangeAdminDto | undefined;
    try {
      next = await post("draw-gift");
    } catch (e) {
      // Máy chủ đã lưu nhưng mất phản hồi → vẫn quay tới đúng số đã lưu
      next = await recover(e);
      if (!next?.draws.some((d) => d.seq === seq)) return;
      flushSync(() => setHold(now));
    }
    const draw = next.draws.find((d) => d.seq === seq)!;
    await numWheel.current?.spinTo(now.numbers.indexOf(draw.number));
    update(next);
    setResult(draw);
  };

  const spin = async () => {
    if (busy || result || !frame || !data?.configured || showDone) return;
    setBusy(true);
    setSpinning(true);
    try {
      await (frame.pending ? spinGift(frame) : spinName(frame));
    } catch (e) {
      await recover(e);
    } finally {
      setBusy(false);
      setSpinning(false);
    }
  };

  const nextRound = () => {
    setResult(null);
    setHold(null);
    setTimeout(() => goRef.current?.focus(), 60);
  };

  // Space / Enter (bút trình chiếu) = bấm nút chính, khi không có gì khác đang giữ focus
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key !== " " && e.key !== "Enter") || e.repeat || e.target !== document.body) return;
      if (view !== "spin" || result || history || confirm) return;
      e.preventDefault();
      void spin();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const steps: { id: Tab; label: string; tick: boolean }[] = [
    { id: "issue", label: "Phát số", tick: issued },
    { id: "table", label: "Bảng đối chiếu", tick: false },
    { id: "spin", label: "Quay đổi quà", tick: done },
  ];

  const problem = !data
    ? null
    : data.secretMismatch
      ? "EXCHANGE_SECRET không khớp với lúc phát số – đặt lại đúng khóa cũ trong .env rồi khởi động lại máy chủ."
      : !data.configured
        ? "Chưa cấu hình EXCHANGE_SECRET trong .env – chưa phát số được."
        : null;
  const canAddMore = !!data && issued && data.newAccounts > 0 && !data.draws.length && !data.pending;
  const addMore = data && canAddMore && (
    <button type="button" className="ex-ghost ex-more" onClick={() => setConfirm("issue")} disabled={busy}>
      Phát thêm số cho {data.newAccounts} tài khoản mới
    </button>
  );
  const resetButton = superAdmin && data && (data.draws.length > 0 || data.pending) && (
    <button type="button" className="ex-histbtn" onClick={() => setConfirm("reset")} disabled={busy}>
      <Svg>
        <path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" />
      </Svg>
      Làm lại từ đầu
    </button>
  );
  const drawn = data && frame ? data.draws.slice(0, frame.count) : [];
  const newest = [...drawn].reverse();

  return (
    <div className="ex-app on-dark">
      <Garland />
      <header className="ex-top">
        <Link className="ex-back" to="/admin" aria-label="Về trang Quản trị">
          <Svg w={2.4}>
            <path d="M15 5l-7 7 7 7" />
          </Svg>
          Quản trị
        </Link>
        <h1>Đổi quà Giáng sinh</h1>
        <nav className="ex-steps" role="tablist" aria-label="Các bước đổi quà">
          {steps.map((s, i) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              id={`ex-tab-${s.id}`}
              aria-selected={view === s.id}
              className={s.tick ? "done" : undefined}
              disabled={busy || (s.id !== "issue" && !issued)}
              onClick={() => setTab(s.id)}
            >
              <b>{s.tick ? <CheckIcon /> : i + 1}</b>
              {s.label}
            </button>
          ))}
        </nav>
      </header>

      {!data || !frame ? (
        <div className="ex-issue" role="status">
          {q.isError ? (
            <Banner tone="error" action={{ label: "Thử lại", onClick: () => void q.refetch() }}>
              {errorMessage(q.error)}
            </Banner>
          ) : (
            <Spinner className="size-10 text-star-400" />
          )}
        </div>
      ) : (
        <section className="ex-view" role="tabpanel" aria-labelledby={`ex-tab-${view}`}>
          {problem && view !== "issue" && (
            <div className="ex-problem">
              <Banner tone="error">{problem}</Banner>
            </div>
          )}

          {view === "issue" && (
            <div className="ex-issue">
              <div className="ex-card">
                <TagsArt />
                {!issued ? (
                  <>
                    <h2>Phát số cho người tham gia</h2>
                    <p>
                      <b>{data.activeCount}</b> tài khoản đang hoạt động sẽ nhận ngẫu nhiên một số từ <b>01</b> đến <b>{giftNo(data.activeCount)}</b>, không ai trùng
                      ai. Mỗi người thấy số của mình trong popup trên Lịch, rồi dán số lên món quà mình mang tới.
                    </p>
                  </>
                ) : (
                  <>
                    <h2>Đã phát {total} số</h2>
                    <p>
                      Số <b>01</b> đến <b>{giftNo(data.table.at(-1)!.number)}</b> đã được phát và cố định – không phát lại được.
                      {data.newAccounts > 0 && !canAddMore && ` Còn ${data.newAccounts} tài khoản mới chưa có số, nhưng đã bắt đầu quay nên không phát thêm.`}
                    </p>
                  </>
                )}
                <div className="ex-privacy">
                  <Svg w={2}>
                    <rect x="4.5" y="10.5" width="15" height="10" rx="2" />
                    <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
                    <circle cx="12" cy="15.5" r="1.4" fill="currentColor" />
                  </Svg>
                  <span>Không ai – kể cả admin – xem được số nào của ai. Khi quay, không ai bốc trúng quà của chính mình.</span>
                </div>
                {problem && (
                  <Banner tone="error" className="ex-card-banner">
                    {problem}
                  </Banner>
                )}
                {!issued ? (
                  <button type="button" className="ex-btn" disabled={!data.configured || busy || data.activeCount === 0} onClick={() => setConfirm("issue")}>
                    <TagIcon />
                    Phát số cho {data.activeCount} người
                  </button>
                ) : canAddMore ? (
                  <button type="button" className="ex-btn" disabled={busy || !data.configured} onClick={() => setConfirm("issue")}>
                    <TagIcon />
                    Phát thêm số cho {data.newAccounts} tài khoản mới
                  </button>
                ) : (
                  <button type="button" className="ex-ghost" onClick={() => setTab("table")}>
                    Xem bảng đối chiếu
                  </button>
                )}
              </div>
            </div>
          )}

          {view === "table" && (
            <div className="ex-tbl">
              <div className="ex-panel ex-side">
                <div className="ex-stat">
                  <b>{total}</b>
                  <span>
                    số đã phát · 01 → {giftNo(data.table.at(-1)!.number)}
                  </span>
                </div>
                <div className="ex-bar" role="progressbar" aria-valuenow={data.ackCount} aria-valuemin={0} aria-valuemax={total} aria-label="Người đã xem số">
                  <i style={{ width: `${(data.ackCount / total) * 100}%` }} />
                </div>
                <p className="ex-seen">
                  <b>
                    {data.ackCount} / {total}
                  </b>{" "}
                  người đã xem số
                </p>
                <p className="ex-lbl">Chưa xem số ({data.notAckNames.length})</p>
                <div className="ex-chips">
                  {data.notAckNames.map((n) => (
                    <span key={n}>{n}</span>
                  ))}
                </div>
                <p className="ex-hint">{data.notAckNames.length ? 'Nhắc họ mở web và bấm "Số quà của tôi" trên Lịch.' : data.configured ? "Mọi người đã xem số." : ""}</p>
                {addMore}
                <button type="button" className="ex-btn ex-start" disabled={!data.configured || total < 2} onClick={() => setTab("spin")}>
                  <Svg>
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 3v9l6.4 6.4M12 12L5.6 18.4M12 12H3" />
                  </Svg>
                  Bắt đầu quay đổi quà
                </button>
              </div>
              <div className="ex-panel ex-codesbox">
                <div className="ex-grid-h">
                  <h2>Bảng đối chiếu số quà</h2>
                  <small>Số · mã người tặng</small>
                </div>
                <div className="ex-codes">
                  {data.table.map((row) => (
                    <div className="ex-code" key={row.number}>
                      <b>{giftNo(row.number)}</b>
                      <small>Người tặng</small>
                      <span>{row.code}</span>
                    </div>
                  ))}
                </div>
                <p className="ex-note">
                  <Svg w={2}>
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 11v5M12 7.8v.2" />
                  </Svg>
                  <span>
                    Mã người tặng là mã băm có khóa bí mật của máy chủ – không suy ngược ra tên. Mỗi người thấy mã của chính mình trong popup số để đối chiếu khi cần.
                  </span>
                </p>
              </div>
            </div>
          )}

          {view === "spin" && !showDone && (
            <>
              <div className="ex-sbar">
                <div className="ex-round">
                  <b>
                    Lượt {Math.min(frame.count + 1, total)} / {total}
                  </b>
                  <div className="ex-bar">
                    <i style={{ width: `${(frame.count / total) * 100}%` }} />
                  </div>
                </div>
                {resetButton}
                <button type="button" className="ex-histbtn" onClick={() => setHistory(true)}>
                  <Svg>
                    <path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />
                  </Svg>
                  Kết quả ({frame.count})
                </button>
              </div>

              <div className="ex-arena">
                <div className="ex-wcol">
                  <div className="ex-wlab">
                    <Svg>
                      <circle cx="12" cy="8" r="4" />
                      <path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />
                    </Svg>
                    Người nhận <span>· còn {frame.names.length}</span>
                  </div>
                  <PrizeWheel ref={nameWheel} kind="name" items={frame.names} rest={frame.pending ? frame.names.indexOf(frame.pending) : null} reducedMotion={reducedMotion} />
                  <div className={frame.pending ? "ex-pick on" : "ex-pick"} aria-live="polite">
                    {frame.pending ?? "Chưa quay"}
                  </div>
                </div>
                <div className="ex-link" aria-hidden>
                  <ArrowIcon />
                </div>
                <div className="ex-wcol">
                  <div className="ex-wlab">
                    <Svg>
                      <rect x="3.5" y="9" width="17" height="11" rx="1.5" />
                      <path d="M2.5 9h19M12 9v11M12 9c-2-4-6-4-5-1.5S12 9 12 9s4 0 5-1.5S14 5 12 9z" />
                    </Svg>
                    Số quà <span>· còn {frame.numbers.length}</span>
                  </div>
                  <PrizeWheel
                    ref={numWheel}
                    kind="num"
                    items={frame.numbers.map(giftNo)}
                    rest={result ? frame.numbers.indexOf(result.number) : null}
                    reducedMotion={reducedMotion}
                  />
                  <div className={result ? "ex-pick num on" : "ex-pick num"} aria-live="polite">
                    {result ? giftNo(result.number) : "—"}
                  </div>
                </div>
              </div>

              <div className="ex-ctrl">
                <button ref={goRef} type="button" className={frame.pending ? "ex-btn ex-gold" : "ex-btn"} disabled={busy || !data.configured || total < 2} onClick={() => void spin()}>
                  {spinning ? "Đang quay…" : frame.pending ? "Quay số quà" : "Quay người nhận"}
                </button>
                <p className="ex-sub">
                  {total < 2 ? (
                    "Cần ít nhất 2 người có số mới quay được."
                  ) : frame.pending ? (
                    <>
                      Bước 2 / 2 · Quay số quà cho <b>{frame.pending}</b>
                    </>
                  ) : (
                    "Bước 1 / 2 · Quay để chọn người nhận"
                  )}
                </p>
              </div>

              <div className="ex-recent">
                <p className="ex-lbl">Kết quả gần đây</p>
                <DrawList draws={newest.slice(0, 6)} />
              </div>
            </>
          )}

          {showDone && (
            <div className="ex-fin">
              <h2>Đổi quà hoàn tất!</h2>
              <p>{data.draws.length} món quà đã tìm được chủ. Không ai nhận quà của chính mình.</p>
              <div className="ex-pairs">
                {data.draws.map((d) => (
                  <div className="ex-pair" key={d.seq}>
                    <b>{giftNo(d.number)}</b>
                    <span>{d.recipientName}</span>
                    <small>Lượt {d.seq}</small>
                  </div>
                ))}
              </div>
              {resetButton}
            </div>
          )}
        </section>
      )}

      {result && data && <Result draw={result} total={total} reducedMotion={reducedMotion} onNext={nextRound} />}
      {history && <History draws={newest} onClose={() => setHistory(false)} />}

      {data && confirm === "issue" && (
        <Confirm
          title={issued ? `Phát thêm số cho ${data.newAccounts} tài khoản mới?` : `Phát số cho ${data.activeCount} người?`}
          body="Sau khi phát, số cố định – mọi người sẽ dán số lên quà, nên không phát lại được. Tài khoản tạo sau có thể được phát thêm số trước khi bắt đầu quay."
          ok="Phát số"
          busy={busy}
          onOk={() => void run("issue")}
          onCancel={() => setConfirm(null)}
        />
      )}
      {confirm === "reset" && (
        <Confirm
          key="reset"
          title="Làm lại từ đầu?"
          body="Xóa toàn bộ kết quả quay để quay lại từ lượt 1. Số đã phát cho mọi người được giữ nguyên."
          ok="Tiếp tục"
          busy={busy}
          onOk={() => setConfirm("reset-again")}
          onCancel={() => setConfirm(null)}
        />
      )}
      {confirm === "reset-again" && data && (
        <Confirm
          key="reset-again"
          title={`Chắc chắn xóa ${data.draws.length} kết quả?`}
          body="Kết quả đã công bố sẽ mất và không khôi phục được."
          ok="Xóa kết quả"
          busy={busy}
          onOk={() => void run("reset")}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}
