// CHG-037 – POP-004 "Số quà của bạn" + nút trên Lịch (port từ prototype/gift-exchange/cal-1440.html, khối nx-*).
// Số là bí mật: chỉ nằm trong DOM đúng lúc đang nhấn giữ.
import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { giftNo } from "../../../shared/exchange";
import { useModalBehavior } from "./ui";

const BODY = "M12 12h214l62 62v22l-62 62H12z";

export function ExchangeNumberButton({ acknowledged, onClick }: { acknowledged: boolean; onClick: () => void }) {
  return (
    <button type="button" className="nx-btn" onClick={onClick} aria-label={acknowledged ? "Xem lại số quà của tôi" : "Nhận số quà của tôi – chưa xem"}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M3 12V5a2 2 0 0 1 2-2h7l9 9-9 9-9-9z" />
        <circle cx="8" cy="8" r="1.6" fill="currentColor" />
      </svg>
      <span>{acknowledged ? "Số quà của tôi" : "Nhận số quà của tôi"}</span>
      {!acknowledged && <span className="nx-dot">Mới</span>}
    </button>
  );
}

function Tag() {
  const id = useId().replace(/\W/g, "");
  return (
    <svg viewBox="0 0 300 170" aria-hidden>
      <defs>
        <clipPath id={`nxClip${id}`}>
          <path d={BODY} />
        </clipPath>
        <pattern id={`nxPat${id}`} width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(20)">
          <rect width="26" height="26" fill="#173A6A" />
          <path d="M13 6l1.6 5.4L20 13l-5.4 1.6L13 20l-1.6-5.4L6 13l5.4-1.6z" fill="#F2B84B" opacity=".38" />
          <circle cx="2" cy="2" r="1.4" fill="#FFE3A3" opacity=".5" />
        </pattern>
      </defs>
      <path d={BODY} fill="#FFF8EC" />
      <path d="M24 24h197l55 55v12l-55 55H24z" fill="none" stroke="#D7353B" strokeWidth="2" strokeDasharray="8 7" opacity=".5" />
      <g className="nx-cov" clipPath={`url(#nxClip${id})`}>
        <rect width="300" height="170" fill={`url(#nxPat${id})`} />
        <circle cx="128" cy="85" r="30" fill="#0E2747" stroke="#F2B84B" strokeWidth="3" />
        <g transform="translate(112 69)" fill="none" stroke="#F2B84B" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 16s5-9 13-9 13 9 13 9-5 9-13 9-13-9-13-9z" />
          <circle cx="16" cy="16" r="4" />
          <path d="M4 4l24 24" />
        </g>
      </g>
      <path d={BODY} fill="none" stroke="#F2B84B" strokeWidth="5" strokeLinejoin="round" />
      <circle cx="246" cy="85" r="12" fill="#0E2747" stroke="#F2B84B" strokeWidth="4" />
      <path d="M258 85c14-8 22 6 34-4" fill="none" stroke="#F2B84B" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function Garland() {
  const colors = ["#F2B84B", "#E0464B", "#5FB98A", "#9FD3F0"];
  return (
    <svg className="nx-gar" viewBox="0 0 540 40" aria-hidden>
      <path d="M0 6Q68 30 135 8T270 8T405 8T540 6" fill="none" stroke="rgba(8,20,38,.8)" strokeWidth="1.6" />
      {Array.from({ length: 12 }, (_, i) => (
        <g key={i} transform={`translate(${22 + i * 45} ${16 + (i % 3) * 3})`}>
          <circle cy="8" r="8" fill={colors[i % 4]} opacity=".28" />
          <ellipse cy="8" rx="3.8" ry="5.6" fill={colors[i % 4]} />
        </g>
      ))}
    </svg>
  );
}

/**
 * Đóng bằng X / Esc → `onClose` (đóng tạm); bấm nền tối KHÔNG đóng; "Đã ghi số" → `onAck`.
 */
export function ExchangeNumberModal({ number, code, saving, onClose, onAck }: { number: number; code: string; saving: boolean; onClose: () => void; onAck: () => void }) {
  const [peek, setPeek] = useState(false);
  const scrim = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const uid = useId();
  const nn = giftNo(number);
  useModalBehavior(true, scrim, onClose);

  // Rời cửa sổ / chuyển tab → úp số lại ngay
  useEffect(() => {
    const hide = () => setPeek(false);
    window.addEventListener("blur", hide);
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.removeEventListener("blur", hide);
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);

  // Giữ chuột / ngón tay: hiện; thả, hủy, mất capture: che
  const hold = {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (e.button !== 0) return;
      e.preventDefault();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        /* con trỏ đã nhả */
      }
      setPeek(true);
    },
    onPointerUp: () => setPeek(false),
    onPointerCancel: () => setPeek(false),
    onLostPointerCapture: () => setPeek(false),
    onContextMenu: (e: { preventDefault(): void }) => e.preventDefault(),
  };

  const isHoldKey = (e: KeyboardEvent) => e.key === " " || e.key === "Enter";

  return createPortal(
    <div
      ref={scrim}
      className="nx-scrim"
      // Bấm nền tối không đóng và cũng không để focus rơi ra trang phía sau
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) e.preventDefault();
      }}
      onKeyDown={(e) => {
        if (e.key === "Tab" && document.activeElement === card.current) {
          const items = [...scrim.current!.querySelectorAll<HTMLElement>("button:not([disabled])")];
          e.preventDefault();
          (e.shiftKey ? items[items.length - 1] : items[0])?.focus();
        }
      }}
    >
      <div ref={card} className={peek ? "nx peek" : "nx"} role="dialog" aria-modal="true" aria-labelledby={`${uid}-t`} aria-describedby={`${uid}-d`} tabIndex={-1} data-autofocus>
        <div className="nx-hero">
          <Garland />
          <button type="button" className="nx-x" onClick={onClose} aria-label="Đóng – lần sau vào Lịch sẽ hiện lại">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
          <p className="nx-kick">Đổi quà Giáng sinh · 25/12</p>
          <h2 id={`${uid}-t`}>Số quà của bạn</h2>
          <div className="nx-tag" {...hold}>
            <Tag />
            <b className="nx-num" aria-hidden>
              {peek ? nn : ""}
            </b>
          </div>
          <button
            type="button"
            className="nx-peek"
            aria-pressed={peek}
            aria-describedby={`${uid}-h`}
            {...hold}
            onKeyDown={(e) => {
              if (!isHoldKey(e)) return;
              e.preventDefault();
              if (!e.repeat) setPeek(true);
            }}
            onKeyUp={(e) => {
              if (isHoldKey(e)) setPeek(false);
            }}
            onBlur={() => setPeek(false)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            <span>{peek ? "Thả tay để che số" : "Nhấn giữ để xem số"}</span>
          </button>
          <p className="nx-hint" id={`${uid}-h`}>
            Thả tay là số được che lại
          </p>
          <p className="nx-sr" aria-live="polite">
            {peek ? `Số quà của bạn là ${nn}` : ""}
          </p>
          <svg className="nx-wave" viewBox="0 0 540 26" preserveAspectRatio="none" aria-hidden>
            <path d="M0 14C60 3 120 24 190 12S320 2 380 12 480 24 540 8V26H0z" fill="#FBF4E4" />
          </svg>
        </div>
        <div className="nx-body" id={`${uid}-d`}>
          <ol className="nx-steps">
            <li>
              <i>1</i>
              <span>Viết thật to số của bạn lên quà (hoặc in ra rồi dán).</span>
            </li>
            <li>
              <i>2</i>
              <span>
                Mang quà tới để dưới chân cây thông vào <b>ngày 24/12</b>.
              </span>
            </li>
            <li>
              <i>3</i>
              <span>Giữ bí mật – đừng cho ai biết số của bạn nhé!</span>
            </li>
          </ol>
          <p className="nx-code">
            <span>
              Mã đối chiếu của bạn: <code>{code}</code>
            </span>
            <small>Chỉ dùng khi ban tổ chức cần kiểm tra</small>
          </p>
        </div>
        <div className="nx-foot">
          <button type="button" className="nx-pri" onClick={onAck} disabled={saving}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
            Đã ghi số
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
