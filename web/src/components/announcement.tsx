import { useId, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { announcementDate, type Announcement, type AnnouncementContext, type AnnouncementHero } from "../announcements/define";
import { MailboxIllustration, NametagIllustration } from "./illustrations-premium";
import { PremiumOffer } from "./premium";
import { Icon } from "./icons";
import { BasketIllustration, CalendarIllustration, Garland, GiftBoxIllustration, PaperWave, SleighSvg } from "./illustrations";
import { cx, useModalBehavior } from "./ui";

/** Sao 4 cánh trong nhãn (đặc, 14 px) */
function Sparkle() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2l2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4z" />
    </svg>
  );
}

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function Hero({ hero, ctx }: { hero: AnnouncementHero; ctx: AnnouncementContext }) {
  if (typeof hero === "object") return <img className="an-cover" src={hero.image} alt={hero.alt} width={520} height={212} decoding="async" />;
  switch (hero) {
    case "basket":
      return <BasketIllustration className="an-ill" />;
    case "sleigh":
      return (
        <>
          <div className="an-moon" aria-hidden />
          <SleighSvg className="an-ill an-sl" />
        </>
      );
    case "gift":
      return <GiftBoxIllustration className="an-ill" />;
    case "calendar":
      return <CalendarIllustration className="an-ill" />;
    case "mailbox":
      return <MailboxIllustration className="an-ill" amount={ctx.bonusAmount} />;
    case "nametag":
      return <NametagIllustration className="an-ill" />;
  }
}

/**
 * POP-002 – khung popup thông báo dùng chung (CHG-028).
 * Đóng bằng X / "Đóng" / Esc / nút chính ở trang cuối → `onClose(to?)`; bấm nền tối KHÔNG đóng (BR-053).
 * `to` có giá trị khi nút chính ở trang cuối có đích → nơi gọi ghi "đã xem" rồi chuyển trang.
 */
export function AnnouncementModal({
  announcement,
  onClose,
  ctx = { today: announcement.from, bonusAmount: 1 },
}: {
  announcement: Announcement;
  onClose: (to?: string) => void;
  ctx?: AnnouncementContext;
}) {
  const [page, setPage] = useState(0);
  const scrim = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const uid = useId();
  const titleId = `${uid}-t`;
  const bodyId = `${uid}-d`;

  const pages = announcement.pages;
  const n = pages.length;
  const p = pages[page];
  const last = page === n - 1;
  const only = announcement.dismiss === "none";

  useModalBehavior(true, scrim, () => onClose());

  const go = (i: number) => setPage(Math.min(n - 1, Math.max(0, i)));
  const onPrimary = () => (last ? onClose(p.primary.to) : go(page + 1));

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (n > 1 && (e.key === "ArrowRight" || e.key === "ArrowLeft") && !(e.target as HTMLElement).closest(".an-txt, .po")) {
      go(page + (e.key === "ArrowRight" ? 1 : -1));
      return;
    }
    // Focus đang ở chính hộp thoại (vừa mở) → Tab / Shift+Tab đi vào vòng nút, không lọt ra trang phía sau
    if (e.key === "Tab" && document.activeElement === card.current && scrim.current) {
      const items = [...scrim.current.querySelectorAll<HTMLElement>("button:not([disabled])")];
      if (!items.length) return;
      e.preventDefault();
      (e.shiftKey ? items[items.length - 1] : items[0]).focus();
    }
  };

  return createPortal(
    <div
      ref={scrim}
      className="an-scrim"
      onKeyDown={onKeyDown}
      // Bấm nền tối không đóng (BR-053) và cũng không để focus rơi ra <body> – nếu không Tab sẽ lọt ra trang phía sau
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) e.preventDefault();
      }}
    >
      <div
        ref={card}
        className={cx("an", `t-${announcement.theme}`, only && "an-only", p.offer && "has-offer")}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={bodyId}
        tabIndex={-1}
        data-autofocus
      >
        <div className="an-hero">
          <Hero hero={p.hero} ctx={ctx} />
          <Garland className="an-garland" />
          <PaperWave className="an-wave" />
          <span className="an-badge">
            <Sparkle />
            {announcement.badge}
          </span>
          <button type="button" className="an-x" onClick={() => onClose()} aria-label="Đóng thông báo">
            <Icon name="close" strokeWidth={2.4} />
          </button>
        </div>

        <div key={page} className="an-body" {...(n > 1 ? { role: "group", "aria-roledescription": "trang", "aria-label": `Trang ${page + 1} / ${n}` } : {})}>
          <p className="an-kick">
            {p.kicker}
            {!announcement.hideDate && <span> · {announcementDate(announcement)}</span>}
          </p>
          <h2 id={titleId}>{p.title}</h2>
          <p className="an-txt" id={bodyId}>
            {typeof p.body === "function" ? p.body(ctx) : p.body}
          </p>
          {p.bullets && p.bullets.length > 0 && (
            <ul className="an-list">
              {p.bullets.map(([icon, text]) => (
                <li key={text}>
                  <i aria-hidden>
                    <Icon name={icon} strokeWidth={2.2} />
                  </i>
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          )}
          {p.offer === "premium" && <PremiumOffer source="popup" />}
        </div>

        <div className="an-foot">
          {n > 1 && (
            <div className="an-dots" role="group" aria-label="Chọn trang">
              {pages.map((_, i) => (
                <button key={i} type="button" onClick={() => go(i)} aria-label={`Trang ${i + 1}`} aria-current={i === page ? "true" : undefined} />
              ))}
            </div>
          )}
          {!only && (
            <button type="button" className="an-sec" onClick={() => onClose()}>
              Đóng
            </button>
          )}
          <button type="button" className="an-pri" onClick={onPrimary}>
            {last ? p.primary.label : "Tiếp"}
            {(!last || p.primary.to) && <Arrow />}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
