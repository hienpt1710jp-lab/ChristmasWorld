// GL-05 Dải thông báo trúng quà (CHG-025): xe tuần lộc kéo dải băng chạy ngang chân màn Lịch.
import { useEffect, useRef, useState } from "react";
import { tickerSentence } from "../../../shared/ticker";
import { useReducedMotion, useTicker } from "../lib/queries";
import { SleighSvg, SmirkIcon, SparkTrail } from "./illustrations";
import { cx } from "./ui";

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
  }, [visible, reduced, q.dataUpdatedAt]);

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
      <p className="tk-sr">{sentence.plain}</p>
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
        </div>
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
