// GL-05 Dải thông báo trúng quà (CHG-025): xe tuần lộc kéo dải băng chạy ngang chân màn Lịch.
import { useEffect, useRef, useState } from "react";
import { tickerSentence } from "../../../shared/ticker";
import { useReducedMotion, useTicker } from "../lib/queries";
import { SleighSvg, SmirkIcon, SparkTrail } from "./illustrations";
import { cx } from "./ui";

/** CHG-030: hộp quà SVG thay emoji 🎁 */
export function GiftIcon({ className, label = "hộp quà" }: { className?: string; label?: string }) {
  return (
    <svg className={cx("tk-gift", className)} viewBox="0 0 24 24" role="img" aria-label={label}>
      <rect x="3.5" y="10" width="17" height="11" rx="1.5" fill="#D7353B" />
      <rect x="2.5" y="7" width="19" height="4" rx="1" fill="#E0464B" />
      <rect x="10.75" y="7" width="2.5" height="14" fill="#F2B84B" />
      <path d="M12 7c-1.6-3.4-5.4-3.6-4.8-1.4C7.6 7 12 7 12 7s4.4 0 4.8-1.4C17.4 3.4 13.6 3.6 12 7z" fill="#F2B84B" />
    </svg>
  );
}

/** Câu nhắc chuyên cần (CHG-030, BR-060). short = bản ngắn cho chế độ giảm chuyển động */
function Reminder({ kind, short }: { kind: "streak" | "complete"; short: boolean }) {
  if (kind === "complete")
    return short ? (
      <>
        Đủ chuỗi chăm chỉ! <b className="d">11:11 ngày 25/12</b> mở bù quà cuối tuần đã lỡ. <GiftIcon />
      </>
    ) : (
      <>
        Bạn đã giữ đủ chuỗi chăm chỉ <b className="d">14/12 → 24/12</b>! Đúng <b className="m">11:11 ngày 25/12</b> quay lại mở bù quà cuối tuần đã lỡ nhé. <GiftIcon />
      </>
    );
  return short ? (
    <>
      Bốc thăm đủ các ngày làm việc <b className="d">14 → 24/12</b> để có cơ hội <b className="m">mở bù quà cuối tuần</b> đã lỡ. <GiftIcon />
    </>
  ) : (
    <>
      Chăm chỉ bốc thăm mỗi ngày làm việc từ <b className="d">14/12 đến 24/12</b>, hệ thống sẽ cân nhắc trao cho bạn cơ hội <b className="m">mở bù những món quà cuối tuần</b> đã lỡ hẹn. Đi làm có thể lười, nhưng săn quà thì đừng nhé! <GiftIcon />
    </>
  );
}

const REMINDER_PLAIN = {
  streak:
    "Chăm chỉ bốc thăm mỗi ngày làm việc từ 14/12 đến 24/12, hệ thống sẽ cân nhắc trao cho bạn cơ hội mở bù những món quà cuối tuần đã lỡ hẹn. Đi làm có thể lười, nhưng săn quà thì đừng nhé!",
  complete: "Bạn đã giữ đủ chuỗi chăm chỉ 14/12 → 24/12! Đúng 11:11 ngày 25/12 quay lại mở bù quà cuối tuần đã lỡ nhé.",
} as const;

/** px / giây (GL-05): desktop ~72, mobile ~55 */
const SPEED_DESKTOP = 72;
const SPEED_MOBILE = 55;

const PauseIcon = (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <rect x="6" y="5" width="4" height="14" rx="1" />
    <rect x="14" y="5" width="4" height="14" rx="1" />
  </svg>
);
const PlayIcon = (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M8 5l11 7-11 7z" />
  </svg>
);

/**
 * Chạy phải → trái bằng Web Animations (translateX). Hết một lượt thì gọi lại API – server chọn người khác – rồi chạy tiếp.
 * Dừng khi rê chuột / focus / bấm nút (WCAG 2.2.2) hoặc khi `paused` (popup thông báo đang mở).
 * Ẩn lặng lẽ khi API lỗi hoặc trả mode "hidden" (BR-047).
 */
export function WinnerTicker({ paused = false }: { paused?: boolean }) {
  const q = useTicker();
  const reduced = useReducedMotion();
  const sentence = q.isError || !q.data ? null : tickerSentence(q.data);
  const visible = sentence !== null;
  const reminder = q.data?.reminder ?? null;

  const trackRef = useRef<HTMLDivElement>(null);
  const runRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<Animation | null>(null);
  const [userPaused, setUserPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const hold = userPaused || hover || paused;
  const holdRef = useRef(hold);
  holdRef.current = hold;
  const refetchRef = useRef(q.refetch);
  refetchRef.current = q.refetch;

  // Mỗi lần có dữ liệu mới (dataUpdatedAt đổi, kể cả khi nội dung trùng) chạy lại từ mép phải
  useEffect(() => {
    if (!visible || reduced) return;
    const run = runRef.current;
    const track = trackRef.current;
    if (!run || !track) return;
    const width = track.clientWidth;
    const own = run.offsetWidth;
    const speed = window.innerWidth < 600 ? SPEED_MOBILE : SPEED_DESKTOP;
    const anim = run.animate([{ transform: `translateX(${width}px)` }, { transform: `translateX(${-own}px)` }], {
      duration: ((width + own) / speed) * 1000,
      easing: "linear",
      fill: "forwards", // nằm ngoài khung trong lúc chờ câu mới, không nháy về mép trái
    });
    animRef.current = anim;
    if (holdRef.current) anim.pause();
    anim.onfinish = () => void refetchRef.current();
    return () => {
      anim.onfinish = null;
      anim.cancel();
      if (animRef.current === anim) animRef.current = null;
    };
  }, [visible, reduced, q.dataUpdatedAt, reminder]);

  useEffect(() => {
    const a = animRef.current;
    if (!a) return;
    if (hold) a.pause();
    else if (a.playState === "paused") a.play();
  }, [hold]);

  if (!sentence) return null;

  return (
    <section
      className={cx("tk", reduced && "static", sentence.gold && "gold")}
      role="region"
      aria-label="Thông báo quà hôm nay"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
    >
      {/* Trình đọc màn hình đọc câu hiện tại một lần; phần chạy ẩn đi, không dùng aria-live */}
      <p className="tk-sr">
        {sentence.plain}
        {reminder ? ` ${REMINDER_PLAIN[reminder]} (hộp quà)` : ""}
      </p>
      <div ref={trackRef} className="tk-track" aria-hidden>
        <div ref={runRef} className="tk-run" style={reduced ? undefined : { transform: "translateX(100vw)" }}>
          <SleighSvg className="tk-sleigh" />
          <span className="tk-text">
            <span>
              {sentence.parts.map((p, i) =>
                p.kind === "smirk" ? (
                  <SmirkIcon key={i} className="inline-block align-[-5px]" />
                ) : p.kind === "name" ? (
                  <b key={i} className="n">
                    {p.text}
                  </b>
                ) : p.kind === "gift" ? (
                  <b key={i} className="g">
                    {p.text}
                  </b>
                ) : (
                  <span key={i}>{p.text}</span>
                ),
              )}
            </span>
          </span>
          <SparkTrail className="tk-spark" />
          {reminder && !reduced && (
            <>
              <span className="tk-gap" />
              <span className="tk-text remind">
                <span>
                  <Reminder kind={reminder} short={false} />
                </span>
              </span>
              <SparkTrail className="tk-spark" />
            </>
          )}
        </div>
        {reminder && reduced && (
          <div className="tk-run tk-run2">
            <SleighSvg className="tk-sleigh invisible" />
            <span className="tk-text remind">
              <span>
                <Reminder kind={reminder} short />
              </span>
            </span>
          </div>
        )}
      </div>
      {!reduced && (
        <button
          type="button"
          className="tk-pause"
          aria-pressed={userPaused}
          aria-label={userPaused ? "Chạy tiếp dải thông báo" : "Tạm dừng dải thông báo"}
          onClick={() => setUserPaused((v) => !v)}
        >
          {userPaused ? PlayIcon : PauseIcon}
        </button>
      )}
    </section>
  );
}
