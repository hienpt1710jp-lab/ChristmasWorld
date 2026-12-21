// CHG-037 – vòng quay đổi quà (port từ docs/design/prototype/gift-exchange/ipad.html).
// Vòng quay KHÔNG tự chọn kết quả: nơi gọi truyền chỉ số ô máy chủ đã chốt, vòng chỉ dừng đúng ô đó.
import { forwardRef, useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";

type Kind = "name" | "num";

export interface PrizeWheelHandle {
  /** Quay tới ô `index` (kim ở bên phải); xong thì resolve */
  spinTo(index: number): Promise<void>;
}

const PALETTE: Record<Kind, [string, string][]> = {
  name: [["#C22E34", "#fff"], ["#1F6B4A", "#fff"], ["#F2B84B", "#14274A"], ["#FBF4E4", "#A8242A"]],
  num: [["#24569E", "#fff"], ["#FBF4E4", "#14274A"], ["#D7353B", "#fff"], ["#F2B84B", "#14274A"]],
};

const point = (deg: number) => `${(200 * Math.cos((deg * Math.PI) / 180)).toFixed(2)} ${(200 * Math.sin((deg * Math.PI) / 180)).toFixed(2)}`;

function Segments({ kind, items, won }: { kind: Kind; items: string[]; won: number | null }) {
  const n = items.length;
  const seg = 360 / Math.max(1, n);
  const size = kind === "num" ? (n > 24 ? 26 : n > 14 ? 32 : 40) : n > 24 ? 12 : n > 16 ? 14 : n > 10 ? 16 : 19;
  let winner: string | null = null;
  return (
    <svg viewBox="-200 -200 400 400" aria-hidden>
      {items.map((label, i) => {
        let c = i % 4;
        if (i === n - 1 && n > 1 && c === 0) c = 2; // ô cuối không trùng màu ô đầu
        const [bg, fg] = PALETTE[kind][c];
        const d =
          n === 1
            ? "M0 -200A200 200 0 1 1 0 200A200 200 0 1 1 0 -200Z"
            : `M0 0L${point(i * seg - seg / 2)}A200 200 0 ${seg > 180 ? 1 : 0} 1 ${point(i * seg + seg / 2)}Z`;
        if (won === i) winner = d;
        return (
          <g key={label}>
            <path d={d} fill={bg} className={won === i ? "ex-seg-win" : undefined} />
            <g transform={`rotate(${(i * seg).toFixed(3)})`}>
              <text
                x={kind === "num" ? 178 : 184}
                y={0}
                textAnchor="end"
                dominantBaseline="central"
                fill={fg}
                fontSize={size}
                fontFamily={kind === "num" ? "var(--font-day)" : "var(--font-sans)"}
                fontWeight={kind === "num" ? 400 : 600}
              >
                {kind === "name" && label.length > 13 ? `${label.slice(0, 12)}…` : label}
              </text>
            </g>
          </g>
        );
      })}
      <circle r="198" fill="none" stroke="rgba(0,0,0,.18)" strokeWidth="4" />
      {winner && <path d={winner} fill="none" stroke="#fff" strokeWidth="5" strokeLinejoin="round" />}
    </svg>
  );
}

function Rim({ kind }: { kind: Kind }) {
  const gold = `ex-rg-${useId().replace(/\W/g, "")}`;
  return (
    <>
      <svg className="ex-rim" viewBox="-232 -232 464 464" aria-hidden>
        <defs>
          <linearGradient id={gold} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFE3A3" />
            <stop offset=".5" stopColor="#C9962E" />
            <stop offset="1" stopColor="#F2B84B" />
          </linearGradient>
        </defs>
        <circle r="215" fill="none" stroke={`url(#${gold})`} strokeWidth="22" />
        <circle r="204" fill="none" stroke="#7A5410" strokeWidth="2" />
        {Array.from({ length: 28 }, (_, i) => {
          const a = ((i * 360) / 28) * (Math.PI / 180);
          return <circle key={i} className={i % 2 ? "ex-bulb ex-b2" : "ex-bulb"} cx={(Math.cos(a) * 215).toFixed(1)} cy={(Math.sin(a) * 215).toFixed(1)} r="5.2" fill="#C9962E" />;
        })}
        <circle r="44" fill="#0E2747" stroke={`url(#${gold})`} strokeWidth="6" />
        <g transform="translate(0 2)">
          {kind === "name" ? (
            <>
              <path d="M-10 6c0-8 4-16 14-20 4 6 4 12 2 20z" fill="#D7353B" />
              <rect x="-14" y="4" width="26" height="7" rx="3.5" fill="#FBF4E4" />
              <circle cx="6" cy="-16" r="4" fill="#FBF4E4" />
            </>
          ) : (
            <>
              <rect x="-14" y="-6" width="28" height="20" rx="2" fill="#D7353B" />
              <rect x="-16" y="-12" width="32" height="8" rx="2" fill="#E0464B" />
              <rect x="-3" y="-12" width="6" height="26" fill="#F2B84B" />
              <path d="M0-12c-6-9-15-6-10 0zM0-12c6-9 15-6 10 0z" fill="#F2B84B" />
            </>
          )}
        </g>
      </svg>
      <svg className="ex-ptr" viewBox="0 0 70 60" aria-hidden>
        <path d="M4 30L60 6v48z" fill="#D7353B" stroke="#FFE3A3" strokeWidth="4" strokeLinejoin="round" />
        <circle cx="54" cy="30" r="8" fill="#F2B84B" stroke="#7A5410" strokeWidth="2" />
      </svg>
    </>
  );
}

export const PrizeWheel = forwardRef<PrizeWheelHandle, { kind: Kind; items: string[]; rest: number | null; reducedMotion: boolean }>(function PrizeWheel(
  { kind, items, rest, reducedMotion },
  ref,
) {
  const rot = useRef<HTMLDivElement>(null);
  const angle = useRef(0);
  const shown = useRef<{ key: string; index: number | null }>({ key: "", index: null });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [spinning, setSpinning] = useState(false);
  const [won, setWon] = useState<number | null>(null);
  const key = items.join("\n");

  const turn = (deg: number, transition: string) => {
    const el = rot.current!;
    el.style.transition = transition;
    void el.getBoundingClientRect(); // ép trình duyệt ghi nhận transition trước khi đổi góc
    el.style.transform = `rotate(${deg}deg)`;
    angle.current = deg;
  };

  // Đứng yên (mở trang, tải lại giữa 2 bước, sang lượt mới): đặt thẳng vào ô `rest`, không hiệu ứng
  useLayoutEffect(() => {
    if (shown.current.key === key && shown.current.index === rest) return;
    const index = rest != null && rest >= 0 ? rest : null;
    clearTimeout(timer.current);
    setSpinning(false);
    turn(index == null ? 0 : -index * (360 / Math.max(1, items.length)), "none");
    shown.current = { key, index };
    setWon(index);
  }, [key, rest]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => clearTimeout(timer.current), []);

  useImperativeHandle(ref, () => ({
    spinTo(index) {
      return new Promise<void>((resolve) => {
        const seg = 360 / Math.max(1, items.length);
        const ms = reducedMotion ? 900 : 5200;
        const jitter = (Math.random() - 0.5) * seg * 0.6; // chỉ để dừng lệch trong ô cho tự nhiên
        const base = (((-index * seg - angle.current) % 360) + 360) % 360;
        setWon(null);
        setSpinning(true);
        turn(angle.current + (reducedMotion ? 360 : 360 * 6) + base + jitter, `transform ${ms}ms cubic-bezier(.12,.7,.08,1)`);
        shown.current = { key, index };
        timer.current = setTimeout(() => {
          setSpinning(false);
          setWon(index);
          resolve();
        }, ms + 60);
      });
    },
  }));

  return (
    <div className={spinning ? "ex-wheel ex-spinning" : "ex-wheel"}>
      <div ref={rot} className="ex-rot">
        <Segments kind={kind} items={items} won={won} />
      </div>
      <Rim kind={kind} />
    </div>
  );
});
