// CHG-029: lời mời Premium – PremiumOffer (POP-003 trang 2 + DLG-011), PremiumBadge, PremiumStatus, PremiumOfferDialog.
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import type { MeResponse } from "../../../shared/api-types";
import type { PremiumChoice } from "../../../shared/names";
import { api, errorMessage } from "../lib/api";
import { qk } from "../lib/queries";
import { Button, cx, Dialog } from "./ui";

const StarF = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.4l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z" />
  </svg>
);
const DotCheck = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);
const InfoC = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 7.8v.2" />
  </svg>
);
const ErrC = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5v5.5M12 16.4v.1" />
  </svg>
);

/** Lưu lựa chọn Premium + cập nhật cache `me` (và kho quà admin nếu có) */
export function usePremium() {
  const qc = useQueryClient();
  const me = qc.getQueryData<MeResponse>(qk.me);
  const [saving, setSaving] = useState<PremiumChoice | null>(null);
  const [error, setError] = useState<{ want: PremiumChoice; message: string } | null>(null);
  const save = async (choice: PremiumChoice, source: "popup" | "profile") => {
    setSaving(choice);
    setError(null);
    try {
      const r = await api<{ premiumChoice: PremiumChoice }>("/api/profile/premium", { method: "PUT", json: { choice, source } });
      qc.setQueryData<MeResponse>(qk.me, (m) => (m?.user ? { ...m, user: { ...m.user, premiumChoice: r.premiumChoice } } : m));
      qc.invalidateQueries({ queryKey: qk.gifts });
    } catch (e) {
      setError({ want: choice, message: errorMessage(e) });
    } finally {
      setSaving(null);
    }
  };
  return { choice: me?.user?.premiumChoice ?? null, name: me?.user?.displayName ?? "", saving, error, save };
}

/** Thẻ "Điều kiện lên Premium" + 2 nút. Bấm là lưu ngay; Đồng ý là cuối cùng (BR-058) */
export function PremiumOffer({ source }: { source: "popup" | "profile" }) {
  const { choice, name, saving, error, save } = usePremium();
  const locked = choice === "yes";
  const pressed = saving ?? error?.want ?? choice;
  const choose = (c: PremiumChoice) => {
    if (saving || locked || c === choice) return;
    void save(c, source);
  };
  return (
    <section className="po" aria-label="Điều kiện lên Premium">
      <div className="po-head">
        <span className="po-seal" aria-hidden>
          <StarF />
        </span>
        <div>
          <p className="po-k">Điều kiện lên Premium</p>
          <p className="po-t">
            Tặng hệ thống <b>1 thẻ ước</b> vào kho quà. Ai bốc trúng thẻ, bạn sẽ làm <b>1 điều bất kỳ</b> người đó yêu cầu.
          </p>
          <p className="po-sub">Thẻ ghi tên hiện tại của bạn – danh tính thật được công bố ngày 25/12.</p>
        </div>
      </div>
      <p className="po-q" id={`po-q-${source}`}>
        Bạn đồng ý chứ?
      </p>
      <div className="po-opts" role="group" aria-labelledby={`po-q-${source}`}>
        <button type="button" className="po-opt yes" aria-pressed={pressed === "yes"} onClick={() => choose("yes")}>
          <span className="po-dot" aria-hidden>
            <DotCheck />
          </span>
          <span>Đồng ý</span>
        </button>
        <button type="button" className={cx("po-opt no", locked && "off")} aria-pressed={pressed === "no"} disabled={locked} onClick={() => choose("no")}>
          <span className="po-dot" aria-hidden>
            <DotCheck />
          </span>
          <span>Không đồng ý</span>
        </button>
      </div>
      <div className={cx("po-res", !saving && error && "err", !saving && !error && choice === "yes" && "ok-yes", !saving && !error && choice === "no" && "ok-no")} role="status" aria-live="polite">
        {saving ? (
          <>
            <span className="po-spin" aria-hidden />
            <span>{saving === "yes" ? "Đang cất thẻ ước vào kho…" : "Đang ghi vào sổ…"}</span>
          </>
        ) : error ? (
          <>
            <ErrC />
            <span>
              {error.want === "yes" ? "Chưa cất được thẻ ước vào kho." : "Chưa lưu được lựa chọn."}{" "}
              <button type="button" className="po-retry" onClick={() => void save(error.want, source)}>
                Thử lại
              </button>
              <small>Không sao – bạn vẫn đổi tên được như thường.</small>
            </span>
          </>
        ) : choice === "yes" ? (
          <>
            <StarF />
            <span>
              <b>Đã ký!</b> Chào thành viên Premium. Thẻ ước ghi tên <b>{name}</b> đã vào kho quà. Muốn giữ bí mật tới 25/12 thì đổi tên ngay nhé.
            </span>
          </>
        ) : choice === "no" ? (
          <>
            <InfoC />
            <span>
              <b>Đã ghi nhận.</b> Không sao, hệ thống rộng lượng lắm: bạn vẫn đổi tên được như thường.
            </span>
          </>
        ) : null}
      </div>
    </section>
  );
}

export function PremiumBadge({ choice }: { choice: PremiumChoice | null }) {
  if (choice === "yes")
    return (
      <span className="pb pb-yes">
        <StarF />
        Premium
      </span>
    );
  if (choice === "no") return <span className="pb pb-no">Thành viên thường</span>;
  return <span className="pb pb-none">Chưa trả lời</span>;
}

/** Hàng trạng thái ở khối "Tên của bạn" (SCR-007) */
export function PremiumStatus({ choice, onOpen, statusRef }: { choice: PremiumChoice | null; onOpen: () => void; statusRef?: React.Ref<HTMLDivElement> }) {
  return (
    <div className={cx("ps", !choice && "ps-none")} tabIndex={-1} ref={statusRef} aria-live="polite">
      <PremiumBadge choice={choice} />
      {choice === "yes" ? (
        <span className="ps-txt">Đã hứa tặng 1 thẻ ước vào kho quà.</span>
      ) : choice === "no" ? (
        <button type="button" className="ps-link" onClick={onOpen} aria-haspopup="dialog" aria-label="Đổi ý – xem lại lời mời Premium">
          Đổi ý ›
        </button>
      ) : (
        <span className="ps-txt">
          Lời mời Premium đang chờ bạn.{" "}
          <button type="button" className="ps-link" onClick={onOpen} aria-haspopup="dialog">
            Xem lời mời Premium ›
          </button>
        </span>
      )}
    </div>
  );
}

/** DLG-011 Lời mời Premium */
export function PremiumOfferDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={
        <span className="flex items-center gap-3">
          <span className="po-seal po-seal-lg" aria-hidden>
            <StarF />
          </span>
          <span className="font-display text-[30px] leading-9 text-red-700">Lời mời Premium</span>
        </span>
      }
      footer={
        <Button size="md" onClick={onClose}>
          Xong
        </Button>
      }
    >
      <p className="mb-3 text-[15px] text-muted-600">Thành viên Premium được đổi tên. Đọc kỹ điều kiện rồi hãy chọn nhé.</p>
      <PremiumOffer source="profile" />
    </Dialog>
  );
}
