// CHG-038 – POP-005 "Tìm admin thừa kế hệ thống". Chỉ hiện 1 lần mỗi tài khoản nên không đóng được
// bằng cách bấm ra ngoài / Esc – người xem phải chọn một nút.
import { useState } from "react";
import { HEIR_REWARD, type HeirClaimResponse } from "../../../shared/heir";
import { api, errorMessage } from "../lib/api";
import { useToast } from "../lib/toast";
import { Icon } from "./icons";
import { Button, Dialog } from "./ui";

export function HeirDialog({ onClose }: { onClose: () => void }) {
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<HeirClaimResponse | null>(null);

  const claim = async () => {
    setSaving(true);
    try {
      setResult(await api<HeirClaimResponse>("/api/me/heir/claim", { method: "POST" }));
    } catch (e) {
      toast(errorMessage(e), { icon: "info" }); // giữ popup để bấm lại
    } finally {
      setSaving(false);
    }
  };

  const title = !result ? "Tìm admin thừa kế hệ thống" : result.won ? "Bạn là người thừa kế!" : "Chậm mất rồi!";

  return (
    <Dialog
      open
      onClose={onClose}
      dismissable={false}
      title={title}
      footer={
        result ? (
          <Button onClick={onClose}>{result.won ? "Tuyệt vời!" : "Đóng"}</Button>
        ) : (
          <>
            <Button variant="secondary" onClick={onClose} disabled={saving}>
              Thôi, nhường bạn khác
            </Button>
            <Button onClick={() => void claim()} loading={saving} loadingText="Đang giành…">
              Tôi nhận thừa kế!
            </Button>
          </>
        )
      }
    >
      <div className="flex flex-col items-center gap-3 text-center" aria-live="polite">
        <span className="flex size-16 items-center justify-center rounded-full bg-star-400 text-[#1B1405]">
          <Icon name={result && !result.won ? "clock" : "trophy"} className="size-8" />
        </span>
        {!result ? (
          <p className="text-base leading-6 text-ink-900">
            Người <b>nhanh tay nhất</b> sẽ là người thừa kế hệ thống và nhận kinh phí <b className="text-red-700">{HEIR_REWARD}</b> từ admin mùa 1.
          </p>
        ) : result.won ? (
          <p className="text-base leading-6 text-ink-900">
            Chúc mừng <b>{result.winnerName}</b>! Admin mùa 1 sẽ trao cho bạn kinh phí <b className="text-red-700">{HEIR_REWARD}</b>.
          </p>
        ) : (
          <p className="text-base leading-6 text-ink-900">
            <b>{result.winnerName}</b> đã nhận thừa kế trước bạn.
          </p>
        )}
      </div>
    </Dialog>
  );
}
