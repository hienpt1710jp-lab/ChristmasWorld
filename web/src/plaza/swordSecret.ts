// Quảng trường – tính năng ẩn "Kiếm băng trong đá" (CHG-034): hằng số, điều kiện mở và hình vẽ (chuỗi SVG).
// Cổng từ docs/design/prototype/plaza-kiem-bang/ (sword-stone.js, sword-secret.js). Chỉ dùng màu sẵn có của cảnh.
// Không chạm DOM → dùng được trong test (Node).

/** Link mở ở tab mới khi bấm ô hoạt hoạ trong popup. Đổi link: sửa đúng dòng này (bản build phải build lại). */
export const SWORD_LINK_URL = "https://www.youtube.com/";

/** Tâm chân tảng đá trên sơ đồ (ô) – khoảng đất của nhà xanh lá đã bỏ, ngoài vùng đi lại */
export const SWORD_AT: [number, number] = [17.4, 1.9];
export const SWORD_SCALE = 0.85;
/** Điểm đứng cạnh tảng đá, trong vùng đi lại */
export const SWORD_SPOT: [number, number] = [17.4, 2.75];

/** Đủ gần để mở popup ngay, không cần đi tới */
export const nearSword = (x: number, y: number) => Math.hypot(x - SWORD_AT[0], y - SWORD_AT[1]) <= 1.6;

export const swordCta = (isM: boolean) => (isM ? "Chạm để rút kiếm." : "Click để rút kiếm.");

/**
 * Bàn phím: E / Enter mở popup khi đứng cạnh đá, không có prompt địa điểm nào và focus đang ở trang
 * (focus trên nút / link thì Enter thuộc về nút đó). Không hiện gợi ý phím.
 */
export function opensSwordByKey(k: { code: string; key: string; repeat: boolean; onBody: boolean }, s: { near: boolean; prompt: boolean }): boolean {
  return (k.code === "KeyE" || k.key === "Enter") && !k.repeat && k.onBody && s.near && !s.prompt;
}

// ---------- hình vẽ ----------
// Toạ độ màn hình cục bộ, gốc (0,0) = tâm chân tảng đá trên mặt tuyết; cao ≈ 146 px, rộng ≈ 96 px (1 ô).
// `sfx` thêm vào id gradient để bản trong cảnh và bản trong popup không trùng nhau.
const pts = (a: number[][]) => a.map((p) => p.join(",")).join(" ");

/** Thanh kiếm băng; `full` = vẽ cả phần lưỡi nằm trong đá + mũi kiếm (dùng cho hoạt hoạ rút kiếm) */
function sword(sfx: string, full: boolean): string {
  const blade = `url(#ssBlade${sfx})`;
  const gem = `url(#ssGem${sfx})`;
  let k = "";
  if (full) k += `<polygon points="-6,-34 -5,-14 0,-3 5,-14 6,-34" fill="${blade}" stroke="#748CAE" stroke-width="1.3" stroke-linejoin="round"/><path d="M0,-34V-6" stroke="#F2F6FA" stroke-width="1.6"/>`;
  // lưỡi: phần nhô khỏi đá, đáy -33, chuôi bắt đầu ở -92
  k += `<polygon points="-6,-33 -6.6,-88 0,-92 6.6,-88 6,-33" fill="${blade}" stroke="#748CAE" stroke-width="1.3" stroke-linejoin="round"/>`;
  k += `<polygon points="0,-92 6.6,-88 6,-33 0,-33" fill="#CFE2EF" opacity=".55"/><path d="M0,-90V-35" stroke="#F2F6FA" stroke-width="1.8"/><path d="M-3.4,-84V-44" stroke="#F2F6FA" stroke-width="1" opacity=".8"/><path d="M3.2,-80l-1.6,6M3.6,-64l-1.8,7" stroke="#F2F6FA" stroke-width="1.2" stroke-linecap="round"/>`;
  // tinh thể băng mọc ở mép lưỡi + chân lưỡi
  k +=
    `<g fill="#F2F6FA" stroke="#748CAE" stroke-width="1" stroke-linejoin="round">` +
    `<polygon points="-6.1,-42 -10,-49 -6.2,-47"/><polygon points="6.1,-38 10,-43 6.1,-42"/>` +
    `<polygon points="-7,-33 -12,-44 -3,-34"/><polygon points="7,-33 13,-41 3,-34"/></g>`;
  // chắn tay: các mảnh băng xoè ra như bông tuyết
  k +=
    `<g stroke="#748CAE" stroke-width="1.2" stroke-linejoin="round">` +
    `<polygon points="-4,-92 -26,-100 -30,-95 -24,-91" fill="#CFE2EF"/><polygon points="4,-92 26,-100 30,-95 24,-91" fill="#AFC1D7"/>` +
    `<polygon points="-8,-93 -18,-108 -14,-109 -3,-96" fill="#F2F6FA"/><polygon points="8,-93 18,-108 14,-109 3,-96" fill="#CFE2EF"/>` +
    `<polygon points="-10,-89 -20,-84 -17,-82 -6,-88" fill="#F2F6FA"/><polygon points="10,-89 20,-84 17,-82 6,-88" fill="#CFE2EF"/>` +
    `<rect x="-9" y="-97" width="18" height="7" rx="3" fill="${gem}"/></g>`;
  // trụ nhũ băng nhỏ rủ dưới chắn tay
  k += `<path d="M-22,-92l1,6 1.4,-6M-15,-91l.8,4.4 1.2,-4.4M16,-91l.8,4.6 1.2,-4.6M23,-92l1,5 1.4,-5" fill="#F2F6FA" stroke="#748CAE" stroke-width=".8"/>`;
  // chuôi quấn da xanh noel, dây quấn trắng
  k += `<rect x="-3.6" y="-120" width="7.2" height="24" rx="2.4" fill="#1E4A8C" stroke="#0E2747" stroke-width="1.2"/>`;
  k += `<path d="M-3.4,-116l6.8,3M-3.4,-110l6.8,3M-3.4,-104l6.8,3" stroke="#CFE2EF" stroke-width="1.5" stroke-linecap="round"/>`;
  // núm chuôi: viên băng giác cắt, có ánh sáng lạnh
  k += `<circle cx="0" cy="-127" r="12" fill="url(#ssAura${sfx})"/>`;
  k += `<polygon points="0,-137 7,-127 0,-118 -7,-127" fill="${gem}" stroke="#748CAE" stroke-width="1.2" stroke-linejoin="round"/>`;
  k += `<path d="M0,-137L0,-118M-7,-127H7" stroke="#F2F6FA" stroke-width=".9" opacity=".8"/>`;
  return k;
}

const spark = (x: number, y: number, r: number) =>
  `<path d="M${x},${y - r}L${x + r * 0.28},${y - r * 0.28} ${x + r},${y} ${x + r * 0.28},${y + r * 0.28} ${x},${y + r} ${x - r * 0.28},${y + r * 0.28} ${x - r},${y} ${x - r * 0.28},${y - r * 0.28}Z" fill="#F2F6FA"/>`;

/** Tảng đá; `withSword` = cắm sẵn thanh kiếm và đốm lấp lánh (bản trong cảnh) */
export function swordStone(sfx = "", withSword = true): string {
  let s =
    `<defs>` +
    `<linearGradient id="ssBlade${sfx}" x1="0" x2="1"><stop offset="0" stop-color="#F2F6FA"/><stop offset=".46" stop-color="#DDE5EE"/><stop offset=".54" stop-color="#CFE2EF"/><stop offset="1" stop-color="#AFC1D7"/></linearGradient>` +
    `<linearGradient id="ssGem${sfx}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F2F6FA"/><stop offset=".55" stop-color="#CFE2EF"/><stop offset="1" stop-color="#748CAE"/></linearGradient>` +
    `<radialGradient id="ssAura${sfx}"><stop offset="0" stop-color="#CFE2EF" stop-opacity=".26"/><stop offset=".55" stop-color="#CFE2EF" stop-opacity=".06"/><stop offset="1" stop-color="#CFE2EF" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="ssStoneL${sfx}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7A90B6"/><stop offset="1" stop-color="#46597F"/></linearGradient>` +
    `<linearGradient id="ssStoneR${sfx}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#46597F"/><stop offset="1" stop-color="#25385A"/></linearGradient>` +
    `</defs>`;
  // bóng + quầng sáng lạnh
  s += `<ellipse cx="4" cy="4" rx="54" ry="20" fill="#0B1E3B" opacity=".26"/>`;
  s += `<ellipse cx="2" cy="-72" rx="56" ry="78" fill="url(#ssAura${sfx})"/>`;
  // khối đá gồ ghề nhiều mặt cắt: vai trái cao, dốc dần sang phải; mặt trái đón sáng, mặt phải chìm trong bóng
  s += `<polygon points="${pts([[-47, -2], [-49, -18], [-42, -34], [-30, -46], [-12, -52], [4, -50], [22, -45], [38, -38], [47, -24], [46, -8], [36, 3], [14, 9], [-14, 9], [-34, 5]])}" fill="url(#ssStoneR${sfx})" stroke="#25385A" stroke-width="1.8" stroke-linejoin="round"/>`;
  s += `<polygon points="${pts([[-47, -2], [-49, -18], [-42, -34], [-30, -46], [-18, -40], [-4, -37], [-8, -18], [-2, 9], [-14, 9], [-34, 5]])}" fill="url(#ssStoneL${sfx})"/>`;
  s += `<polygon points="${pts([[-42, -34], [-30, -46], [-18, -40], [-24, -26], [-38, -20]])}" fill="#7A90B6" opacity=".55"/>`;
  s += `<polygon points="${pts([[-30, -46], [-12, -52], [4, -50], [22, -45], [32, -40], [16, -36], [-4, -37], [-18, -40]])}" fill="#7A90B6"/>`;
  s += `<polygon points="${pts([[32, -40], [38, -38], [47, -24], [46, -8], [36, 3], [28, 6], [30, -16]])}" fill="#25385A" opacity=".5"/>`;
  // cạnh mặt cắt + vân nứt
  s += `<path d="M-30,-46L-18,-40 -4,-37 16,-36 32,-40M-4,-37L-8,-18 -2,9M32,-40L30,-16 28,6M-18,-40L-24,-26 -38,-20 -47,-2" fill="none" stroke="#25385A" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" opacity=".8"/>`;
  s += `<path d="M-22,-14l6,4 -2,7M12,-22l-4,7 3,6M40,-20l-4,4" fill="none" stroke="#25385A" stroke-width="1.3" stroke-linecap="round" opacity=".6"/>`;
  s += `<path d="M-44,-18l4,-14M-26,-47l12,-4" fill="none" stroke="#AFC1D7" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>`;
  // tuyết: mảng trên vai trái, vệt trên mặt đỉnh bên phải
  s += `<polygon points="${pts([[-44, -31], [-36, -42], [-24, -49], [-10, -51], [-14, -46], [-22, -44], [-28, -38], [-36, -32], [-40, -26]])}" fill="#EAF1F8" stroke="#EAF1F8" stroke-width="2" stroke-linejoin="round"/>`;
  s += `<path d="M-37,-30l1,6 3,-5" fill="#EAF1F8"/>`;
  s += `<polygon points="${pts([[12, -47], [22, -45], [30, -41], [22, -39], [14, -42]])}" fill="#EAF1F8" stroke="#EAF1F8" stroke-width="2" stroke-linejoin="round"/>`;
  // băng lan ra quanh chỗ cắm kiếm, viền ấm hắt từ đèn
  s += `<g stroke="#CFE2EF" stroke-width="1.5" stroke-linecap="round" fill="none"><path d="M3,-40l-11,-3 -6,3M3,-40l10,-3 7,1M3,-40l-4,4 -7,1M3,-40l7,3 6,0"/></g>`;
  s += `<path d="M-47,-2L-49,-18 -42,-34 -30,-46" fill="none" stroke="#FFC95E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".35"/>`;
  // đá vụn + tuyết đọng quanh chân
  s += `<g transform="translate(-50,8)"><path d="M-9,0l2,-7 7,-3 6,4 1,6z" fill="#46597F" stroke="#25385A" stroke-width="1.2" stroke-linejoin="round"/><path d="M-6,-7l5,-2 4,2" fill="none" stroke="#EAF1F8" stroke-width="2.4" stroke-linecap="round"/></g>`;
  s += `<g transform="translate(50,6)"><path d="M-6,0l1,-5 5,-2 5,3 0,4z" fill="#25385A" stroke="#25385A" stroke-width="1" stroke-linejoin="round"/></g>`;
  s += `<path d="M-62,6C-58,-2 -50,-6 -44,-4C-40,-11 -31,-9 -28,-2C-20,1 -10,4 0,4C10,4 18,1 26,-2C32,-9 42,-9 46,-2C54,-4 62,0 62,6C50,14 20,16 0,16C-24,16 -52,14 -62,6Z" fill="#EAF1F8"/>`;
  s += `<path d="M-56,10C-40,15 -16,16 0,16C20,16 44,14 58,9" fill="none" stroke="#AFC1D7" stroke-width="1.4" stroke-linecap="round" opacity=".55"/>`;
  if (withSword) {
    s += `<g transform="translate(0,-7) rotate(4 3 -33)">${sword(sfx, false)}</g>`;
    // lấp lánh: lớp nhấp nháy sẵn có tw1 / tw2 → tự tắt khi giảm chuyển động
    s += `<g class="tw1">${spark(-15, -80, 3.6)}</g><g class="tw2">${spark(15, -124, 3.2)}</g>`;
  }
  return s;
}

/** Ô hoạt hoạ trong popup: tảng đá + thanh kiếm đủ lưỡi + vệt chém + đốm sáng (keyframes `swp*` ở plaza.css) */
export function swordTileSvg(): string {
  const sfx = "t";
  const sp = (x: number, y: number, r: number, delay: number) =>
    `<g transform="translate(${x},${y})"><path class="swp-sp" style="animation-delay:${delay}s" d="M0,${-r}L${r * 0.28},${-r * 0.28} ${r},0 ${r * 0.28},${r * 0.28} 0,${r} ${-r * 0.28},${r * 0.28} ${-r},0 ${-r * 0.28},${-r * 0.28}Z" fill="#F2F6FA"/></g>`;
  const arc = "M52.5,-88.1A105,105 0 0 1 -98.7,-143.1";
  return (
    `<svg viewBox="-120 -232 240 252" aria-hidden="true" focusable="false">` +
    // phần lưỡi nằm trong đá bị che theo miệng đá
    `<defs><clipPath id="swpClip"><path clip-rule="evenodd" d="M-130,-240H130V30H-130Z M-49,-18L-42,-34 -30,-40 3,-40 38,-38 47,-24 46,-8 36,3 14,9 -14,9 -34,5 -47,-2Z"/></clipPath></defs>` +
    `<ellipse class="swp-aura" cx="0" cy="-150" rx="96" ry="82" fill="url(#ssAura${sfx})"/>` +
    `<g class="swp-stone">${swordStone(sfx, false)}</g>` +
    `<ellipse class="swp-ring" cx="3" cy="-40" rx="34" ry="12" fill="none" stroke="#CFE2EF" stroke-width="3"/>` +
    `<g class="swp-crumb"><path d="M-2,-44l3,-3 3,2 -2,3z" fill="#7A90B6"/><path d="M8,-43l2,-2 3,1 -1,3z" fill="#46597F"/><path d="M-8,-42l2,-2 2,2 -2,2z" fill="#EAF1F8"/></g>` +
    `<path class="swp-trail swp-trail-w" pathLength="100" d="${arc}" fill="none" stroke="#CFE2EF" stroke-width="16" stroke-linecap="round"/>` +
    `<path class="swp-trail" pathLength="100" d="${arc}" fill="none" stroke="#F2F6FA" stroke-width="4" stroke-linecap="round"/>` +
    `<g clip-path="url(#swpClip)"><g transform="translate(0,-115)"><g class="swp-sw"><g transform="translate(0,108)">${sword(sfx, true)}</g></g></g></g>` +
    sp(-96, -150, 9, 0) +
    sp(-70, -112, 6, 0.08) +
    sp(-40, -92, 7, 0.16) +
    sp(40, -200, 5, 0.04) +
    sp(-104, -110, 5, 0.12) +
    `</svg>`
  );
}
