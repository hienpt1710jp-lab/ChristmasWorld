import { Link } from "react-router";
import { NightScene } from "../components/scene";
import { Button } from "../components/ui";

const VARIANTS = {
  forbidden: { title: "Không có quyền", desc: "Trang này chỉ dành cho Super Admin.", cta: "Về Kho quà", to: "/admin/gifts" },
  notfound: { title: "Không tìm thấy trang", desc: "Đường dẫn có thể đã sai hoặc trang không còn nữa.", cta: "Về Lịch", to: "/" },
  offline: { title: "Không kết nối được máy chủ", desc: "Kiểm tra Wi-Fi nội bộ rồi thử lại.", cta: "Thử lại", to: null },
} as const;

/** SCR-014 Trang lỗi chung */
export function ErrorPage({ variant = "notfound" }: { variant?: keyof typeof VARIANTS }) {
  const v = VARIANTS[variant];
  return (
    <div className="on-dark relative isolate flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
      <NightScene className="fixed" />
      <span
        className="relative block aspect-[64/68] w-28 rotate-[-8deg] overflow-hidden rounded-tile shadow-dialog"
        style={{ background: "#CFE2EF" }}
        aria-hidden
      >
        <span className="absolute inset-0 bg-cover" style={{ backgroundImage: "url(/tiles/day-11.svg)", filter: "hue-rotate(180deg)" }} />
        <span className="absolute inset-0 bg-[rgba(14,39,71,.35)]" />
      </span>
      <h1 className="font-display text-[40px] leading-tight font-bold text-white">{v.title}</h1>
      <p className="max-w-sm text-[16px] text-muted-dark">{v.desc}</p>
      {v.to ? (
        <Link to={v.to} className="inline-flex h-[52px] items-center rounded-btn bg-star-400 px-8 font-bold text-[#1B1405] shadow-press-star">
          {v.cta}
        </Link>
      ) : (
        <Button surface="dark" onClick={() => window.location.reload()}>
          {v.cta}
        </Button>
      )}
    </div>
  );
}
