// Hiệu ứng "điều ước bay lên cây" (PLAZA_DESIGN_SPEC §9): quả cầu bay theo đường cong, tia sáng, nổ sao khi chạm cây.
import { r1 } from "./scene";

export const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const place = (el: HTMLElement, x: number, y: number, s = 1) => (el.style.transform = `translate(${r1(x)}px,${r1(y)}px) scale(${s})`);

function spark(layer: HTMLElement, x: number, y: number, dx: number, dy: number, ms: number, size = 6) {
  const p = document.createElement("i");
  p.className = "pt";
  p.style.width = p.style.height = `${size}px`;
  layer.append(p);
  p.animate(
    [
      { transform: `translate(${x}px,${y}px) scale(1)`, opacity: 1 },
      { transform: `translate(${x + dx}px,${y + dy}px) scale(.2)`, opacity: 0 },
    ],
    { duration: ms, easing: "cubic-bezier(.2,.7,.3,1)" },
  ).onfinish = () => p.remove();
}

/** Quả cầu vàng xuất hiện tại (x, y) – chỗ ô chữ vừa gửi */
export function makeOrb(layer: HTMLElement, x: number, y: number, reduced: boolean): HTMLElement {
  const orb = document.createElement("div");
  orb.className = "orb";
  layer.append(orb);
  place(orb, x, y, 0.2);
  if (!reduced) {
    orb.animate(
      [
        { transform: `translate(${x}px,${y}px) scale(.2)` },
        { transform: `translate(${x}px,${y}px) scale(1.2)` },
      ],
      { duration: 380, fill: "forwards" },
    );
  }
  return orb;
}

/** Bay theo đường cong bậc hai từ (sx, sy) tới (ex, ey) trong `ms` mili-giây */
export function flyOrb(layer: HTMLElement, orb: HTMLElement, sx: number, sy: number, ex: number, ey: number, ms: number): Promise<void> {
  orb.getAnimations().forEach((a) => a.cancel());
  return new Promise((res) => {
    const cx = (sx + ex) / 2 + (ex > sx ? -90 : 90);
    const cy = Math.min(sy, ey) - 230;
    const t0 = performance.now();
    let lastSpark = 0;
    const f = (t: number) => {
      const u = Math.min(1, (t - t0) / ms);
      const k = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      const a = 1 - k;
      const x = a * a * sx + 2 * a * k * cx + k * k * ex;
      const y = a * a * sy + 2 * a * k * cy + k * k * ey;
      place(orb, x, y, 1 - 0.45 * k);
      if (t - lastSpark > 26) {
        lastSpark = t;
        spark(layer, x, y, (Math.random() - 0.5) * 30, 10 + Math.random() * 26, 700, 3 + Math.random() * 4);
      }
      if (u < 1) requestAnimationFrame(f);
      else res();
    };
    requestAnimationFrame(f);
  });
}

/** Nổ sao + vòng sáng khi vật trang trí chạm cây */
export function burst(layer: HTMLElement, x: number, y: number) {
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2;
    const d = 34 + Math.random() * 34;
    spark(layer, x, y, Math.cos(a) * d, Math.sin(a) * d, 800, 4 + Math.random() * 4);
  }
  const r = document.createElement("i");
  r.className = "rng";
  layer.append(r);
  r.animate(
    [
      { transform: `translate(${x}px,${y}px) scale(.4)`, opacity: 1 },
      { transform: `translate(${x}px,${y}px) scale(4.5)`, opacity: 0 },
    ],
    { duration: 900, easing: "ease-out" },
  ).onfinish = () => r.remove();
}
