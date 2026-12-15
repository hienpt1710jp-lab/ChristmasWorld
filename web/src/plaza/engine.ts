// Quảng trường Giáng sinh (CHG-021): engine của cảnh – camera, đi lại, tuyết, vật trang trí.
// Cổng từ phần JS cảnh của docs/design/prototype/christmas-plaza.html. Engine chỉ chạm DOM của cảnh (SVG, canvas);
// mọi thẻ / hộp thoại là React và nói chuyện với engine qua `EngineHandlers`.
import { flat, H, lightsSvg, ornSVG, P, pts, r1, sceneData, snowClumps, T, tierPath } from "./scene";
import { nearSword, SWORD_SPOT } from "./swordSecret";

export type LocId = "tree" | "mail";
/** Đích đi tới có tương tác. `sword` (CHG-034) không thuộc LocId nên không có nhãn, prompt hay mục trong danh sách Địa điểm */
export type Goal = LocId | "sword";
export type Pt = [number, number];

interface SceneLoc {
  id: LocId;
  name: string;
  x: number;
  y: number;
  spot: Pt;
  r: number;
}

export type Tap = { kind: "orn"; slot: number } | { kind: "loc"; id: LocId } | { kind: "sword" } | { kind: "ground"; x: number; y: number };

export interface EngineHandlers {
  /** Bố cục đổi (kích thước, mobile < 720px) */
  onLayout(info: { vw: number; vh: number; isM: boolean }): void;
  /** Nhân vật tới gần / rời một địa điểm */
  onNear(id: LocId | null): void;
  /** Đi tới đích có tương tác → mở (cây: ngắm, hòm thư: viết, đá cắm kiếm: popup) */
  onArrive(id: Goal): void;
  /** Camera vừa đổi → React cập nhật vị trí thẻ treo / gợi ý bám theo vật trang trí */
  onCamera(): void;
  /** Chạm / bấm vào cảnh (đã loại trừ kéo > 10px) */
  onTap(tap: Tap): void;
  /** Rê chuột (chỉ chuột) lên vật trang trí; -1 = rời */
  onHover(slot: number): void;
  /** Camera vào / ra chế độ Ngắm cây */
  onFocus(on: boolean): void;
  /** Người dùng bấm phím di chuyển (ẩn thẻ chào, thoát hộp thoại nhẹ…) */
  onMoveKey(): void;
}

export interface OrnItem {
  slot: number;
  shape: string;
  color: number;
}

const { SLOTS, LOCS: LOC_MAP, HOSTPOS, PINES, LAMPS, NODES } = sceneData() as {
  SLOTS: { h: string | number; x: number; y: number }[];
  LOCS: Record<string, SceneLoc>;
  HOSTPOS: (h: string | number) => Pt;
  PINES: Pt[];
  LAMPS: Pt[];
  NODES: number[];
};
export const SLOT_COUNT = SLOTS.length;
export const LOCATIONS = LOC_MAP as Record<LocId, SceneLoc>;
export const slotHost = (slot: number) => SLOTS[slot].h;

const KEY_MAP: Record<string, "up" | "down" | "left" | "right"> = {
  ArrowUp: "up",
  KeyW: "up",
  ArrowDown: "down",
  KeyS: "down",
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
};

// ---- Va chạm + lưới tìm đường (A*) ----
const OBS = [
  { x: 10, y: 10, r: 2.35 },
  { x: 14.3, y: 9.2, r: 0.5 },
  { x: 6.15, y: 8.6, r: 0.45 },
  { x: 7.05, y: 8.6, r: 0.45 },
  { x: 12.4, y: 16.3, r: 0.55 },
  { x: 8.4, y: 11.6, r: 0.35 },
  { x: 8.75, y: 14.3, r: 0.45 },
  { x: 9.65, y: 14.3, r: 0.45 },
  { x: 10.15, y: 14.45, r: 0.25 },
  { x: 12.6, y: 4.6, r: 1.3 },
  { x: 4.6, y: 12.6, r: 1.3 },
  ...LAMPS.map(([x, y]) => ({ x, y, r: 0.28 })),
  ...PINES.map(([x, y]) => ({ x, y, r: 0.75 })),
];
export function walkable(x: number, y: number, pad = 0.28): boolean {
  if (x < 2.55 || y < 2.55 || x > 19.45 || y > 19.45) return false;
  for (const o of OBS) {
    const dx = x - o.x;
    const dy = y - o.y;
    const r = o.r + pad;
    if (dx * dx + dy * dy < r * r) return false;
  }
  return true;
}
const GS = 0.5;
const GN = 42;
const BLOCKED = new Uint8Array(GN * GN);
for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) BLOCKED[j * GN + i] = walkable((i + 0.5) * GS, (j + 0.5) * GS) ? 0 : 1;
const cellOf = (v: number) => Math.max(0, Math.min(GN - 1, Math.floor(v / GS)));

function nearFree(i: number, j: number): Pt {
  if (!BLOCKED[j * GN + i]) return [i, j];
  for (let r = 1; r < GN; r++)
    for (let b = j - r; b <= j + r; b++)
      for (let a = i - r; a <= i + r; a++) {
        if (Math.max(Math.abs(a - i), Math.abs(b - j)) !== r || a < 0 || b < 0 || a >= GN || b >= GN) continue;
        if (!BLOCKED[b * GN + a]) return [a, b];
      }
  return [i, j];
}
function lineClear(a: Pt, b: Pt): boolean {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.ceil(d / 0.15);
  for (let k = 1; k <= n; k++) {
    const t = k / n;
    if (!walkable(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 0.24)) return false;
  }
  return true;
}
/** null = không có đường; [] = đã ở đích */
function astar(sx: number, sy: number, tx: number, ty: number): Pt[] | null {
  const [si, sj] = nearFree(cellOf(sx), cellOf(sy));
  const [ti, tj] = nearFree(cellOf(tx), cellOf(ty));
  const N = GN * GN;
  const g = new Float32Array(N).fill(1e9);
  const from = new Int32Array(N).fill(-1);
  const closed = new Uint8Array(N);
  const s = sj * GN + si;
  const t = tj * GN + ti;
  const open: [number, number][] = [[0, s]];
  g[s] = 0;
  const h = (n: number) => {
    const dx = Math.abs((n % GN) - ti);
    const dy = Math.abs(((n / GN) | 0) - tj);
    return Math.max(dx, dy) + 0.414 * Math.min(dx, dy);
  };
  while (open.length) {
    let bi = 0;
    for (let k = 1; k < open.length; k++) if (open[k][0] < open[bi][0]) bi = k;
    const c = open.splice(bi, 1)[0][1];
    if (c === t) break;
    if (closed[c]) continue;
    closed[c] = 1;
    const cx = c % GN;
    const cy = (c / GN) | 0;
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= GN || ny >= GN) continue;
        const n = ny * GN + nx;
        if (BLOCKED[n] || closed[n] || (dx && dy && (BLOCKED[cy * GN + nx] || BLOCKED[ny * GN + cx]))) continue;
        const ng = g[c] + (dx && dy ? 1.414 : 1);
        if (ng < g[n]) {
          g[n] = ng;
          from[n] = c;
          open.push([ng + h(n), n]);
        }
      }
  }
  if (s !== t && from[t] < 0) return null;
  const p: Pt[] = [];
  for (let c = t; c !== s && c >= 0; c = from[c]) p.push([((c % GN) + 0.5) * GS, (((c / GN) | 0) + 0.5) * GS]);
  p.reverse();
  if (walkable(tx, ty)) {
    p.pop();
    p.push([tx, ty]);
  }
  if (!p.length) return [];
  // làm thẳng đường đi
  const out: Pt[] = [];
  let cur: Pt = [sx, sy];
  let i = 0;
  while (i < p.length) {
    let j = p.length - 1;
    while (j > i && !lineClear(cur, p[j])) j--;
    out.push(p[j]);
    cur = p[j];
    i = j + 1;
  }
  return out;
}

export class PlazaEngine {
  vw = 1;
  vh = 1;
  isM = false;
  focus = false;
  readonly reduced: boolean;
  private z0 = 0.85;
  private camT: { x: number; y: number; z: number } | null = null;
  private cam = { x: 0, y: 300, z: 0.85 };
  private av = { x: 14.6, y: 14.6, path: [] as Pt[], goal: null as Goal | null, face: 1, walk: 0, moving: false, wasM: false, fp: 0, lfx: 14.6, lfy: 14.6, mx: 0, my: 0 };
  private keys = new Set<string>();
  private blocked = false;
  private near: LocId | null = null;
  private selected = -1;
  private hovered = -1;
  private ornKeys = new Map<number, string>();
  private disposed = false;
  private raf = 0;
  private timers: number[] = [];
  private cleanup: (() => void)[] = [];
  private lastT = 0;
  // camera render cache
  private lt = "";
  private lz = 0;
  private rz = 0;
  private rzZ = 0;
  // snow
  private flakes: { x: number; y: number; l: number; r: number; v: number; ph: number; a: number }[] = [];
  private dpr = 1;
  private pcx = 0;
  private pcy = 0;
  private sprite: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private avIdx = -2;
  private nodeEls: Element[] = [];
  // elements
  private world: SVGSVGElement;
  private props: SVGGElement;
  private pathG: SVGGElement;
  private cursor: SVGGElement;
  private fps: SVGGElement;
  private sky: HTMLElement;
  private fg: SVGSVGElement;
  private snow: HTMLCanvasElement;
  private lightsEl: SVGSVGElement;
  private avg: SVGGElement;
  private avw: SVGGElement;
  private avb: SVGGElement;
  private avm: SVGGElement;
  private hosts = new Map<string | number, SVGGElement>();
  private labelScale: SVGGElement[] = [];

  constructor(
    private root: HTMLElement,
    private h: () => EngineHandlers,
  ) {
    const q = <E extends Element>(s: string) => root.querySelector(s) as E;
    this.world = q("#world");
    this.props = q("#props");
    this.pathG = q("#pathG");
    this.cursor = q("#cur");
    this.fps = q("#fps");
    this.sky = q("#sky");
    this.fg = q("#fg");
    this.snow = q("#snow");
    this.lightsEl = q("#lights");
    this.avg = q("#avg");
    this.avw = q("#avw");
    this.avb = q("#avb");
    this.avm = q("#avm");
    this.hosts.set("t", q("#ornT"));
    PINES.forEach((_, k) => this.hosts.set(k, q(`#ornP${k}`)));
    this.labelScale = [...root.querySelectorAll<SVGGElement>("#labels .ls")];
    this.nodeEls = [...this.props.children].slice(0, NODES.length);
    this.reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.ctx = this.snow.getContext("2d")!;
    this.sprite = document.createElement("canvas");
    this.sprite.width = this.sprite.height = 32;
    {
      const g = this.sprite.getContext("2d")!;
      const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      gr.addColorStop(0, "rgba(255,255,255,1)");
      gr.addColorStop(0.4, "rgba(255,255,255,.8)");
      gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, 32, 32);
    }
    this.fitLabels();
    document.fonts?.ready.then(() => !this.disposed && this.fitLabels());

    this.bindPointer();
    this.bindKeys();
    const ro = new ResizeObserver(() => {
      this.layout();
      this.snapCam();
    });
    ro.observe(root);
    this.cleanup.push(() => ro.disconnect());

    this.layout();
    this.snapCam();
    this.drawAv();
    if (!this.reduced) {
      let ph = 0;
      this.timers.push(
        window.setInterval(() => {
          root.classList.remove(`p${ph}`);
          ph = (ph + 1) % 3;
          root.classList.add(`p${ph}`);
        }, 650),
      );
    }
    this.lastT = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.timers.forEach((t) => clearInterval(t));
    this.cleanup.forEach((f) => f());
  }

  // ---------- bố cục + camera ----------
  private layout() {
    const { root } = this;
    this.vw = root.clientWidth || 1;
    this.vh = root.clientHeight || 1;
    this.isM = this.vw < 720;
    root.classList.toggle("m", this.isM);
    this.z0 = this.isM ? Math.max(0.5, Math.min(0.72, this.vw / 620)) : Math.max(0.62, Math.min(1.05, this.vh / 980));
    this.snowSize();
    this.lightsEl.innerHTML = lightsSvg(this.lightsEl.clientWidth || 1400);
    this.buildFg();
    this.lt = "";
    this.lz = 0;
    this.h().onLayout({ vw: this.vw, vh: this.vh, isM: this.isM });
  }

  private focusZ() {
    const { isM, vw, vh } = this;
    return isM ? Math.min((vw - 16) / 430, (vh - 270) / 500) : Math.min(1.32, (vh - 200) / 560, (vw - 120) / 460);
  }

  private clampC(g: { x: number; y: number; z: number }) {
    const hw = this.vw / 2 / g.z;
    const hh = this.vh / 2 / g.z;
    const xm = Math.max(0, 1060 - hw);
    g.x = Math.max(-xm, Math.min(xm, g.x));
    const y0 = -300 + hh;
    const y1 = 1110 - hh;
    g.y = y0 > y1 ? (y0 + y1) / 2 : Math.max(y0, Math.min(y1, g.y));
    return g;
  }

  private goal() {
    if (this.camT) return this.camT;
    if (this.focus) {
      const z = this.focusZ();
      return { x: 0, y: 248 - (this.isM ? -10 : 34) / z, z };
    }
    const [a, b] = P(this.av.x, this.av.y);
    const { z0, vh, isM } = this;
    return this.clampC({ x: a, y: b - 40 - ((isM ? 0.62 : 0.72) - 0.5) * (vh / z0), z: z0 });
  }

  /** Đặt camera tới đích ngay, không chuyển động */
  snapCam() {
    const g = this.goal();
    this.cam.x = g.x;
    this.cam.y = g.y;
    this.cam.z = g.z;
    this.applyCam();
  }

  private reRaster() {
    if (Math.abs(this.rzZ - this.cam.z) < 0.01) return;
    this.rzZ = this.cam.z;
    this.world.style.willChange = "auto";
    requestAnimationFrame(() => (this.world.style.willChange = "transform"));
  }

  private applyCam() {
    const { cam, vw, vh } = this;
    const t = `translate(${r1(vw / 2 - (cam.x + 1500) * cam.z)}px,${r1(vh / 2 - (cam.y + 600) * cam.z)}px) scale(${cam.z.toFixed(4)})`;
    if (t === this.lt) return;
    this.lt = t;
    this.world.style.transform = t;
    clearTimeout(this.rz);
    this.rz = window.setTimeout(() => this.reRaster(), 180);
    if (Math.abs(this.lz - cam.z) > 0.002) {
      this.lz = cam.z;
      const s = `scale(${(1 / cam.z).toFixed(3)})`;
      this.labelScale.forEach((e) => e.setAttribute("transform", s));
    }
    this.sky.style.transform = `translate(${r1(-cam.x * 0.03)}px,${r1(-(cam.y - 400) * 0.03)}px)`;
    this.fg.style.transform = `translate(${r1(-cam.x * 0.14)}px,${r1(-(cam.y - 400) * 0.1)}px)`;
    this.h().onCamera();
  }

  /** Toạ độ màn hình (trong khung quảng trường) của một điểm thế giới */
  worldToScreen(X: number, Y: number): Pt {
    return [(X - this.cam.x) * this.cam.z + this.vw / 2, (Y - this.cam.y) * this.cam.z + this.vh / 2];
  }
  /** Vị trí màn hình của vật trang trí ở slot */
  ornPos(slot: number): Pt {
    const s = SLOTS[slot];
    const [hx, hy] = HOSTPOS(s.h);
    return this.worldToScreen(hx + s.x, hy + s.y);
  }

  private toWorld(e: PointerEvent): Pt {
    const r = this.root.getBoundingClientRect();
    const s = r.width / this.vw;
    const X = ((e.clientX - r.left) / s - this.vw / 2) / this.cam.z + this.cam.x;
    const Y = ((e.clientY - r.top) / s - this.vh / 2) / this.cam.z + this.cam.y;
    return [(X / T + Y / H) / 2, (Y / H - X / T) / 2];
  }

  /** Camera tạm hướng về một vật trang trí ở cây thông nhỏ (đọc / "Xem trên cây") */
  focusSlot(slot: number) {
    const s = SLOTS[slot];
    if (s.h === "t") {
      this.camT = null;
      return;
    }
    const [hx, hy] = HOSTPOS(s.h);
    this.camT = { x: hx + s.x, y: hy + s.y - 40, z: Math.max(this.z0, 1) };
  }
  /** Bám thẳng vào vật trang trí khi lật qua lại giữa các điều ước trong chế độ Ngắm cây */
  followSlot(slot: number) {
    const s = SLOTS[slot];
    if (s.h !== "t" && this.focus) {
      const [hx, hy] = HOSTPOS(s.h);
      this.camT = { x: hx + s.x, y: hy + s.y, z: Math.max(this.cam.z, 1.1) };
    } else if (s.h === "t" && this.camT) this.camT = null;
  }
  clearCamTarget() {
    this.camT = null;
  }

  setFocus(on: boolean, snap = false) {
    const changed = this.focus !== on;
    this.focus = on;
    this.root.classList.toggle("focus", on);
    if (on) {
      this.camT = null;
      this.av.path = [];
      this.pathG.innerHTML = "";
    }
    if (snap) this.snapCam();
    if (changed || snap) this.h().onFocus(on);
  }

  /** Nhân vật đứng sẵn ở một chỗ (khi vào trang) */
  place(x: number, y: number) {
    const a = this.av;
    a.x = x;
    a.y = y;
    a.lfx = x;
    a.lfy = y;
    a.path = [];
    a.goal = null;
    a.moving = false;
    this.drawAv();
    this.prox();
    this.snapCam();
  }

  setBlocked(b: boolean) {
    this.blocked = b;
    if (b) this.keys.clear();
  }

  /** Giữ phím di chuyển ảo (D-pad mobile) */
  pad(key: "up" | "down" | "left" | "right", on: boolean) {
    if (on) {
      this.keys.add(key);
      this.h().onMoveKey();
    } else this.keys.delete(key);
  }

  // ---------- đi lại ----------
  walkTo(x: number, y: number, loc: Goal | null = null) {
    const p = astar(this.av.x, this.av.y, x, y);
    if (!p || !p.length) {
      this.av.path = [];
      if (loc) this.h().onArrive(loc);
      return;
    }
    this.av.path = p;
    this.av.goal = loc;
    const a = ([[this.av.x, this.av.y], ...p] as Pt[]).map((q) => P(q[0], q[1]));
    const [ex, ey] = p[p.length - 1];
    this.pathG.innerHTML = `<polyline points="${pts(a)}" fill="none" stroke="#F2B84B" stroke-width="4.5" stroke-dasharray="1 12" stroke-linecap="round"/><g ${flat(ex, ey)}><circle r="22" fill="none" stroke="#F2B84B" stroke-width="3" class="dest"/><circle r="6" fill="#F2B84B"/></g>`;
  }

  /** Đi tới một địa điểm; tới nơi thì gọi `onArrive`. Cây khi đang ngắm: không làm gì */
  goTo(id: LocId) {
    if (id === "tree" && this.focus) return;
    this.setFocus(false);
    this.camT = null;
    const L = LOCATIONS[id];
    this.walkTo(L.spot[0], L.spot[1], id);
  }

  stopWalking() {
    this.av.path = [];
    this.av.goal = null;
    this.pathG.innerHTML = "";
  }

  /** Nhân vật đang đứng cạnh tảng đá cắm kiếm */
  isNearSword() {
    return nearSword(this.av.x, this.av.y);
  }

  /** Bấm / chạm vào tảng đá: đứng cạnh thì mở ngay, ở xa thì đi tới rồi mở */
  goToSword() {
    this.setFocus(false);
    this.camT = null;
    if (this.isNearSword()) {
      this.stopWalking();
      this.h().onArrive("sword");
    } else this.walkTo(SWORD_SPOT[0], SWORD_SPOT[1], "sword");
  }

  private drawAv() {
    const { av } = this;
    const [a, b] = P(av.x, av.y);
    this.avg.setAttribute("transform", `translate(${r1(a)},${r1(b)})`);
    this.avw.setAttribute("transform", `scale(${av.face},1)`);
    this.avb.setAttribute("transform", `translate(0,${av.moving ? r1(-Math.abs(Math.sin(av.walk)) * 2.4) : 0})`);
    this.avw.classList.toggle("walk", av.moving);
    this.avm.setAttribute("transform", `translate(${r1(a)},${r1(b - 70)})`);
    const d = av.x + av.y;
    const i = NODES.findIndex((n) => n > d);
    if (i !== this.avIdx) {
      this.avIdx = i;
      this.props.insertBefore(this.avg, i < 0 ? null : this.nodeEls[i]);
    }
  }

  private step(dt: number) {
    const { av, keys } = this;
    let mx = 0;
    let my = 0;
    if (keys.has("up")) {
      mx--;
      my--;
    }
    if (keys.has("down")) {
      mx++;
      my++;
    }
    if (keys.has("left")) {
      mx--;
      my++;
    }
    if (keys.has("right")) {
      mx++;
      my--;
    }
    const sp = 3.3 * dt;
    let mv = false;
    if (mx || my) {
      if (av.path.length) this.stopWalking();
      if (this.focus) this.setFocus(false);
      this.camT = null;
      const l = Math.hypot(mx, my);
      mx /= l;
      my /= l;
      const nx = av.x + mx * sp;
      const ny = av.y + my * sp;
      if (walkable(nx, ny)) {
        av.x = nx;
        av.y = ny;
      } else if (walkable(nx, av.y)) av.x = nx;
      else if (walkable(av.x, ny)) av.y = ny;
      mv = true;
    } else if (av.path.length) {
      const [tx, ty] = av.path[0];
      const dx = tx - av.x;
      const dy = ty - av.y;
      const d = Math.hypot(dx, dy);
      mx = dx;
      my = dy;
      if (d <= sp) {
        av.x = tx;
        av.y = ty;
        av.path.shift();
        if (!av.path.length) {
          this.pathG.innerHTML = "";
          const L = av.goal;
          av.goal = null;
          av.moving = false;
          if (L) this.timers.push(window.setTimeout(() => !this.disposed && this.h().onArrive(L), 120));
        }
      } else {
        av.x += (dx / d) * sp;
        av.y += (dy / d) * sp;
      }
      mv = true;
    }
    av.moving = mv && (av.path.length > 0 || !!(mx || my));
    if (mv) {
      const s = mx - my;
      if (Math.abs(s) > 0.02) av.face = s > 0 ? 1 : -1;
      av.walk += dt * 11;
      av.mx = mx;
      av.my = my;
      this.footprint();
    }
    if (mv || av.moving !== av.wasM) {
      this.drawAv();
      this.prox();
    }
    av.wasM = av.moving;
  }

  private footprint() {
    const { av } = this;
    if (Math.hypot(av.x - av.lfx, av.y - av.lfy) < 0.32) return;
    av.lfx = av.x;
    av.lfy = av.y;
    av.fp ^= 1;
    const l = Math.hypot(av.mx, av.my) || 1;
    const o = av.fp ? 0.09 : -0.09;
    const x = av.x - (av.my / l) * o;
    const y = av.y + (av.mx / l) * o;
    this.fps.insertAdjacentHTML(
      "beforeend",
      `<g ${flat(x, y)}><ellipse class="fp" rx="5.5" ry="3" fill="#5E7799" opacity=".5" transform="rotate(${r1(Math.atan2(av.my, av.mx) * 57.3)})"/></g>`,
    );
    if (this.fps.children.length > 40) this.fps.firstChild?.remove();
  }

  private prox() {
    const { av } = this;
    let best: SceneLoc | null = null;
    let bd = 1e9;
    for (const L of Object.values(LOCATIONS)) {
      const raw = Math.hypot(av.x - L.x, av.y - L.y);
      const d = raw * (L.id === "tree" ? 0.55 : 1);
      if (raw < L.r && d < bd) {
        bd = d;
        best = L;
      }
    }
    const id = best?.id ?? null;
    if (id !== this.near) {
      this.near = id;
      this.root.querySelectorAll(".lbl").forEach((l) => l.classList.toggle("hot", !!id && (l as HTMLElement).dataset.loc === id));
      this.h().onNear(id);
    }
  }

  // ---------- vật trang trí ----------
  private ornMarkup(o: OrnItem, cls = "") {
    const s = SLOTS[o.slot];
    return `<g class="orn ${cls}" data-i="${o.slot}" transform="translate(${s.x},${s.y})"><circle class="oh" r="18" fill="url(#gHalo)"/><circle class="rg" r="14"/><g class="oi">${ornSVG(o.shape, o.color)}</g><circle r="13" fill="transparent"/></g>`;
  }
  private ornEl(slot: number) {
    return this.root.querySelector(`.orn[data-i="${slot}"]`);
  }

  /** Đồng bộ danh sách vật trang trí trên cây (chỉ chạm phần thay đổi). `pop` = slot vừa hiện, có hiệu ứng bật. */
  setOrnaments(list: OrnItem[], pop = -1) {
    const next = new Map(list.map((o) => [o.slot, `${o.shape}:${o.color}`]));
    for (const [slot] of this.ornKeys) if (!next.has(slot)) this.ornEl(slot)?.remove();
    for (const o of list) {
      const key = next.get(o.slot)!;
      if (this.ornKeys.get(o.slot) === key) continue;
      this.ornEl(o.slot)?.remove();
      this.hosts.get(SLOTS[o.slot].h)?.insertAdjacentHTML("beforeend", this.ornMarkup(o, o.slot === pop ? "pop new" : ""));
    }
    this.ornKeys = next;
    if (this.selected >= 0) this.ornEl(this.selected)?.classList.add("sel");
    if (this.hovered >= 0) this.ornEl(this.hovered)?.classList.add("hov");
  }

  setSelected(slot: number) {
    if (this.selected >= 0) this.ornEl(this.selected)?.classList.remove("sel");
    this.selected = slot;
    if (slot >= 0) this.ornEl(slot)?.classList.add("sel");
    else this.root.querySelectorAll(".orn.new").forEach((o) => o.classList.remove("new"));
  }
  setHovered(slot: number) {
    if (this.hovered >= 0) this.ornEl(this.hovered)?.classList.remove("hov");
    this.hovered = slot;
    if (slot >= 0) this.ornEl(slot)?.classList.add("hov");
  }

  // ---------- con trỏ, bàn phím ----------
  private bindPointer() {
    const w = this.world;
    let pd: { x: number; y: number } | null = null;
    const on = (t: EventTarget, type: string, fn: (e: PointerEvent) => void) => {
      t.addEventListener(type, fn as EventListener);
      this.cleanup.push(() => t.removeEventListener(type, fn as EventListener));
    };
    on(w, "pointerdown", (e) => {
      pd = { x: e.clientX, y: e.clientY };
    });
    on(w, "pointerup", (e) => {
      if (!pd) return;
      const moved = Math.hypot(e.clientX - pd.x, e.clientY - pd.y);
      pd = null;
      if (moved > 10) return;
      const t = e.target as Element;
      const o = t.closest(".orn") as HTMLElement | null;
      if (o) return this.h().onTap({ kind: "orn", slot: Number(o.dataset.i) });
      if (t.closest("#swordG")) return this.h().onTap({ kind: "sword" });
      const l = t.closest("[data-loc]") as HTMLElement | null;
      if (l && (l.dataset.loc === "tree" || l.dataset.loc === "mail")) return this.h().onTap({ kind: "loc", id: l.dataset.loc });
      const [x, y] = this.toWorld(e);
      this.h().onTap({ kind: "ground", x, y });
    });
    on(w, "pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const t = e.target as Element;
      if (t.closest(".orn,[data-loc],#swordG") || this.focus) {
        this.cursor.innerHTML = "";
        return;
      }
      const [x, y] = this.toWorld(e);
      const ok = walkable(x, y);
      this.cursor.innerHTML = `<g ${flat(x, y)}><rect x="-14" y="-14" width="28" height="28" rx="6" fill="${ok ? "#F2B84B" : "#A3262A"}" fill-opacity=".22" stroke="${ok ? "#F2B84B" : "#E06A6E"}" stroke-width="2.5"/></g>`;
    });
    on(w, "pointerleave", () => (this.cursor.innerHTML = ""));
    on(w, "pointerover", (e) => {
      const o = (e.target as Element).closest(".orn") as HTMLElement | null;
      if (o && e.pointerType === "mouse") this.h().onHover(Number(o.dataset.i));
    });
    on(w, "pointerout", (e) => {
      const o = (e.target as Element).closest(".orn") as HTMLElement | null;
      if (o && !o.contains(e.relatedTarget as Node | null)) this.h().onHover(-1);
    });
  }

  private bindKeys() {
    const down = (e: KeyboardEvent) => {
      const tg = (e.target as HTMLElement | null)?.tagName;
      if (tg === "TEXTAREA" || tg === "INPUT" || this.blocked || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = KEY_MAP[e.code];
      if (!k) return;
      this.keys.add(k);
      e.preventDefault();
      this.h().onMoveKey();
    };
    const up = (e: KeyboardEvent) => {
      const k = KEY_MAP[e.code];
      if (k) this.keys.delete(k);
    };
    const blur = () => this.keys.clear();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    this.cleanup.push(() => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    });
  }

  private fitLabels() {
    this.root.querySelectorAll<SVGGElement>(".lbl").forEach((g) => {
      const t = g.querySelector<SVGTextElement>(".ltx");
      const pb = g.querySelector(".lbg");
      const pc = g.querySelector(".ldot");
      const pg = g.querySelector(".lic");
      if (!t || !pb || !pc || !pg) return;
      const W = t.getComputedTextLength() + 52;
      pb.setAttribute("x", String(-W / 2));
      pb.setAttribute("width", String(W));
      pc.setAttribute("cx", String(-W / 2 + 17));
      pg.setAttribute("transform", `translate(${-W / 2 + 17},0)`);
      t.setAttribute("x", String(-W / 2 + 36));
    });
  }

  // ---------- tuyết + tiền cảnh ----------
  private makeFlake(y?: number) {
    const l = Math.random();
    return { x: Math.random() * this.vw, y: y ?? Math.random() * this.vh, l, r: 0.7 + l * l * 3.4, v: 16 + l * 44, ph: Math.random() * 6.3, a: 0.3 + l * 0.55 };
  }
  private snowSize() {
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.snow.width = this.vw * this.dpr;
    this.snow.height = this.vh * this.dpr;
    this.flakes = Array.from({ length: Math.min(240, Math.round((this.vw * this.vh) / 6500)) }, () => this.makeFlake());
  }
  private snowStep(dt: number) {
    const { ctx, vw, vh, cam } = this;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, vw, vh);
    const dX = (cam.x - this.pcx) * cam.z;
    const dY = (cam.y - this.pcy) * cam.z;
    const t = performance.now() / 1000;
    const m = this.reduced ? 0 : 1;
    this.pcx = cam.x;
    this.pcy = cam.y;
    for (const f of this.flakes) {
      f.y += f.v * dt * m - dY * f.l * 0.5;
      f.x += (Math.sin(t * 0.7 + f.ph) * 10 * (0.4 + f.l) + 5) * dt * m - dX * f.l * 0.5;
      if (f.y > vh + 10) Object.assign(f, this.makeFlake(-10));
      else if (f.y < -12) f.y = vh + 8;
      if (f.x > vw + 12) f.x = -10;
      else if (f.x < -12) f.x = vw + 10;
      const s = f.r * 2.8;
      ctx.globalAlpha = f.a;
      ctx.drawImage(this.sprite, f.x - s / 2, f.y - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
  }
  private buildFg() {
    const { vw, vh, isM } = this;
    const sc = isM ? 0.5 : Math.min(1, vh / 900);
    const tree = (x: number, y: number, fl: number) => {
      let s = `<g transform="translate(${x},${y}) scale(${fl * sc},${sc})">`;
      [[-430, -260, 150], [-330, -140, 210], [-220, -10, 270], [-110, 120, 320]].forEach(([t, b, w]) => {
        s += `<path d="${tierPath(t, b, w, 16)}" fill="#04101E"/>` + String(snowClumps(b, w, 16, 1.3)).replace(/#F1F6FB/g, "#9FB3CC").replace(/#DCE7F2/g, "#7D93B0");
      });
      return s + "</g>";
    };
    let b = "";
    for (let k = 0; k < 9; k++) {
      const left = k % 2;
      const x = left ? vw - 20 - Math.random() * 170 * sc : 20 + Math.random() * 170 * sc;
      const y = vh - 30 - Math.random() * 240 * sc;
      const r = (6 + Math.random() * 18) * sc;
      b += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="url(#gGlow)" opacity=".55"/>`;
    }
    this.fg.setAttribute("viewBox", `0 0 ${vw} ${vh}`);
    this.fg.innerHTML = tree(-70, vh + 70, 1) + tree(vw + 70, vh + 70, -1) + b;
  }

  // ---------- vòng lặp ----------
  private frame = (t: number) => {
    if (this.disposed) return;
    const dt = Math.min(0.05, (t - this.lastT) / 1000);
    this.lastT = t;
    this.step(dt);
    const g = this.goal();
    const k = this.reduced ? 1 : 1 - Math.exp(-dt * (this.camT || this.focus ? 5 : 4));
    this.cam.x += (g.x - this.cam.x) * k;
    this.cam.y += (g.y - this.cam.y) * k;
    this.cam.z += (g.z - this.cam.z) * k;
    this.applyCam();
    this.snowStep(dt);
    this.raf = requestAnimationFrame(this.frame);
  };
}
