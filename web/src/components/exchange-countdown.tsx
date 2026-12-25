// CHG-039 – POP-006 "Đếm ngược giờ đổi quà": hiện lại MỖI LẦN mở / tải lại web (không ghi nhớ đã xem).
// Giờ tính theo máy chủ (MeResponse.serverNow), không theo đồng hồ máy người dùng.
import { Fragment, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { countdownParts, hhmm, vnLongDate } from "../../../shared/calendar";
import { useTick } from "../lib/queries";
import { Button, useModalBehavior } from "./ui";

export function ExchangeCountdownPopup({
  exchangeAt,
  serverNow,
  receivedAt,
  onClose,
}: {
  exchangeAt: string;
  serverNow: string;
  receivedAt: number;
  onClose: () => void;
}) {
  // Chốt độ lệch đồng hồ lúc mở: dữ liệu phiên có thể được sửa tại chỗ về sau mà serverNow vẫn cũ
  const [offset] = useState(() => Date.parse(serverNow) - receivedAt);
  const ref = useRef<HTMLDivElement>(null);
  useModalBehavior(true, ref, onClose);
  useTick(250);

  const target = new Date(exchangeAt);
  const msLeft = target.getTime() - (Date.now() + offset);
  const p = countdownParts(msLeft);
  const units: [number, string][] = [
    [p.hours, "Giờ"],
    [p.minutes, "Phút"],
    [p.seconds, "Giây"],
  ];

  return createPortal(
    <div ref={ref} className="cd" role="dialog" aria-modal="true" aria-labelledby="cd-title">
      <button type="button" className="cd-x" aria-label="Đóng" onClick={onClose}>
        ×
      </button>
      <div className="cd-body">
        <p className="cd-kicker">Giờ đổi quà Giáng sinh</p>
        <h2 id="cd-title" className="cd-when">
          <span>{hhmm(target)}</span> · {vnLongDate(target)}
        </h2>
        {msLeft > 0 ? (
          <>
            {p.days > 0 && <p className="cd-days">còn {p.days} ngày và</p>}
            <div className="cd-clock" role="timer" aria-live="off" aria-label={`Còn ${p.days} ngày ${p.hours} giờ ${p.minutes} phút đến giờ đổi quà`}>
              {units.map(([value, label], i) => (
                <Fragment key={label}>
                  {i > 0 && (
                    <span className="cd-sep" aria-hidden>
                      :
                    </span>
                  )}
                  <span className="cd-unit" aria-hidden>
                    <span className="cd-num">{String(value).padStart(2, "0")}</span>
                    <span className="cd-label">{label}</span>
                  </span>
                </Fragment>
              ))}
            </div>
          </>
        ) : (
          <p className="cd-now" role="status">
            Đến giờ đổi quà rồi!
          </p>
        )}
        <Button surface="dark" data-autofocus onClick={onClose}>
          Vào web
        </Button>
      </div>
    </div>,
    document.body,
  );
}
