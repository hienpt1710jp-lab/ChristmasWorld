// SCR-015 Quảng trường Giáng sinh (CHG-021) – ghép cảnh isometric (engine) với các thẻ React.
// Nguồn thiết kế: docs/design/prototype/christmas-plaza.html + PLAZA_DESIGN_SPEC.md.
// Bài mặc định ẩn danh; người chúc có thể tự nhập tên hiển thị cho từng bài (CHG-024) — tên đó không gắn với tài khoản, API không có trường tài khoản nào.
import { useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import type { CreatePostResponse, PlazaStateDto, PostDto, PostsResponse } from "../../../shared/api-types";
import { signatureLabel, slotOfIndex as slotFor } from "../../../shared/plaza";
import { MusicToggle, AccountMenu } from "../components/shell";
import { ApiError, api } from "../lib/api";
import { qk, useMe, usePlazaPosts, usePlazaState, useReducedMotion } from "../lib/queries";
import { useToast } from "../lib/toast";
import { PlazaEngine, SLOT_COUNT, slotHost, type EngineHandlers, type Goal, type LocId, type OrnItem, type Tap } from "../plaza/engine";
import { burst, flyOrb, makeOrb, sleep } from "../plaza/fx";
import {
  Collection,
  EmptyCard,
  ErrorScreen,
  fmtWhen,
  HintCard,
  LoadingScreen,
  Pad,
  PadToggle,
  PIcon,
  PlacesPanel,
  PromptCard,
  QuickRow,
  ShareLetter,
  SuccessCard,
  SwordSecretDialog,
  TabBar,
  WishTag,
  type PromptSpec,
  type SendResult,
} from "../plaza/parts";
import { sceneMarkup } from "../plaza/scene";
import { opensSwordByKey } from "../plaza/swordSecret";
import "../plaza/plaza.css";

const HINT_KEY = "cw-plaza-welcomed";
const readSeen = () => {
  try {
    return localStorage.getItem(HINT_KEY) === "1";
  } catch {
    return false;
  }
};
const writeSeen = () => {
  try {
    localStorage.setItem(HINT_KEY, "1");
  } catch {
    /* bỏ qua */
  }
};
const SEND_FAILED = "Chưa gửi được — lời chúc của bạn vẫn còn nguyên ở đây. Thử lại nhé.";

type Hint = null | "welcome" | "readonly" | "before";

/** Trạng thái mới nhất cho trình nghe phím (đăng ký một lần) */
interface Live {
  tag: number;
  sel: number;
  succ: boolean;
  hint: boolean;
  focus: boolean;
  prompt: PromptSpec | null;
  blocked: boolean;
  closeTag: () => void;
  deselect: () => void;
  hideSucc: () => void;
  hideHint: () => void;
  openSword: () => void;
}

export function PlazaPage() {
  const me = useMe().data!.user!;
  const nav = useNavigate();
  const qc = useQueryClient();
  const toast = useToast();
  const reduced = useReducedMotion();
  const [params, setParams] = useSearchParams();
  const stateQ = usePlazaState();
  const postsQ = usePlazaPosts();
  const markup = useMemo(() => sceneMarkup(), []);

  const rootRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<PlazaEngine | null>(null);
  const [engine, setEngine] = useState<PlazaEngine | null>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const miniRef = useRef<HTMLDivElement>(null);
  const tagRef = useRef<HTMLDivElement>(null);
  const stringsRef = useRef<SVGSVGElement>(null);
  const popRef = useRef(-1);
  const alive = useRef(true);

  // ---- dữ liệu ----
  const plaza = stateQ.data;
  const phase = plaza?.phase ?? "open";
  const canPost = plaza?.canPost ?? false;
  const bonusOn = !!plaza?.bonusEnabled && canPost;
  const claimed = !!plaza?.bonusClaimedToday;
  // CHG-029: số lượt thưởng hôm nay (14/12 = 2)
  const amt = plaza?.bonusAmount ?? 1;
  const pages = postsQ.data?.pages;
  const all = useMemo(() => {
    const seen = new Set<string>();
    return (pages ?? []).flatMap((p) => p.posts).filter((p) => (seen.has(p.id) ? false : (seen.add(p.id), true)));
  }, [pages]);
  const total = Math.max(pages?.[0]?.total ?? 0, all.length);

  /** Vị trí vật trang trí ổn định khi có bài mới (BR-038) – xem `slotOfIndex` ở shared/plaza.ts */
  const slotOfIndex = useCallback((i: number) => slotFor(i, total, SLOT_COUNT), [total]);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const tree = useMemo(() => all.slice(0, SLOT_COUNT).map((post, i) => ({ post, slot: slotOfIndex(i) })), [all, slotOfIndex]);
  const slotPost = useMemo(() => new Map(tree.map((t) => [t.slot, t.post])), [tree]);
  const postSlot = useMemo(() => new Map(tree.map((t) => [t.post.id, t.slot])), [tree]);
  const order = useMemo(() => tree.filter((t) => t.post.id !== pendingId).map((t) => t.slot), [tree, pendingId]);
  const items = useMemo<OrnItem[]>(() => tree.filter((t) => t.post.id !== pendingId).map((t) => ({ slot: t.slot, shape: t.post.shape, color: t.post.color })), [tree, pendingId]);
  const shown = total - (pendingId ? 1 : 0);

  // ---- trạng thái giao diện ----
  const [isM, setIsM] = useState(false);
  const [focus, setFocus] = useState(false);
  const [near, setNear] = useState<LocId | null>(null);
  const [dismissed, setDismissed] = useState<LocId | null>(null);
  const [sel, setSel] = useState(-1);
  const [mini, setMini] = useState(false);
  const [tag, setTag] = useState(-1);
  const [hov, setHov] = useState(-1);
  const [coll, setColl] = useState(false);
  const [share, setShare] = useState(false);
  const [succ, setSucc] = useState<{ post: PostDto; got: boolean } | null>(null);
  const [sword, setSword] = useState(false); // CHG-034: popup tính năng ẩn – không lưu trạng thái, lần nào bấm cũng mở
  const [hint, setHint] = useState<Hint>(null);
  const [padOn, setPadOn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [pct, setPct] = useState(0);

  const failed = (stateQ.isError || postsQ.isError) && !(stateQ.data && postsQ.data);
  const ready = !!stateQ.data && !!postsQ.data;

  // ---- engine ----
  const live = useRef<Live>(null as unknown as Live);
  const h = useRef<EngineHandlers>(null as unknown as EngineHandlers);

  const deselect = () => {
    setSel(-1);
    setMini(false);
    engineRef.current?.setSelected(-1);
    if (stringsRef.current) stringsRef.current.innerHTML = "";
  };
  const select = (slot: number, preview: boolean) => {
    deselect();
    setSel(slot);
    setMini(preview);
    engineRef.current?.setSelected(slot);
  };
  const openTag = (slot: number) => {
    select(slot, false);
    setTag(slot);
  };
  const closeTag = () => {
    if (tag < 0) return;
    setTag(-1);
    deselect();
  };
  const hideHint = () => {
    if (!hint) return;
    if (hint === "welcome") writeSeen();
    setHint(null);
  };
  const hideSucc = () => setSucc(null);
  const openColl = () => {
    setShare(false);
    closeTag();
    hideSucc();
    hideHint();
    setColl(true);
  };
  const openShare = () => {
    if (share) return;
    if (!canPost) {
      toast(phase === "before" ? "Quảng trường chưa mở – hẹn bạn từ ngày 01/12." : "Quảng trường mở để ngắm – cảm ơn mọi lời chúc mùa này.", { icon: "info" });
      return;
    }
    hideHint();
    closeTag();
    hideSucc();
    setColl(false);
    setShare(true);
  };
  const goTo = (id: LocId) => {
    closeTag();
    hideHint();
    setDismissed(null);
    engineRef.current?.goTo(id);
  };
  const openSword = () => {
    if (share || coll || loading) return; // đang đi tới đá thì người dùng đã mở lớp khác
    closeTag();
    deselect();
    hideHint();
    hideSucc();
    engineRef.current?.stopWalking();
    setSword(true);
  };
  const act = (id: Goal) => {
    if (id === "sword") openSword();
    else if (id === "tree") engineRef.current?.setFocus(true);
    else openShare();
  };
  const toCalendar = () => nav("/");
  const stepTag = (d: number) => {
    const k = order.indexOf(tag);
    if (k < 0) return;
    const slot = order[(k + d + order.length) % order.length];
    engineRef.current?.followSlot(slot);
    openTag(slot);
  };

  h.current = {
    onLayout: ({ isM: m }) => setIsM(m),
    onNear: (id) => {
      setNear(id);
      if (!id) setDismissed(null);
    },
    onArrive: act,
    onCamera: () => follow(),
    onHover: (slot) => setHov(slot),
    onFocus: (on) => {
      setFocus(on);
      if (!on) {
        setTag(-1);
        deselect();
      }
    },
    onMoveKey: () => hideHint(),
    onTap: (t: Tap) => {
      hideHint();
      const e = engineRef.current!;
      if (t.kind === "orn") {
        if (isM && sel !== t.slot && tag < 0) select(t.slot, true);
        else openTag(t.slot);
        return;
      }
      if (t.kind === "sword") {
        closeTag();
        deselect();
        hideSucc();
        setDismissed(null);
        e.goToSword();
        return;
      }
      if (tag >= 0 || sel >= 0) {
        closeTag();
        deselect();
        return;
      }
      if (t.kind === "loc") return goTo(t.id);
      if (e.focus) e.setFocus(false);
      e.clearCamTarget();
      setDismissed(null);
      e.walkTo(t.x, t.y);
    },
  };

  useEffect(() => {
    const root = rootRef.current!;
    alive.current = true;
    const e = new PlazaEngine(root, () => h.current);
    engineRef.current = e;
    e.place(14.6, 14.6);
    e.setFocus(true, true); // mở màn: camera bắt đầu từ cây rồi kéo ra (hoạt ảnh vào quảng trường)
    setEngine(e);
    return () => {
      alive.current = false;
      e.dispose();
      engineRef.current = null;
      setEngine(null);
    };
  }, []);

  // đồng bộ vật trang trí trên cây
  useEffect(() => {
    if (!engine) return;
    engine.setOrnaments(items, popRef.current);
    popRef.current = -1;
  }, [engine, items]);

  useEffect(() => engine?.setBlocked(share || coll || loading || sword), [engine, share, coll, loading, sword]);
  useEffect(() => {
    rootRef.current?.classList.toggle("dim", sel >= 0);
  }, [sel]);

  // ---- thanh tải + vào quảng trường ----
  useEffect(() => {
    if (!loading || ready || failed) return;
    const t = setInterval(() => setPct((p) => Math.min(90, p + (p < 45 ? 4 : 1.5))), 60);
    return () => clearInterval(t);
  }, [loading, ready, failed]);
  useEffect(() => {
    if (!ready || !loading || !engine) return;
    setPct(100);
    const t = setTimeout(
      () => {
        setLoading(false);
        engine.setFocus(false);
        const mode: Hint = phase === "readonly" ? "readonly" : phase === "before" ? "before" : readSeen() ? null : "welcome";
        if (mode) setTimeout(() => alive.current && setHint(mode), reduced ? 0 : 1300);
      },
      reduced ? 0 : 450,
    );
    return () => clearTimeout(t);
  }, [ready, loading, engine, phase, reduced]);

  // Từ tab "Lời chúc" của Lịch (mobile): /plaza?collection=1
  useEffect(() => {
    if (loading || params.get("collection") !== "1") return;
    setParams({}, { replace: true });
    setColl(true);
  }, [loading, params, setParams]);

  // ---- thẻ treo / gợi ý bám theo vật trang trí ----
  const follow = () => {
    const e = engineRef.current;
    if (!e) return;
    const { vw, vh } = e;
    if (hov >= 0 && tipRef.current) {
      const [x, y] = e.ornPos(hov);
      tipRef.current.style.left = `${x}px`;
      tipRef.current.style.top = `${y}px`;
    }
    if (sel < 0) return;
    const [x, y] = e.ornPos(sel);
    let path = "";
    const m = miniRef.current;
    if (m && !isM) {
      m.style.left = `${Math.min(vw - 262, Math.max(12, x - 125))}px`;
      m.style.top = `${Math.min(vh - 170, y + 26)}px`;
    }
    const t = tagRef.current;
    if (t && !isM) {
      const w = 340;
      const hh = t.offsetHeight;
      const right = x + 60 + w < vw - 16;
      t.classList.toggle("flip", !right);
      const L = right ? x + 60 : x - 60 - w;
      const top = Math.max(92, Math.min(vh - hh - 16, y - hh / 2));
      t.style.left = `${L}px`;
      t.style.top = `${top}px`;
      const hx = right ? L + 18 : L + w - 18;
      const hy = top + hh / 2;
      const r1 = (n: number) => Math.round(n * 10) / 10;
      path = `M${r1(x)},${r1(y - 12)}C${r1(x + (hx - x) * 0.35)},${r1(y - 40)} ${r1(hx - (hx - x) * 0.3)},${r1(hy + 40)} ${r1(hx)},${r1(hy)}`;
    }
    if (stringsRef.current) {
      stringsRef.current.innerHTML = path
        ? `<path d="${path}" fill="none" stroke="#C9A35A" stroke-width="2.2"/><path d="${path}" fill="none" stroke="#FFE7A8" stroke-width=".8" opacity=".8"/>`
        : "";
    }
  };
  useLayoutEffect(follow);

  // ---- gửi bài + lời chúc bay lên cây ----
  const flight = async (r: CreatePostResponse, slot: number, rect: { x: number; y: number }) => {
    const e = engineRef.current;
    const root = rootRef.current;
    const fxl = root?.querySelector<HTMLElement>("#fxl");
    if (!e || !root || !fxl) {
      setPendingId(null);
      setShare(false);
      return;
    }
    const orb = makeOrb(fxl, rect.x, rect.y, reduced);
    root.querySelector("#share")?.classList.add("fold");
    await sleep(reduced ? 0 : 400);
    if (!alive.current) return orb.remove();
    setShare(false);
    if (slotHost(slot) === "t") e.setFocus(true);
    else e.focusSlot(slot);
    await sleep(reduced ? 0 : 700);
    if (!alive.current) return orb.remove();
    const [ex, ey] = e.ornPos(slot);
    if (!reduced) await flyOrb(fxl, orb, rect.x, rect.y, ex, ey, 1050);
    orb.remove();
    if (!alive.current) return;
    popRef.current = slot;
    setPendingId(null);
    burst(fxl, ex, ey);
    await sleep(reduced ? 0 : 450);
    if (alive.current) setSucc({ post: r.post, got: r.bonusGranted });
  };

  const onSend = async (content: string, signature: string | null): Promise<SendResult> => {
    const root = rootRef.current!;
    const ta = root.querySelector("#msg");
    const ar = root.getBoundingClientRect();
    const k = ar.width / (engineRef.current?.vw || ar.width);
    const rc = ta?.getBoundingClientRect();
    const rect = rc ? { x: (rc.left - ar.left + rc.width / 2) / k, y: (rc.top - ar.top + rc.height / 2) / k } : { x: ar.width / 2, y: ar.height / 2 };
    try {
      const r = await api<CreatePostResponse>("/api/plaza/posts", { json: { content, signature } });
      try {
        localStorage.removeItem("cw-plaza-draft");
      } catch {
        /* bỏ qua */
      }
      const newTotal = Math.max(pages?.[0]?.total ?? 0, all.length) + 1;
      setPendingId(r.post.id); // giữ vật trang trí mới ẩn tới khi quả cầu bay chạm cây
      qc.setQueryData<InfiniteData<PostsResponse, string | undefined>>(qk.plazaPosts, (old) =>
        old
          ? { ...old, pages: old.pages.map((pg, i) => ({ ...pg, total: pg.total + 1, posts: i === 0 ? [r.post, ...pg.posts.filter((p) => p.id !== r.post.id)] : pg.posts })) }
          : old,
      );
      qc.setQueryData<PlazaStateDto>(qk.plazaState, (s) => (s ? { ...s, bonusClaimedToday: r.bonusClaimedToday, bonusAvailable: false } : s));
      qc.invalidateQueries({ queryKey: qk.calendar }); // lượt thưởng hiện ở Lịch
      void flight(r, slotFor(0, newTotal, SLOT_COUNT), rect);
      return { ok: true };
    } catch (e) {
      if (e instanceof ApiError) {
        if (e.code === "VALIDATION") {
          if (e.fields.signature) return { ok: false, field: "signature", message: e.fields.signature };
          return { ok: false, field: "content", message: e.fields.content ?? e.message };
        }
        if (e.code === "PLAZA_READONLY" || e.code === "PLAZA_CLOSED") {
          qc.invalidateQueries({ queryKey: qk.plazaState });
          return { ok: false, message: e.message };
        }
      }
      return { ok: false, message: SEND_FAILED };
    }
  };

  // ---- gợi ý khi đến gần địa điểm ----
  const prompt = ((): PromptSpec | null => {
    const overlay = share || coll || !!succ || !!hint || loading || sword;
    if (!near || overlay || focus || tag >= 0 || sel >= 0 || dismissed === near) return null;
    if (near === "tree") {
      const desc = shown ? `${shown} lời chúc đang lấp lánh trên cây. Đến gần để đọc từng lời chúc.` : canPost ? "Cây thông đang chờ lời chúc đầu tiên. Hãy là người treo món trang trí đầu tiên!" : "Mùa này chưa có lời chúc nào trên cây.";
      return {
        icon: "tree",
        title: "Cây thông chung",
        desc,
        secondary: canPost ? { label: "Viết lời chúc", run: openShare } : { label: "Bộ sưu tập", run: openColl },
        primary: { label: "Ngắm cây", run: () => engineRef.current?.setFocus(true) },
      };
    }
    if (!canPost) return null; // từ 25/12 Hòm thư không còn nhận lời chúc (BR-039)
    return {
      icon: "mail",
      title: "Hòm thư Giáng sinh",
      desc: !bonusOn
        ? "Gửi lời chúc, điều ước hay tâm sự — mặc định ẩn danh, hoặc ghi tên bạn muốn."
        : claimed
          ? `Bạn đã nhận +${amt} lượt hôm nay. Vẫn có thể gửi thêm lời chúc — không cộng thêm lượt.`
          : `Gửi lời chúc, điều ước hay tâm sự — mặc định ẩn danh, hoặc ghi tên bạn muốn. Viết lời chúc hôm nay để nhận +${amt} lượt mở quà${amt > 1 ? " (duy nhất hôm nay)" : ""}.`,
      secondary: { label: "Để sau", run: () => setDismissed("mail") },
      primary: { label: "Viết lời chúc", run: openShare },
    };
  })();

  // ---- bàn phím: Esc, E ----
  // (khi popup tính năng ẩn mở, Esc và Tab do useModalBehavior trong SwordSecretDialog xử lý)
  live.current = { tag, sel, succ: !!succ, hint: !!hint, focus, prompt, blocked: loading || share || coll || sword, closeTag, deselect, hideSucc, hideHint, openSword };
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      const s = live.current;
      if (ev.key === "Escape") {
        if (s.tag >= 0) s.closeTag();
        else if (s.sel >= 0) s.deselect();
        else if (s.succ) s.hideSucc();
        else if (s.hint) s.hideHint();
        else if (s.focus) engineRef.current?.setFocus(false);
        return;
      }
      const tg = (ev.target as HTMLElement | null)?.tagName;
      if (tg === "TEXTAREA" || tg === "INPUT" || s.blocked || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const key = { code: ev.code, key: ev.key, repeat: ev.repeat, onBody: ev.target === document.body };
      if (opensSwordByKey(key, { near: !!engineRef.current?.isNearSword(), prompt: !!s.prompt })) {
        ev.preventDefault();
        s.openSword();
        return;
      }
      if (ev.code === "KeyE" && s.prompt) {
        ev.preventDefault();
        s.prompt.primary.run();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // ---- hiển thị ----
  const overlay = share || coll || !!succ || !!hint || loading || sword;
  const focusUi = focus && !loading;
  const qtHidden = isM && (coll || tag >= 0 || !!succ);
  const tagPost = tag >= 0 ? slotPost.get(tag) : undefined;
  const selPost = sel >= 0 ? slotPost.get(sel) : undefined;
  const hovPost = hov >= 0 ? slotPost.get(hov) : undefined;
  const showChip = !!plaza && bonusOn;

  const retry = () => {
    setPct(0);
    stateQ.refetch();
    postsQ.refetch();
  };

  const onSee = (p: PostDto) => {
    const slot = postSlot.get(p.id);
    if (slot == null || !engine) return;
    setColl(false);
    if (slotHost(slot) === "t") engine.setFocus(true);
    else {
      engine.setFocus(false);
      engine.focusSlot(slot);
    }
    setTimeout(() => alive.current && openTag(slot), reduced ? 0 : 650);
  };

  return (
    <div className="plaza" ref={rootRef}>
      <h1 className="sr">Quảng trường Giáng sinh</h1>
      <div id="sky" aria-hidden="true">
        <svg className="sk" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" dangerouslySetInnerHTML={{ __html: markup.sky.base }} />
        <svg className="sk st0" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" dangerouslySetInnerHTML={{ __html: markup.sky.tw }} />
      </div>
      <svg
        id="world"
        viewBox="-1500 -600 3000 2100"
        role="img"
        aria-label="Quảng trường Giáng sinh: cây thông lớn ở giữa và Hòm thư Giáng sinh. Có thể dùng danh sách Địa điểm và Bộ sưu tập lời chúc thay cho thao tác trên cảnh."
        dangerouslySetInnerHTML={{ __html: markup.world }}
      />
      <canvas id="snow" aria-hidden="true" />
      <svg id="fg" aria-hidden="true" />
      <div className="vig" />
      <svg id="strings" aria-hidden="true" ref={stringsRef} />
      <div id="fxl" aria-hidden="true" />

      <header className="hdr">
        <svg className="lights" id="lights" aria-hidden="true" />
        <div className="brand">Christmas World</div>
        <nav className="tabs" aria-label="Điều hướng chính">
          <button onClick={toCalendar}>
            <PIcon name="cal" />
            Lịch Advent
          </button>
          <button className="on" aria-current="page">
            <PIcon name="tree" />
            Quảng trường
          </button>
        </nav>
        <div className="hr">
          {showChip && (
            <button
              className={`chip${claimed ? " done" : ""}`}
              data-s={claimed ? "Đã nhận" : `+${amt}`}
              aria-label={claimed ? "Đã nhận lượt thưởng chia sẻ hôm nay" : `Chia sẻ một lời chúc để nhận thêm ${amt} lượt mở quà hôm nay`}
              onClick={() => (claimed ? toast(`Bạn đã nhận +${amt} lượt hôm nay. Ngày mai chia sẻ tiếp để nhận lượt mới nhé.`, { icon: "gift" }) : openShare())}
            >
              <PIcon name="gift" />
              <span>{claimed ? `Đã nhận +${amt} lượt hôm nay` : `Chia sẻ để nhận +${amt} lượt`}</span>
            </button>
          )}
          <MusicToggle size={40} />
          <AccountMenu me={me} />
        </div>
      </header>

      {focusUi && (
        <div className="fbar">
          <PIcon name="eye" />
          <span>
            <b>Cây thông chung</b> · <span>{shown}</span> lời chúc · nhấn vào một vật trang trí để đọc
          </span>
          <button className="btn sm ghost" onClick={() => engine?.setFocus(false)}>
            <PIcon name="exit" />
            Rời cây
          </button>
        </div>
      )}

      <PlacesPanel count={shown} near={near} canPost={canPost} onGo={goTo} onCollection={openColl} />
      {!qtHidden && <QuickRow near={near} onGo={goTo} />}
      {prompt && <PromptCard spec={prompt} />}
      {hint && <HintCard mode={hint} bonus={bonusOn} amount={amt} onOk={hideHint} />}
      {shown === 0 && !overlay && !focusUi && !prompt && ready && <EmptyCard canPost={canPost} bonus={bonusOn} onWrite={openShare} />}

      {hovPost && !isM && (
        <div className="tip" ref={tipRef}>
          Đọc lời chúc
        </div>
      )}
      {selPost && mini && !tagPost && (
        <div className="mini" ref={miniRef}>
          <span>
            {signatureLabel(selPost.signature)} · {fmtWhen(selPost.createdAt)}
          </span>
          <p>{selPost.content}</p>
          <button className="btn sm red" onClick={() => openTag(sel)}>
            Đọc lời chúc
          </button>
        </div>
      )}
      {tagPost && <WishTag tagRef={tagRef} post={tagPost} index={order.indexOf(tag)} total={order.length} onPrev={() => stepTag(-1)} onNext={() => stepTag(1)} onClose={closeTag} />}

      {share && plaza && <ShareLetter bonus={bonusOn} amount={amt} claimed={claimed} today={plaza.today} isM={isM} onClose={() => setShare(false)} onSend={onSend} />}
      {succ && <SuccessCard post={succ.post} amount={amt} bonusOn={bonusOn} got={succ.got} onStay={hideSucc} onGo={() => (hideSucc(), succ.got && bonusOn ? toCalendar() : openShare())} />}
      {coll && (
        <Collection
          posts={all}
          total={shown}
          canPost={canPost}
          onTree={(p) => postSlot.has(p.id) && p.id !== pendingId}
          hasMore={!!postsQ.hasNextPage}
          loadingMore={postsQ.isFetchingNextPage}
          loadMore={() => void postsQ.fetchNextPage()}
          onClose={() => setColl(false)}
          onSee={onSee}
          onWrite={openShare}
        />
      )}

      {sword && <SwordSecretDialog isM={isM} onClose={() => setSword(false)} />}

      {!qtHidden && <PadToggle on={padOn} onClick={() => setPadOn((v) => !v)} />}
      <Pad shown={padOn && isM && !qtHidden && !share} press={(k, on) => engine?.pad(k, on)} />
      <TabBar onCalendar={toCalendar} onCollection={openColl} />

      {loading && !failed && <LoadingScreen pct={pct} />}
      {failed && <ErrorScreen onRetry={retry} onCalendar={toCalendar} />}
    </div>
  );
}
