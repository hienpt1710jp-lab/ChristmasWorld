// Minh họa SVG dùng chung cho dải thông báo (GL-05), Giỏ quà (SCR-018) và popup thông báo (POP-002).
// Vẽ lại từ docs/design/prototype/{winner-ticker,gift-basket,announcement}. Không dùng emoji (Design System).
import { useId } from "react";
import { cx } from "./ui";

/** id trong <defs> phải duy nhất trên trang – bỏ dấu ":" của useId để url(#id) chạy trên mọi trình duyệt */
function useUid(prefix: string) {
  return `${prefix}${useId().replace(/:/g, "")}`;
}

/** Icon mặt cười đểu (GL-05) – SVG vàng */
export function SmirkIcon({ size = 20, className }: { size?: number; className?: string }) {
  return (
    <svg className={cx("tk-smirk", className)} viewBox="0 0 24 24" width={size} height={size} role="img" aria-label="mặt cười đểu">
      <circle cx="12" cy="12" r="10.5" fill="#F2B84B" stroke="#B9862A" strokeWidth="1" />
      <path d="M6.6 9.2q1.8-1.2 3.6 0" stroke="#5A3A10" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <path d="M13.8 8.2q2-1.8 4-.4" stroke="#5A3A10" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <path d="M7 11h3" stroke="#5A3A10" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="16" cy="11" r="1.3" fill="#5A3A10" />
      <path d="M8.6 15.6q4.2 1.4 7.4-2" stroke="#5A3A10" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** Icon mặt hề (POP-002): mặt kem, tóc xù đỏ / xanh, mũi đỏ, mũ chóp vàng */
export function ClownFace({ size = 26, className }: { size?: number; className?: string }) {
  return (
    <svg className={cx("an-emo", className)} viewBox="-1 -1.5 26 26" width={size} height={size} role="img" aria-label="mặt hề">
      <circle cx="4.4" cy="10" r="3.6" fill="#E0464B" />
      <circle cx="3.4" cy="14" r="2.8" fill="#E0464B" />
      <circle cx="19.6" cy="10" r="3.6" fill="#3E7BD6" />
      <circle cx="20.6" cy="14" r="2.8" fill="#3E7BD6" />
      <circle cx="12" cy="12.6" r="8.4" fill="#FFF8EC" stroke="#14274A" strokeWidth="1.1" />
      <path d="M9.4 4.6L12 .2l2.6 4.4z" fill="#F2B84B" stroke="#14274A" strokeWidth=".8" strokeLinejoin="round" />
      <circle cx="12" cy=".3" r="1" fill="#D7353B" />
      <path d="M8.8 7.4l.8 1.2-.8 1.2-.8-1.2zM15.2 7.4l.8 1.2-.8 1.2-.8-1.2z" fill="#3E7BD6" />
      <circle cx="8.8" cy="11" r="1.05" fill="#14274A" />
      <circle cx="15.2" cy="11" r="1.05" fill="#14274A" />
      <path d="M7.4 15.4q4.6 5 9.2 0" fill="#fff" stroke="#D7353B" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="12" cy="13.9" r="2" fill="#D7353B" />
      <circle cx="11.4" cy="13.3" r=".55" fill="#fff" opacity=".8" />
    </svg>
  );
}

/** Xe tuần lộc: 2 tuần lộc (con đầu mũi đỏ phát sáng) kéo xe đỏ của ông già Noel; chân tuần lộc lắc (class tk-lg) */
export function SleighSvg({ className, decorative = true, label }: { className?: string; decorative?: boolean; label?: string }) {
  const glow = useUid("tkGlow");
  return (
    <svg
      className={className}
      viewBox="-6 -2 182 46"
      width="174"
      height="44"
      aria-hidden={decorative ? true : undefined}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : label}
    >
      <defs>
        <radialGradient id={glow}>
          <stop offset="0" stopColor="#FF6B6B" stopOpacity=".9" />
          <stop offset="1" stopColor="#FF6B6B" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d="M33 24 Q52 30 48 22 M73 26 Q100 32 102 25 M33 21 Q70 14 102 22" stroke="#F2B84B" strokeWidth="1.3" fill="none" strokeLinecap="round" />
      <g transform="translate(2,9)">
        <circle cx="-2.6" cy="7.4" r="6" fill={`url(#${glow})`} />
        <path d="M2 3l-1-6M1.4 0l-3.4-1.4M4 3l2.4-5.6M5.2-.4l3.4-1" stroke="#E9D2A6" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        <path d="M8 15L2.4 8" stroke="#9A6A45" strokeWidth="4.4" strokeLinecap="round" />
        <ellipse cx="1.6" cy="6.6" rx="4.4" ry="3.3" fill="#9A6A45" />
        <circle cx="-2.6" cy="7.4" r="2" fill="#FF4B4B" />
        <circle cx="2.4" cy="5.4" r=".8" fill="#14274A" />
        <g className="tk-lg">
          <path d="M11 21l-4.5 6M15 21.5l-2 7M25 21l3.5 6M29 20l5 5" stroke="#7A5234" strokeWidth="2.3" strokeLinecap="round" />
        </g>
        <ellipse cx="19" cy="16" rx="13" ry="6.6" fill="#9A6A45" />
        <ellipse cx="17" cy="18.6" rx="8" ry="2.6" fill="#C08A60" opacity=".6" />
        <circle cx="32" cy="13.4" r="2.1" fill="#F5E7CF" />
        <path d="M5 12.5q4 4 8 1" stroke="#D7353B" strokeWidth="2" fill="none" />
        <circle cx="9" cy="15" r="1.5" fill="#F2B84B" />
      </g>
      <g transform="translate(42,11)">
        <path d="M2 3l-1-6M1.4 0l-3.4-1.4M4 3l2.4-5.6M5.2-.4l3.4-1" stroke="#E9D2A6" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        <path d="M8 15L2.4 8" stroke="#8A5A3B" strokeWidth="4.4" strokeLinecap="round" />
        <ellipse cx="1.6" cy="6.6" rx="4.4" ry="3.3" fill="#8A5A3B" />
        <circle cx="-2.4" cy="7.2" r="1.5" fill="#3B2418" />
        <circle cx="2.4" cy="5.4" r=".8" fill="#14274A" />
        <g className="tk-lg tk-lg2">
          <path d="M11 21l-4.5 6M15 21.5l-2 7M25 21l3.5 6M29 20l5 5" stroke="#6B4630" strokeWidth="2.3" strokeLinecap="round" />
        </g>
        <ellipse cx="19" cy="16" rx="13" ry="6.6" fill="#8A5A3B" />
        <circle cx="32" cy="13.4" r="2.1" fill="#F5E7CF" />
        <path d="M5 12.5q4 4 8 1" stroke="#D7353B" strokeWidth="2" fill="none" />
        <circle cx="9" cy="15" r="1.5" fill="#F2B84B" />
      </g>
      <g transform="translate(96,2)">
        <path d="M62 35H10Q1 35 1 27" stroke="#F2B84B" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        <path d="M18 30v5M48 30v5" stroke="#F2B84B" strokeWidth="2" />
        <ellipse cx="46" cy="14" rx="9" ry="8" fill="#1F7A4F" />
        <path d="M41 8q5-5 10 0" stroke="#F2B84B" strokeWidth="1.6" fill="none" />
        <path d="M26 20c0-7 4-11 8-11s7 4 7 10z" fill="#D7353B" />
        <circle cx="27" cy="12" r="4.6" fill="#F2F6FA" />
        <circle cx="27.4" cy="8.6" r="3.2" fill="#F6D7BC" />
        <path d="M23.6 7.6c1-5 7-6 10-2l4 3-1.6 1.6-3.4-2.4z" fill="#D7353B" />
        <rect x="23" y="6.6" width="9" height="2.6" rx="1.3" fill="#F2F6FA" />
        <circle cx="37.8" cy="9.6" r="1.8" fill="#fff" />
        <circle cx="25.4" cy="8.4" r=".7" fill="#14274A" />
        <path d="M7 19H54Q60 19 58 31H15Q6 31 7 19Z" fill="#D7353B" />
        <path d="M9 23H56" stroke="#F2B84B" strokeWidth="1.4" />
        <path d="M7 19Q0 15 4 10q3-3 5 0" stroke="#F2B84B" strokeWidth="2" fill="none" strokeLinecap="round" />
      </g>
      <path d="M156 26Q166 30 176 24" stroke="#F2B84B" strokeWidth="1.2" fill="none" strokeDasharray="2 2" />
    </svg>
  );
}

/** Tia sao nhỏ phía sau xe tuần lộc trên dải */
export function SparkTrail({ className }: { className?: string }) {
  return (
    <svg className={className} width="34" height="16" viewBox="0 0 34 16" aria-hidden>
      <g fill="#FFE7A8">
        <path d="M4 8l1.2-2.8L8 4l-2.8-1.2L4 0 2.8 2.8 0 4l2.8 1.2z" transform="translate(0,4)" />
        <circle cx="18" cy="9" r="1.4" />
        <circle cx="28" cy="6" r="1" />
      </g>
    </svg>
  );
}

/** Giỏ mây đầy quà (hero SCR-018 và trang 1 popup "Giỏ quà đã mở") */
export function BasketIllustration({ className, label = "Giỏ mây đầy quà" }: { className?: string; label?: string }) {
  const wk = useUid("bkWk");
  const gl = useUid("bkGl");
  return (
    <svg className={className} viewBox="0 0 300 230" role="img" aria-label={label}>
      <defs>
        <linearGradient id={wk} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#C08A55" />
          <stop offset="1" stopColor="#7A5234" />
        </linearGradient>
        <radialGradient id={gl}>
          <stop offset="0" stopColor="#FFE7A8" stopOpacity=".55" />
          <stop offset="1" stopColor="#FFE7A8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="150" cy="118" rx="150" ry="110" fill={`url(#${gl})`} />
      <path d="M58 112 C58 22 242 22 242 112" fill="none" stroke="#8A5A3B" strokeWidth="12" strokeLinecap="round" />
      <path d="M58 112 C58 22 242 22 242 112" fill="none" stroke="#C08A55" strokeWidth="5" strokeLinecap="round" strokeDasharray="10 8" />
      <g>
        <rect x="76" y="70" width="58" height="52" rx="4" fill="#D7353B" />
        <rect x="101" y="70" width="8" height="52" fill="#F2B84B" />
        <path d="M105 70c-10-14-26-10-20 0M105 70c10-14 26-10 20 0" stroke="#F2B84B" strokeWidth="5" fill="none" />
      </g>
      <g>
        <rect x="128" y="54" width="52" height="68" rx="4" fill="#1F7A4F" />
        <rect x="128" y="80" width="52" height="8" fill="#FFFDF7" />
        <path d="M154 54c-8-12-22-8-16 0M154 54c8-12 22-8 16 0" stroke="#FFFDF7" strokeWidth="4.5" fill="none" />
      </g>
      <g>
        <rect x="174" y="76" width="50" height="46" rx="4" fill="#F2B84B" />
        <rect x="195" y="76" width="7" height="46" fill="#D7353B" />
        <rect x="174" y="95" width="50" height="7" fill="#D7353B" />
      </g>
      <path d="M226 60 v-26 a10 10 0 0 1 20 0" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
      <path d="M226 60 v-26 a10 10 0 0 1 20 0" fill="none" stroke="#D7353B" strokeWidth="7" strokeLinecap="round" strokeDasharray="6 6" />
      <path d="M40 112h220l-22 98a12 12 0 0 1-12 9H74a12 12 0 0 1-12-9z" fill={`url(#${wk})`} />
      <g stroke="#5E3B28" strokeWidth="2" opacity=".55">
        <path d="M48 136h204M54 160h192M60 184h180" />
        <path d="M80 112l10 106M110 112l5 106M140 112l2 106M170 112l-2 106M200 112l-5 106M230 112l-10 106" />
      </g>
      <rect x="30" y="102" width="240" height="20" rx="10" fill="#9A6A45" />
      <rect x="30" y="102" width="240" height="7" rx="3.5" fill="#C08A55" />
      <path d="M150 118c-22 0-30 22-8 22s8-18 8-22c0 4 14 22 8 22s-30-22-8-22z" fill="#D7353B" transform="translate(0,4)" />
      <circle cx="150" cy="124" r="6" fill="#A8242A" />
      <g fill="#FFE7A8">
        <path d="M44 52l2.4-6 2.4 6 6 2.4-6 2.4-2.4 6-2.4-6-6-2.4z" />
        <path d="M262 40l2-5 2 5 5 2-5 2-2 5-2-5-5-2z" />
        <circle cx="270" cy="80" r="2" />
        <circle cx="30" cy="84" r="2.4" />
      </g>
    </svg>
  );
}

/** Giỏ rỗng (EmptyBasket) */
export function EmptyBasketIllustration({ size = 120 }: { size?: number }) {
  return (
    <svg width={size} height={Math.round(size * 0.77)} viewBox="40 100 220 120" aria-hidden>
      <path d="M40 112h220l-22 98a12 12 0 0 1-12 9H74a12 12 0 0 1-12-9z" fill="#7A5234" opacity=".7" />
      <rect x="30" y="102" width="240" height="20" rx="10" fill="#9A6A45" />
    </svg>
  );
}

/** Hộp quà lớn thắt nơ vàng (hero có sẵn của popup) */
export function GiftBoxIllustration({ className }: { className?: string }) {
  const rb = useUid("anRb");
  return (
    <svg className={className} viewBox="0 0 240 170" role="img" aria-label="Hộp quà lớn thắt nơ vàng">
      <ellipse cx="120" cy="158" rx="96" ry="9" fill="#000" opacity=".18" />
      <g fill="#FFE3A3">
        <path d="M36 34l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" />
        <path d="M206 28l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />
        <path d="M212 104l2.4 6.6 6.6 2.4-6.6 2.4-2.4 6.6-2.4-6.6-6.6-2.4 6.6-2.4z" />
        <path d="M24 100l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
      </g>
      <rect x="22" y="114" width="46" height="42" rx="4" fill="#0E2747" />
      <rect x="41" y="114" width="8" height="42" fill="#F2B84B" />
      <rect x="18" y="106" width="54" height="12" rx="3" fill="#163A6B" />
      <rect x="41" y="106" width="8" height="12" fill="#F2B84B" />
      <rect x="176" y="120" width="42" height="36" rx="4" fill="#1F6B4A" />
      <rect x="193" y="120" width="8" height="36" fill="#FBF4E4" />
      <rect x="172" y="112" width="50" height="11" rx="3" fill="#27845C" />
      <rect x="193" y="112" width="8" height="11" fill="#FBF4E4" />
      <rect x="64" y="74" width="112" height="82" rx="6" fill="#FBF4E4" />
      <rect x="64" y="74" width="112" height="12" fill="#E9D7AE" opacity=".7" />
      <rect x="56" y="58" width="128" height="22" rx="5" fill="#FFF8E8" />
      <rect x="112" y="58" width="16" height="98" fill="#F2B84B" />
      <rect x="112" y="58" width="16" height="98" fill={`url(#${rb})`} opacity=".35" />
      <path d="M120 58c-12-26-46-26-38-6 4 10 24 10 38 6z" fill="#F2B84B" />
      <path d="M120 58c12-26 46-26 38-6-4 10-24 10-38 6z" fill="#E2A43A" />
      <path d="M114 60l-10 22M126 60l10 22" stroke="#F2B84B" strokeWidth="7" strokeLinecap="round" />
      <circle cx="120" cy="58" r="7.5" fill="#C9962E" />
      <defs>
        <linearGradient id={rb} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Tờ lịch ngày 25 tháng 12 (hero có sẵn của popup) */
export function CalendarIllustration({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 240 170" role="img" aria-label="Tờ lịch ngày 25 tháng 12">
      <g fill="#fff">
        <circle cx="34" cy="40" r="4" />
        <circle cx="208" cy="30" r="3" />
        <circle cx="214" cy="118" r="4.5" />
        <circle cx="26" cy="122" r="3" />
      </g>
      <g transform="rotate(-5 120 92)">
        <rect x="66" y="30" width="108" height="122" rx="14" fill="#fff" />
        <path d="M66 44a14 14 0 0 1 14-14h80a14 14 0 0 1 14 14v20H66z" fill="#D7353B" />
        <rect x="90" y="18" width="9" height="24" rx="4.5" fill="#14274A" />
        <rect x="141" y="18" width="9" height="24" rx="4.5" fill="#14274A" />
        <text x="120" y="56" textAnchor="middle" fontFamily="Be Vietnam Pro,sans-serif" fontWeight="700" fontSize="12" letterSpacing="2" fill="#fff">
          THÁNG 12
        </text>
        <text x="120" y="132" textAnchor="middle" fontFamily="Caveat Brush,cursive" fontSize="66" fill="#A8242A">
          25
        </text>
      </g>
      <g transform="translate(160 124) rotate(-18)">
        <path d="M0 0c10-12 26-12 34-2-8-2-10 6-18 4-2 6-10 6-16-2z" fill="#1F6B4A" />
        <path d="M0 0c-6 14-2 30 10 34-1-8 7-9 6-17 6-2 6-10-2-15z" fill="#27845C" />
        <circle cx="2" cy="-4" r="5" fill="#D7353B" />
        <circle cx="10" cy="2" r="5" fill="#E0464B" />
        <circle cx="-6" cy="4" r="5" fill="#C22E34" />
      </g>
    </svg>
  );
}

/** Dây đèn chạy ngang mép trên hero popup: 12 bóng 4 màu có quầng */
export function Garland({ className }: { className?: string }) {
  const pts: [number, number][] = [[32, 18], [65, 21.5], [98, 19], [162, 18], [195, 21.5], [228, 19], [292, 18], [325, 21.5], [358, 19], [422, 18], [455, 21.5], [488, 19]];
  const colors = ["#F2B84B", "#E0464B", "#5FB98A", "#9FD3F0"];
  return (
    <svg className={className} viewBox="0 0 520 46" aria-hidden>
      <path d="M0 8Q65 34 130 10T260 10T390 10T520 8" fill="none" stroke="var(--anWire, rgba(8,20,38,.7))" strokeWidth="1.6" />
      {pts.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <circle cy="10" r="9" fill={colors[i % 4]} opacity=".28" />
          <rect x="-2.2" y="-1" width="4.4" height="4.6" rx="1" fill="#55657A" />
          <ellipse cy="9.6" rx="4.2" ry="6.2" fill={colors[i % 4]} />
          <ellipse cx="-1.4" cy="7.4" rx="1.2" ry="2" fill="#fff" opacity=".55" />
        </g>
      ))}
    </svg>
  );
}

/** Mép giấy lượn sóng ở đáy hero popup */
export function PaperWave({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 520 30" preserveAspectRatio="none" aria-hidden>
      <path d="M0 16C60 4 110 26 175 14S300 2 360 14 470 26 520 10V30H0z" fill="#FBF4E4" />
    </svg>
  );
}
