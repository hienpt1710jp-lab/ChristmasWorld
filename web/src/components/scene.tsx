import { useMemo } from "react";
import { cx } from "./ui";

/** Nền "Đêm Advent": trời sao, tuyết rơi (CSS), dây đèn, núi tuyết, đồi tuyết */
export function NightScene({ lights = true, ground = true, className }: { lights?: boolean; ground?: boolean; className?: string }) {
  const flakes = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        left: `${(i * 83 + 7) % 100}%`,
        size: 2 + ((i * 7) % 4),
        duration: 8 + ((i * 5) % 7),
        delay: -((i * 1.7) % 12),
        drift: `${((i % 5) - 2) * 14}px`,
        hideXs: i >= 8,
      })),
    [],
  );
  return (
    <div className={cx("pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-night-900", className)} aria-hidden>
      {/* sao */}
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            "radial-gradient(1.2px 1.2px at 12% 18%, #fff 50%, transparent 51%), radial-gradient(1px 1px at 72% 8%, #fff 50%, transparent 51%), radial-gradient(1.4px 1.4px at 88% 32%, #fff 50%, transparent 51%), radial-gradient(1px 1px at 40% 26%, #fff 50%, transparent 51%), radial-gradient(1.2px 1.2px at 56% 44%, #fff 50%, transparent 51%), radial-gradient(1px 1px at 22% 52%, #fff 50%, transparent 51%), radial-gradient(1.3px 1.3px at 94% 60%, #fff 50%, transparent 51%)",
        }}
      />
      {/* núi */}
      <svg className="absolute inset-x-0 bottom-0 h-[58%] w-full" viewBox="0 0 1440 520" preserveAspectRatio="none">
        <path d="M0 330 L210 150 L330 250 L520 70 L700 260 L860 140 L1040 300 L1220 120 L1440 280 V520 H0Z" fill="#163763" opacity=".75" />
        <path d="M520 70 L470 118 L505 110 L530 128 L560 106 L590 120 Z M1220 120 L1180 160 L1212 152 L1236 168 L1262 150 Z" fill="#CFE2EF" opacity=".55" />
        <path d="M0 420 L180 300 L360 380 L600 250 L820 390 L1040 290 L1260 400 L1440 330 V520 H0Z" fill="#1A3F72" opacity=".9" />
      </svg>
      {/* cây thông hai bên */}
      <svg className="absolute bottom-[6%] left-0 h-28 w-40 lg:h-40 lg:w-56" viewBox="0 0 160 112">
        <path d="M20 112 L40 40 L60 112Z M50 112 L72 20 L94 112Z M88 112 L104 60 L120 112Z" fill="#0B2140" />
      </svg>
      <svg className="absolute right-0 bottom-[6%] h-28 w-40 lg:h-40 lg:w-56" viewBox="0 0 160 112">
        <path d="M40 112 L56 60 L72 112Z M66 112 L88 18 L110 112Z M104 112 L124 44 L144 112Z" fill="#0B2140" />
      </svg>
      {ground && (
        <svg className="absolute inset-x-0 bottom-0 h-[9%] min-h-14 w-full" viewBox="0 0 1440 120" preserveAspectRatio="none">
          <path d="M0 50 C240 0 480 10 720 40 C960 70 1200 20 1440 36 V120 H0Z" fill="#EAF1F8" />
        </svg>
      )}
      {lights && <Garland />}
      {flakes.map((f, i) => (
        <span
          key={i}
          className={cx("snowflake", f.hideXs && "max-[389px]:hidden")}
          style={
            {
              left: f.left,
              width: f.size,
              height: f.size,
              animationDuration: `${f.duration}s`,
              animationDelay: `${f.delay}s`,
              "--drift": f.drift,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

const BULB_COLORS = ["#D7353B", "#F2B84B", "#CFE2EF", "#4C9A6A", "#F2B84B"];

/** Dây đèn trên cùng */
export function Garland({ className }: { className?: string }) {
  const bulbs = Array.from({ length: 24 }, (_, i) => {
    const x = 20 + i * 60;
    const y = 14 + Math.sin(i * 0.9) * 6 + 6;
    return { x, y, c: BULB_COLORS[i % BULB_COLORS.length], d: (i % 6) * 0.35 };
  });
  return (
    <svg className={cx("absolute inset-x-0 top-0 h-8 w-full", className)} viewBox="0 0 1440 40" preserveAspectRatio="xMidYMin slice" aria-hidden>
      <path d={`M0 12 ${bulbs.map((b) => `L${b.x} ${b.y - 6}`).join(" ")} L1440 12`} stroke="#0A1C35" strokeWidth="2" fill="none" />
      {bulbs.map((b, i) => (
        <g key={i} className="bulb" style={{ animationDelay: `${b.d}s` }}>
          <rect x={b.x - 2.5} y={b.y - 8} width="5" height="4" rx="1" fill="#0A1C35" />
          <ellipse cx={b.x} cy={b.y} rx="4.5" ry="6" fill={b.c} />
        </g>
      ))}
    </svg>
  );
}

/** Logo chữ "Christmas World" */
export function Logo({ className, onDark = true }: { className?: string; onDark?: boolean }) {
  return <span className={cx("font-display leading-none font-bold", onDark ? "text-white" : "text-ink-900", className)}>Christmas World</span>;
}
