// Quảng trường Giáng sinh (CHG-021): các thẻ / hộp thoại của SCR-015, SCR-016, DLG-010, SCR-017.
// Markup và tên class theo prototype (plaza.css); chữ theo SCREEN_SPECIFICATION.
import { useEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from "react";
import type { PostDto } from "../../../shared/api-types";
import { vnParts } from "../../../shared/calendar";
import { checkPostContent, checkSignature, ORNAMENT_SHAPES, POST_MAX, postLength, SHAPE_LABEL, SHAPE_NOUN, SIGNATURE_MAX, signatureLabel, type OrnamentShape } from "../../../shared/plaza";
import { useModalBehavior } from "../components/ui";
import { IC, ornSVG } from "./scene";
import { SWORD_LINK_URL, swordCta, swordTileSvg } from "./swordSecret";

const ICONS = IC as Record<string, string>;
const iconPath = (n: string) => ICONS[n] ?? "";

export function PIcon({ name }: { name: string }) {
  return (
    <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
      <path d={iconPath(name)} />
    </svg>
  );
}

export function OrnIcon({ shape, color, px }: { shape: string; color: number; px: number }) {
  return <svg width={px} height={px} viewBox="-12 -14 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ornSVG(shape, color) }} />;
}

/** "dd/mm · hh:mm" theo giờ Việt Nam */
export function fmtWhen(iso: string): string {
  const p = vnParts(new Date(iso));
  const z = (n: number) => String(n).padStart(2, "0");
  return `${z(p.day)}/${z(p.month)} · ${z(p.hour)}:${z(p.minute)}`;
}

// ---------- Thẻ gợi ý khi đến gần địa điểm ----------
export interface PromptSpec {
  icon: string;
  title: string;
  desc: string;
  secondary: { label: string; run: () => void };
  primary: { label: string; run: () => void };
}
export function PromptCard({ spec }: { spec: PromptSpec }) {
  return (
    <div className="prompt card" role="region" aria-live="polite" aria-labelledby="prT">
      <div className="pr-i">
        <PIcon name={spec.icon} />
      </div>
      <div className="pr-t">
        <b id="prT">{spec.title}</b>
        <p>{spec.desc}</p>
      </div>
      <div className="pr-a">
        <button className="btn sm ghost" onClick={spec.secondary.run}>
          {spec.secondary.label}
        </button>
        <button className="btn sm gold" onClick={spec.primary.run}>
          {spec.primary.label}
        </button>
      </div>
      <span className="kh">
        Phím <kbd>E</kbd>
      </span>
    </div>
  );
}

// ---------- Thẻ chào / thẻ chỉ-xem ----------
export function HintCard({ mode, bonus, amount = 1, onOk }: { mode: "welcome" | "readonly" | "before"; bonus: boolean; amount?: number; onOk: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const t = setTimeout(() => ref.current?.querySelector<HTMLElement>("button")?.focus({ preventScroll: true }), 40);
    return () => clearTimeout(t);
  }, []);
  return (
    <div ref={ref} className="hint card" role="dialog" aria-labelledby="hintT">
      <h2 id="hintT">{mode === "welcome" ? "Chào mừng tới Quảng trường Giáng sinh" : mode === "readonly" ? "Mùa Giáng sinh đã khép lại" : "Quảng trường chưa mở cửa"}</h2>
      {mode === "readonly" && <p>Quảng trường mở để ngắm – cảm ơn mọi lời chúc mùa này.</p>}
      {mode === "before" && <p>Quảng trường mở từ ngày 01/12 – hẹn bạn nhé. Bạn vẫn đi dạo ngắm cây được.</p>}
      <p className="d-only">
        Nhấn vào mặt đất để dạo bước, hoặc dùng <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> / phím mũi tên. Nhấn vào cây thông, hòm thư… để tương tác.
      </p>
      <p className="m-only">Chạm vào mặt đất để đi. Chạm vào cây thông, hòm thư… để tương tác.</p>
      {mode === "welcome" && (
        <p>
          Gửi một lời chúc ở <b>Hòm thư</b> — nó sẽ hoá thành vật trang trí trên cây
          {bonus ? (
            <>
              , và bạn được <b>+{amount} lượt mở quà</b> hôm nay{amount > 1 ? " (duy nhất hôm nay)" : ""}.
            </>
          ) : (
            "."
          )}
        </p>
      )}
      <button className="btn gold" onClick={onOk}>
        Bắt đầu dạo
      </button>
    </div>
  );
}

export function EmptyCard({ canPost, bonus, onWrite }: { canPost: boolean; bonus: boolean; onWrite: () => void }) {
  return (
    <div className="empty card">
      <div className="em-i">
        <PIcon name="spark" />
      </div>
      <div>
        <b>Cây thông đang chờ lời chúc đầu tiên</b>
        <p>{canPost ? `Hãy là người đầu tiên treo một lời chúc lên cây${bonus ? " — và nhận thêm 1 lượt mở quà hôm nay" : ""}.` : "Mùa này chưa có lời chúc nào được treo lên cây."}</p>
      </div>
      {canPost && (
        <button className="btn sm gold" onClick={onWrite}>
          <PIcon name="pen" />
          Viết lời chúc đầu tiên
        </button>
      )}
    </div>
  );
}

// ---------- Panel Địa điểm (desktop) + hàng đi nhanh (mobile) ----------
export function PlacesPanel({ count, near, canPost, onGo, onCollection }: { count: number; near: string | null; canPost: boolean; onGo: (id: "tree" | "mail") => void; onCollection: () => void }) {
  return (
    <aside className="places card" aria-label="Địa điểm trong quảng trường">
      <div className="ph">
        <b>Quảng trường Giáng sinh</b>
        <span>{count} lời chúc đang lấp lánh</span>
      </div>
      <button className={`pl${near === "tree" ? " near" : ""}`} onClick={() => onGo("tree")}>
        <span className="pi">
          <PIcon name="tree" />
        </span>
        <span>
          <b>Cây thông chung</b>
          <span>Ngắm và đọc lời chúc</span>
        </span>
      </button>
      <button className={`pl${near === "mail" ? " near" : ""}`} onClick={() => onGo("mail")}>
        <span className="pi">
          <PIcon name="mail" />
        </span>
        <span>
          <b>Hòm thư Giáng sinh</b>
          <span>{canPost ? "Viết lời chúc · mặc định ẩn danh" : "Chỉ xem từ 25/12"}</span>
        </span>
      </button>
      <button className="pl" onClick={onCollection}>
        <span className="pi">
          <PIcon name="star" />
        </span>
        <span>
          <b>Bộ sưu tập lời chúc</b>
          <span>Đọc mọi lời chúc</span>
        </span>
      </button>
      <div className="keys">
        <kbd>W</kbd>
        <kbd>A</kbd>
        <kbd>S</kbd>
        <kbd>D</kbd>
        <span>hoặc nhấn mặt đất để đi</span>
      </div>
    </aside>
  );
}

export function QuickRow({ near, onGo }: { near: string | null; onGo: (id: "tree" | "mail") => void }) {
  return (
    <div className="qt" aria-label="Đi nhanh tới">
      <button className={near === "tree" ? "near" : ""} onClick={() => onGo("tree")}>
        <PIcon name="tree" />
        Cây thông
      </button>
      <button className={near === "mail" ? "near" : ""} onClick={() => onGo("mail")}>
        <PIcon name="mail" />
        Hòm thư
      </button>
    </div>
  );
}

export function Pad({ shown, press }: { shown: boolean; press: (k: "up" | "down" | "left" | "right", on: boolean) => void }) {
  const keys: ["up" | "down" | "left" | "right", string, string][] = [
    ["up", "Đi lên", "up"],
    ["left", "Sang trái", "chevL"],
    ["right", "Sang phải", "chevR"],
    ["down", "Đi xuống", "down"],
  ];
  const [on, setOn] = useState<string | null>(null);
  return (
    <>
      {shown && (
        <div className="pad">
          {keys.map(([k, label, icon]) => (
            <button
              key={k}
              className={on === k ? "on" : ""}
              aria-label={label}
              onPointerDown={(e) => {
                e.preventDefault();
                setOn(k);
                press(k, true);
              }}
              onPointerUp={() => (setOn(null), press(k, false))}
              onPointerLeave={() => (setOn(null), press(k, false))}
              onPointerCancel={() => (setOn(null), press(k, false))}
            >
              <PIcon name={icon} />
            </button>
          ))}
        </div>
      )}
    </>
  );
}

export function PadToggle({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <button className="padT" aria-pressed={on} aria-label={on ? "Ẩn phím di chuyển" : "Hiện phím di chuyển"} onClick={onClick}>
      <PIcon name="joy" />
    </button>
  );
}

export function TabBar({ onCalendar, onCollection }: { onCalendar: () => void; onCollection: () => void }) {
  return (
    <nav className="tabbar" aria-label="Điều hướng chính">
      <button onClick={onCalendar}>
        <PIcon name="cal" />
        Lịch Advent
      </button>
      <button className="on" aria-current="page">
        <PIcon name="tree" />
        Quảng trường
      </button>
      <button onClick={onCollection}>
        <PIcon name="star" />
        Lời chúc
      </button>
    </nav>
  );
}

// ---------- Thư chia sẻ (SCR-016) ----------
const DRAFT_KEY = "cw-plaza-draft";
export const readDraft = () => {
  try {
    return localStorage.getItem(DRAFT_KEY) ?? "";
  } catch {
    return "";
  }
};
export const saveDraft = (v: string) => {
  try {
    if (v) localStorage.setItem(DRAFT_KEY, v);
    else localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* bỏ qua */
  }
};

export type SendResult = { ok: true } | { ok: false; field?: string; message: string };

export function ShareLetter({
  bonus,
  amount = 1,
  claimed,
  today,
  isM,
  onClose,
  onSend,
}: {
  bonus: boolean;
  /** Số lượt thưởng hôm nay (CHG-029: 14/12 = 2) */
  amount?: number;
  claimed: boolean;
  today: string;
  isM: boolean;
  onClose: () => void;
  onSend: (content: string, signature: string | null) => Promise<SendResult>;
}) {
  const ref = useRef<HTMLFormElement>(null);
  const [value, setValue] = useState(readDraft);
  const [err, setErr] = useState("");
  const [sendErr, setSendErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [more, setMore] = useState(false);
  // CHG-024: mỗi lần mở form luôn bắt đầu ở "Ẩn danh" (không nhớ lựa chọn lần trước); bản nháp chỉ lưu nội dung
  const [named, setNamed] = useState(false);
  const [name, setName] = useState("");
  const [nameErr, setNameErr] = useState("");
  const ta = useRef<HTMLTextAreaElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  useModalBehavior(true, ref, () => !busy && onClose());
  const n = postLength(value);
  const [, mm = "12", dd = "01"] = today.split("-");
  const sig = named ? checkSignature(name) : ({ ok: true, value: null } as const);
  const nameLen = postLength(name.trim().replace(/\s+/g, " ")); // đếm đúng theo giá trị sẽ lưu (đã gộp khoảng trắng)
  const shown = sig.ok ? sig.value : null; // tên sẽ hiện; null = Ẩn danh
  const liveErr = sig.ok ? nameErr : sig.message; // lỗi hiện ngay khi nhập sai; nameErr = lỗi do máy chủ trả về

  const chooseNamed = (on: boolean) => {
    setNamed(on);
    setNameErr("");
    if (on) setTimeout(() => nameRef.current?.focus(), 0);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const check = checkPostContent(value);
    if (!check.ok) {
      setErr(check.message);
      ta.current?.focus();
      return;
    }
    if (!sig.ok) {
      nameRef.current?.focus(); // lỗi đã hiện sẵn dưới ô nhập
      return;
    }
    setBusy(true);
    setSendErr("");
    const r = await onSend(check.value, sig.value);
    if (r.ok) return; // thư gấp lại rồi bay lên cây (PlazaPage đóng khi xong)
    setBusy(false);
    if (r.field === "signature") {
      setNameErr(r.message);
      nameRef.current?.focus();
    } else if (r.field) {
      setErr(r.message);
      ta.current?.focus();
    } else setSendErr(r.message);
  };

  return (
    <div className="scrim" onPointerDown={(e) => e.target === e.currentTarget && !busy && onClose()}>
      <form className="letter" id="share" ref={ref} role="dialog" aria-modal="true" aria-labelledby="shH" noValidate onSubmit={submit}>
        <div className="lt">
          <button type="button" className="x" onClick={() => !busy && onClose()} aria-label="Đóng">
            <PIcon name="x" />
          </button>
          <svg className="stamp" viewBox="0 0 80 96" aria-hidden="true">
            <rect x="3" y="3" width="74" height="90" fill="#FFFDF7" />
            <rect x="3" y="3" width="74" height="90" fill="none" stroke="#FBF4E4" strokeWidth="6" strokeDasharray="0 7.4" strokeLinecap="round" />
            <rect x="11" y="11" width="58" height="74" fill="#0E2747" />
            <circle cx="56" cy="22" r="5" fill="#F6F1DE" />
            <path d="M40 22l11 15h-5l9 13h-5l9 14H21l9-14h-5l9-13h-5z" fill="#1F7A4F" />
            <path d="M40 16l2 4.4 4.6.4-3.5 3 1.1 4.6L40 26l-4.2 2.4 1.1-4.6-3.5-3 4.6-.4z" fill="#F2B84B" />
            <rect x="36" y="64" width="8" height="8" fill="#6E4A31" />
            <path d="M11 78h58v7H11z" fill="#E9F1F8" />
            <g fill="#fff">
              <circle cx="20" cy="30" r="1.3" />
              <circle cx="28" cy="50" r="1.1" />
              <circle cx="60" cy="44" r="1.3" />
              <circle cx="18" cy="62" r="1" />
            </g>
          </svg>
          <svg aria-hidden="true" viewBox="0 0 120 60" style={{ position: "absolute", right: 22, top: 58, width: 96, height: 48, opacity: 0.5 }}>
            <g fill="none" stroke="#14274A" strokeWidth="1.6">
              <circle cx="30" cy="30" r="22" />
              <circle cx="30" cy="30" r="16" />
              <path d="M58 18q8-5 16 0t16 0t16 0M58 30q8-5 16 0t16 0t16 0M58 42q8-5 16 0t16 0t16 0" />
            </g>
            <text x="30" y="34" textAnchor="middle" fontSize="11" fontWeight="700" fill="#14274A" fontFamily="Be Vietnam Pro">
              {dd}·{mm}
            </text>
          </svg>
          <h2 id="shH">Chia sẻ Giáng sinh của bạn</h2>
          <p className="lead">Một lời chúc, một điều ước, một tâm sự nhỏ — hay bất cứ điều gì bạn muốn gửi. Nó sẽ hoá thành vật trang trí trên Cây thông chung.</p>
          <label htmlFor="msg" className="sr">
            Nội dung chia sẻ
          </label>
          <div className={`ta${err ? " bad" : ""}`}>
            <textarea
              id="msg"
              ref={ta}
              data-autofocus={isM ? undefined : ""}
              maxLength={320}
              value={value}
              disabled={busy}
              aria-invalid={!!err}
              aria-describedby="msgErr cnt"
              placeholder="Viết một lời chúc, một điều ước, một tâm sự nhỏ… hay bất cứ điều gì bạn muốn chia sẻ."
              onChange={(e) => {
                setValue(e.target.value);
                saveDraft(e.target.value);
                if (err && e.target.value) setErr("");
              }}
            />
          </div>
          <div className="rw">
            <p className="err" id="msgErr" role="alert">
              {err}
            </p>
            <span className={`cnt${n > POST_MAX ? " over" : ""}`} id="cnt">
              {n}/{POST_MAX}
            </span>
          </div>
          <fieldset className="who" disabled={busy}>
            <legend>Người chúc</legend>
            <div className="opts">
              <label className={`opt${named ? "" : " on"}`}>
                <input type="radio" name="who" value="anon" checked={!named} onChange={() => chooseNamed(false)} />
                <span className="ai">
                  <PIcon name="mask" />
                </span>
                <span className="t">
                  <b>Ẩn danh</b>
                  <small>Không ai thấy tên bạn — kể cả Admin.</small>
                </span>
              </label>
              <label className={`opt${named ? " on" : ""}`}>
                <input type="radio" name="who" value="named" checked={named} onChange={() => chooseNamed(true)} />
                <span className="ai">
                  <PIcon name="user" />
                </span>
                <span className="t">
                  <b>Hiện tên</b>
                  <small>Ghi tên bạn muốn mọi người thấy.</small>
                </span>
              </label>
            </div>
            {named && (
              <div className="nm">
                <label htmlFor="signature" className="sr">
                  Tên bạn muốn hiện
                </label>
                <input
                  id="signature"
                  ref={nameRef}
                  type="text"
                  autoComplete="off"
                  maxLength={SIGNATURE_MAX * 2}
                  value={name}
                  className={liveErr ? "bad" : undefined}
                  aria-invalid={!!liveErr}
                  aria-describedby="sigErr sigPv sigHp"
                  placeholder="Tên bạn muốn hiện (vd: Santa, Team Dev…)"
                  onChange={(e) => {
                    setName(e.target.value);
                    if (nameErr) setNameErr("");
                  }}
                />
                <div className="nr">
                  <p className={`pv${shown ? "" : " noname"}`} id="sigPv" aria-live="polite">
                    {!sig.ok ? "" : shown ? `Sẽ hiện: «${shown}»` : "Chưa nhập tên — lời chúc sẽ hiện là «Ẩn danh»."}
                  </p>
                  <span className={`cnt${nameLen > SIGNATURE_MAX ? " over" : ""}`}>
                    {nameLen}/{SIGNATURE_MAX}
                  </span>
                </div>
                <p className="err" id="sigErr" role="alert">
                  {liveErr}
                </p>
                <p className="hp" id="sigHp">
                  Tên do bạn tự nhập, không gắn với tài khoản. Không sửa / xóa được sau khi gửi.
                </p>
              </div>
            )}
          </fieldset>
          <div className="mr">
            <button type="button" className="lnk" aria-expanded={more} aria-controls="anonD" onClick={() => setMore((m) => !m)}>
              {more ? "Thu gọn" : "Tìm hiểu thêm về người chúc"}
            </button>
          </div>
          {more && (
            <div className="anm" id="anonD">
              <ul>
                <li>
                  Mặc định lời chúc hiện trên cây và trong Bộ sưu tập với nhãn <b>Ẩn danh</b>. Chỉ khi bạn chọn <b>Hiện tên</b> thì tên bạn nhập mới hiện — cho riêng lời chúc đó.
                </li>
                <li>Tài khoản chỉ dùng để kiểm tra lượt thưởng mỗi ngày — không hiển thị ở bất kỳ đâu, kể cả trang quản trị.</li>
                <li>Nếu muốn giữ kín, đừng ghi tên thật hay viết chi tiết giúp người khác đoán ra bạn.</li>
              </ul>
            </div>
          )}
          {bonus && (
            <p className={`bl${claimed ? " done" : ""}`}>
              <PIcon name={claimed ? "check" : "gift"} />
              <span>{claimed
                  ? `Hôm nay bạn đã nhận +${amount} lượt — vẫn gửi tiếp được, không cộng thêm lượt.`
                  : `Viết lời chúc hôm nay: +${amount} lượt mở quà${amount > 1 ? " (duy nhất hôm nay)" : ""}`}</span>
            </p>
          )}
          {sendErr && (
            <p className="sendErr" role="alert">
              {sendErr}
            </p>
          )}
          <div className="acts">
            <button type="button" className="btn ghost" onClick={() => !busy && onClose()}>
              Để sau
            </button>
            <button className="btn red" id="send" disabled={busy}>
              {busy ? (
                <>
                  <span className="spin" />
                  <span>Đang treo…</span>
                </>
              ) : (
                <>
                  <PIcon name="spark" />
                  <span>Treo lên cây</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

// ---------- Thẻ thành công ----------
export function SuccessCard({
  post,
  amount = 1,
  bonusOn,
  got,
  onStay,
  onGo,
}: {
  post: PostDto;
  amount?: number;
  bonusOn: boolean;
  got: boolean;
  onStay: () => void;
  onGo: () => void;
}) {
  return (
    <div className="succ card" role="status" aria-live="polite">
      <div className="sc-o">
        <OrnIcon shape={post.shape} color={post.color} px={60} />
      </div>
      <h3>Lời chúc đã lên cây!</h3>
      <p>
        Lời chúc của bạn vừa hoá thành <b>{SHAPE_NOUN[post.shape]}</b> trên Cây thông chung — mọi người sẽ thấy nó, {post.signature ? <>với tên <b>{post.signature}</b>.</> : "ẩn danh."}
      </p>
      {bonusOn && got && (
        <div className="ticket">
          <b>+{amount}</b>
          <span>
            <strong>lượt mở quà hôm nay</strong>
            <small>Dùng ở Lịch Advent trước 23:59 hôm nay</small>
          </span>
        </div>
      )}
      {bonusOn && !got && (
        <p className="claimed">
          <PIcon name="check" />
          <span>Hôm nay bạn đã nhận lượt thưởng chia sẻ rồi. Lời chúc vẫn được treo như thường — cảm ơn bạn!</span>
        </p>
      )}
      <div className="acts">
        <button className="btn sm ghost" onClick={onStay}>
          Ở lại ngắm cây
        </button>
        <button className="btn sm gold" onClick={onGo}>
          {bonusOn && got ? "Mở quà ở Lịch Advent" : "Viết thêm lời chúc"}
        </button>
      </div>
    </div>
  );
}

// ---------- Thẻ đọc lời chúc (DLG-010) ----------
export const WishTag = ({
  post,
  index,
  total,
  onPrev,
  onNext,
  onClose,
  tagRef,
}: {
  post: PostDto;
  index: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
  tagRef: RefObject<HTMLDivElement | null>;
}) => (
  <div className="tag" ref={tagRef} role="dialog" aria-labelledby="tagH">
    <button className="x" onClick={onClose} aria-label="Đóng">
      <PIcon name="x" />
    </button>
    <div className="tg-h">
      <span className="tg-o">
        <OrnIcon shape={post.shape} color={post.color} px={34} />
      </span>
      <span>
        <b id="tagH">
          <PIcon name={post.signature ? "user" : "mask"} />
          {signatureLabel(post.signature)}
        </b>
        <span>
          {SHAPE_LABEL[post.shape]} · {fmtWhen(post.createdAt)}
        </span>
      </span>
    </div>
    <p className="tg-t">{post.content}</p>
    <div className="tg-n">
      <button onClick={onPrev} aria-label="Lời chúc trước">
        <PIcon name="chevL" />
      </button>
      <span>
        {index + 1} / {total}
      </span>
      <button onClick={onNext} aria-label="Lời chúc tiếp theo">
        <PIcon name="chevR" />
      </button>
    </div>
  </div>
);

// ---------- Bộ sưu tập (SCR-017) ----------
const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase();

const shuffled = <T,>(a: T[]): T[] => {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
};

export function Collection({
  posts,
  total,
  onTree,
  canPost,
  hasMore,
  loadingMore,
  loadMore,
  onClose,
  onSee,
  onWrite,
}: {
  posts: PostDto[];
  total: number;
  onTree: (p: PostDto) => boolean;
  canPost: boolean;
  hasMore: boolean;
  loadingMore: boolean;
  loadMore: () => void;
  onClose: () => void;
  onSee: (p: PostDto) => void;
  onWrite: () => void;
}) {
  const ref = useRef<HTMLElement>(null);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<"new" | "rand">("new");
  const [dice, setDice] = useState(0);
  const [shape, setShape] = useState<"all" | OrnamentShape>("all");
  useModalBehavior(true, ref, onClose);
  const filtering = !!q.trim() || shape !== "all";

  // Đang tìm / lọc → nạp nốt các trang còn lại để kết quả đầy đủ
  useEffect(() => {
    if (filtering && hasMore && !loadingMore) loadMore();
  }, [filtering, hasMore, loadingMore, loadMore, posts.length]);

  const list = useMemo(() => {
    let a = posts;
    if (shape !== "all") a = a.filter((p) => p.shape === shape);
    if (q.trim()) {
      const k = norm(q.trim());
      // Tìm cả nội dung và tên người chúc (CHG-024); bài ẩn danh không có tên để khớp
      a = a.filter((p) => norm(p.content).includes(k) || (p.signature != null && norm(p.signature).includes(k)));
    }
    return sort === "rand" ? shuffled(a) : a;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [posts, shape, q, sort, dice]);

  return (
    <aside className="coll" ref={ref} aria-labelledby="collH">
      <div className="cl-h">
        <div>
          <h2 id="collH">Bộ sưu tập lời chúc</h2>
          <p>
            <b>{total}</b> lời chúc
          </p>
        </div>
        <button className="x" onClick={onClose} aria-label="Đóng bộ sưu tập">
          <PIcon name="x" />
        </button>
      </div>
      <div className="cl-t">
        <label className="srch">
          <PIcon name="search" />
          <span className="sr">Tìm lời chúc hoặc tên người chúc</span>
          <input type="search" placeholder="Tìm lời chúc hoặc tên…"autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <div className="seg">
          <button className={sort === "new" ? "on" : ""} onClick={() => setSort("new")}>
            Mới nhất
          </button>
          <button
            className={sort === "rand" ? "on" : ""}
            onClick={() => {
              setSort("rand");
              setDice((d) => d + 1);
            }}
          >
            Ngẫu nhiên
          </button>
        </div>
      </div>
      <div className="chips" role="group" aria-label="Lọc theo vật trang trí">
        <button className={shape === "all" ? "on" : ""} onClick={() => setShape("all")}>
          Tất cả
        </button>
        {ORNAMENT_SHAPES.map((s) => (
          <button key={s} className={shape === s ? "on" : ""} onClick={() => setShape(s)}>
            <OrnIcon shape={s} color={0} px={22} />
            {SHAPE_LABEL[s]}
          </button>
        ))}
      </div>
      <ul className="list">
        {total === 0 ? (
          <li className="cl-e">
            <svg width="64" height="64" viewBox="-40 -50 80 80" aria-hidden="true">
              <path d="M0,-44 14,-24H7L20,-6H10L24,14H-24L-10,-6H-20L-7,-24H-14Z" fill="#1F7A4F" />
              <rect x="-4" y="14" width="8" height="10" fill="#6E4A31" />
            </svg>
            <b>Chưa có lời chúc nào</b>
            Khi có người gửi lời chúc, nó sẽ xuất hiện ở đây.
            <br />
            {canPost && (
              <button className="btn sm gold" style={{ marginTop: 16 } as CSSProperties} onClick={onWrite}>
                <PIcon name="pen" />
                Viết lời chúc đầu tiên
              </button>
            )}
          </li>
        ) : list.length === 0 && !(filtering && hasMore) ? (
          <li className="cl-e">
            <b>Không tìm thấy lời chúc phù hợp</b>
            Thử từ khoá khác hoặc bỏ bộ lọc nhé.
          </li>
        ) : (
          list.map((p) => (
            <li className="wc" key={p.id}>
              <span className="wo">
                <OrnIcon shape={p.shape} color={p.color} px={30} />
              </span>
              <p>{p.content}</p>
              <footer>
                <span>
                  {signatureLabel(p.signature)} · {fmtWhen(p.createdAt)}
                </span>
                {onTree(p) && <button onClick={() => onSee(p)}>Xem trên cây</button>}
              </footer>
            </li>
          ))
        )}
        {hasMore && !filtering && (
          <li className="cl-e">
            <button className="btn sm ghost" disabled={loadingMore} onClick={loadMore}>
              {loadingMore ? "Đang tải…" : "Xem thêm lời chúc cũ hơn"}
            </button>
          </li>
        )}
      </ul>
    </aside>
  );
}

// ---------- DLG-013 Tính năng ẩn "Kiếm băng trong đá" (CHG-034) ----------
export function SwordSecretDialog({ isM, onClose }: { isM: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useModalBehavior(true, ref, onClose);
  const tile = useMemo(() => swordTileSvg(), []);
  // Chạm vào đá mở popup ngay ở pointerup, `click` đi sau có thể rơi trúng popup vừa hiện (cảm ứng)
  // → chỉ nhận click khi lần nhấn cũng bắt đầu bên trong popup; bàn phím (detail = 0) luôn nhận.
  const pressed = useRef<EventTarget | null>(null);
  return (
    <div
      className="scrim swp-scrim"
      ref={ref}
      onPointerDown={(e) => (pressed.current = e.target)}
      onClickCapture={(e) => {
        if (e.detail > 0 && !pressed.current) {
          e.preventDefault();
          e.stopPropagation();
        }
      }}
      onClick={(e) => e.target === e.currentTarget && pressed.current === e.currentTarget && onClose()}
    >
      {/* Focus vào cả thẻ (không phải nút ✕) để mở bằng chuột không hiện viền focus; Tab đi ✕ → ô kiếm → Để sau */}
      <div
        className="swp card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="swpT"
        aria-describedby="swpD"
        tabIndex={-1}
        data-autofocus
        onKeyDown={(e) => {
          if (e.key !== "Tab" || !e.shiftKey || e.target !== e.currentTarget) return;
          e.preventDefault();
          e.currentTarget.querySelector<HTMLElement>(".swp-later")?.focus();
        }}
      >
        <button type="button" className="x" onClick={onClose} aria-label="Đóng">
          <PIcon name="x" />
        </button>
        <span className="swp-chip">
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="4" y="11" width="16" height="10" rx="2.5" />
            <path d="M8 11V7.5a4 4 0 0 1 7.6-1.7" />
            <circle cx="12" cy="16" r="1.2" fill="currentColor" />
          </svg>
          Tính năng ẩn
        </span>
        <h2 id="swpT">Chúc mừng bạn!</h2>
        <p id="swpD">
          <span className="swp-l1">
            Bạn đã mở khóa <b>tính năng ẩn</b> của Quảng trường.
          </span>
          <span className="swp-cta">{swordCta(isM)}</span>
        </p>
        <a className="swp-tile" href={SWORD_LINK_URL} target="_blank" rel="noopener noreferrer" aria-label="Thanh kiếm băng – mở liên kết trong tab mới" dangerouslySetInnerHTML={{ __html: tile }} />
        <button type="button" className="btn sm ghost swp-later" onClick={onClose}>
          Để sau
        </button>
      </div>
    </div>
  );
}

// ---------- Đang tải / lỗi ----------
export function LoadingScreen({ pct }: { pct: number }) {
  const text = pct < 45 ? "Đang thắp đèn quảng trường…" : pct < 85 ? "Đang treo lên cây…" : "Sắp xong rồi…";
  return (
    <div className="load">
      <div className="ld">
        <svg className="ld-s" viewBox="-50 -50 100 100" aria-hidden="true">
          <circle r="46" fill="url(#gHalo)" />
          <path d="M0-34 9.6-12.4 33-10.5 15.4 5.6 20.6 28.5 0 16.5-20.6 28.5-15.4 5.6-33-10.5-9.6-12.4Z" fill="url(#gGold)" />
        </svg>
        <p className="ld-b">Christmas World</p>
        <p>{text}</p>
        <div className="bar" role="progressbar" aria-label="Đang tải quảng trường" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}>
          <i style={{ width: `${pct}%` }} />
        </div>
        <span className="pct">{Math.round(pct)}%</span>
      </div>
    </div>
  );
}

export function ErrorScreen({ onRetry, onCalendar }: { onRetry: () => void; onCalendar: () => void }) {
  return (
    <div className="load" role="alert">
      <div className="ld">
        <svg viewBox="0 0 80 110" width="70" height="96" aria-hidden="true">
          <path d="M30 14h20l-4-8H34z" fill="#2A3B5C" />
          <path d="M26 20h28l4 52H22z" fill="#1A2C4A" stroke="#2F4468" strokeWidth="3" />
          <path d="M40 20v52M24 46h32" stroke="#2F4468" strokeWidth="2" />
          <path d="M18 72h44v8H18z" fill="#2A3B5C" />
          <path d="M33 34l7 8-5 4 8 9" stroke="#93A6C2" strokeWidth="2" fill="none" strokeLinecap="round" />
          <ellipse cx="40" cy="98" rx="26" ry="5" fill="#000" opacity=".25" />
        </svg>
        <h2>Quảng trường chưa sáng đèn</h2>
        <p>Không tải được dữ liệu quảng trường. Kiểm tra kết nối mạng nội bộ rồi thử lại nhé — lời chúc của mọi người vẫn an toàn.</p>
        <div className="acts">
          <button className="btn ghost" onClick={onCalendar}>
            Về Lịch Advent
          </button>
          <button className="btn gold" onClick={onRetry}>
            Thử lại
          </button>
        </div>
        <p className="ecode">Mã lỗi: PLAZA_LOAD_FAILED</p>
      </div>
    </div>
  );
}
