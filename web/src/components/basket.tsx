// SCR-018 Giỏ quà (CHG-027): nút giỏ trên header + huy hiệu, thẻ quà kiểu gift tag, ô mã + "Sao chép".
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import type { MyGiftItemDto } from "../../../shared/api-types";
import { vnLongDate } from "../../../shared/calendar";
import { GIFT_TYPE_META } from "../../../shared/gift-types";
import { copyText, selectNodeText } from "../lib/clipboard";
import { useMyGifts } from "../lib/queries";
import { GIFT_ICON, Icon, type IconName } from "./icons";
import { cx } from "./ui";

/** Nút giỏ quà trên header (44 px) – huy hiệu = số món quà (không tính "Chúc may mắn"), ẩn khi 0 */
export function BasketButton() {
  const { pathname } = useLocation();
  const count = useMyGifts().data?.counts.gifts ?? 0;
  const active = pathname === "/gifts";
  return (
    <Link
      to="/gifts"
      className="gb-btn"
      aria-current={active ? "page" : undefined}
      aria-label={count > 0 ? `Giỏ quà – ${count} món` : "Giỏ quà"}
      title="Giỏ quà"
    >
      <Icon name="basket" className="size-5" />
      {count > 0 && (
        <span className="gb-badge" aria-hidden>
          {count}
        </span>
      )}
    </Link>
  );
}

type ChipTone = "plain" | "ok" | "wait" | "red";

function StatusChip({ tone = "plain", icon, children }: { tone?: ChipTone; icon: IconName; children: string }) {
  return (
    <span className={cx("gb-cp", tone !== "plain" && tone)}>
      <Icon name={icon} className="size-[15px]" />
      {children}
    </span>
  );
}

/** Chip trạng thái theo BR-050 (và "Lượt …" khi có CHG-022) */
function statusChips(item: MyGiftItemDto) {
  const chips: { key: string; tone: ChipTone; icon: IconName; text: string }[] = [];
  if (item.isMakeup) chips.push({ key: "makeup", tone: "plain", icon: "calendar", text: "Mở bù 25/12" });
  else if (item.isBonus) chips.push({ key: "bonus", tone: "plain", icon: "sparkle", text: "Lượt thưởng" });
  else if (item.drawNo && item.drawNo > 1) chips.push({ key: "draw", tone: "plain", icon: "sparkle", text: `Lượt ${item.drawNo}` });
  if (item.handedOver === false) chips.push({ key: "hand", tone: "wait", icon: "clock", text: "Chờ nhận tận tay" });
  if (item.handedOver === true) chips.push({ key: "hand", tone: "ok", icon: "check", text: "Đã trao" });
  if (item.answered === true) chips.push({ key: "ans", tone: "ok", icon: "check", text: "Đã trả lời" });
  if (item.answered === false) chips.push({ key: "ans", tone: "plain", icon: "edit", text: "Chưa trả lời" });
  if (item.hasPlayer) chips.push({ key: "play", tone: "plain", icon: "music", text: "Có trình phát" });
  if (item.type === "wish" && item.giver) chips.push({ key: "giver", tone: "red", icon: "user", text: "Danh tính: công bố 25/12" });
  else if (item.type === "wish") chips.push({ key: "wish", tone: "red", icon: "star", text: "Hiếm · tối đa 1 thẻ" });
  return chips;
}

/** Ô mã (CodeChip) + "Sao chép" – bấm "Sao chép" không mở thẻ; trình duyệt chặn clipboard → "Chép thủ công" và bôi đen mã */
function CodeChip({ code }: { code: string }) {
  const codeRef = useRef<HTMLSpanElement>(null);
  const [state, setState] = useState<"idle" | "copied" | "manual">("idle");
  useEffect(() => {
    if (state === "idle") return;
    const t = setTimeout(() => setState("idle"), 1600);
    return () => clearTimeout(t);
  }, [state]);
  const copy = async () => {
    try {
      await copyText(code);
      setState("copied");
    } catch {
      selectNodeText(codeRef.current);
      setState("manual");
    }
  };
  return (
    <>
      <span className="gb-cd gb-act">
        <Icon name="key" className="size-[15px]" />
        <span ref={codeRef}>{code}</span>
      </span>
      <button type="button" className="gb-cpy gb-act" onClick={copy} aria-label={`Sao chép mã ${code}`}>
        <span aria-live="polite">{state === "copied" ? "Đã chép" : state === "manual" ? "Chép thủ công" : "Sao chép"}</span>
      </button>
    </>
  );
}

/** GiftTagCard – một món quà. Cả thẻ là một nút mở thẻ quà; "Sao chép" là nút riêng nằm trên */
export function GiftTagCard({ item, onOpen }: { item: MyGiftItemDto; onOpen: (item: MyGiftItemDto) => void }) {
  const meta = GIFT_TYPE_META[item.type];
  const dd = String(item.day).padStart(2, "0");
  const weekday = vnLongDate(new Date(`${item.date}T12:00:00+07:00`)).split(",")[0];
  const chips = statusChips(item);
  return (
    <li>
      <div className={cx("gb-tag", item.type === "wish" && "wish", item.isLuck && "luck")}>
        <button type="button" className="gb-hit" onClick={() => onOpen(item)} aria-label={`${meta.label}: ${item.title}, ngày ${dd}/12`} />
        <span className="gb-stp" aria-hidden>
          <b>{dd}</b>/12<i>{weekday}</i>
        </span>
        <span className="gb-ti" aria-hidden>
          <Icon name={GIFT_ICON[item.type]} className="size-[26px]" />
        </span>
        <span className="gb-tt">{meta.label}</span>
        <span className="gb-tn">{item.title}</span>
        {item.summary && <span className="gb-ts">{item.summary}</span>}
        <span className="gb-tf">
          {item.code && <CodeChip code={item.code} />}
          {chips.map((c) => (
            <StatusChip key={c.key} tone={c.tone} icon={c.icon}>
              {c.text}
            </StatusChip>
          ))}
          <span className="gb-op" aria-hidden>
            Xem quà
          </span>
        </span>
      </div>
    </li>
  );
}
