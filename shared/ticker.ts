// Câu hiển thị trên dải thông báo trúng quà (CHG-025, BR-044 / BR-045). Thuần dữ liệu → dùng chung cho giao diện và test.
import type { TickerDto } from "./api-types";
import { ddmm } from "./calendar";

export type TickerPart =
  | { kind: "text"; text: string }
  /** Tên người trúng – xanh noel đậm */
  | { kind: "name"; text: string }
  /** Tên quà – đỏ đậm */
  | { kind: "gift"; text: string }
  /** Icon mặt cười đểu (SVG, không dùng emoji) */
  | { kind: "smirk" };

export interface TickerSentence {
  parts: TickerPart[];
  /** Dải băng vàng (chúc mừng) thay cho băng kem */
  gold: boolean;
  /** Văn bản thuần cho trình đọc màn hình (không có icon) */
  plain: string;
}

/** "YYYY-MM-DD" của ngày liền trước (lịch Gregorian, không phụ thuộc múi giờ máy) */
export function previousDayKey(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d - 1)).toISOString().slice(0, 10);
}

/** null = không hiện dải (mode hidden) */
export function tickerSentence(dto: TickerDto): TickerSentence | null {
  let parts: TickerPart[];
  let gold = false;
  switch (dto.mode) {
    case "won": {
      gold = true;
      const left = dto.drawsLeft ?? 0;
      parts = [
        { kind: "text", text: "Chúc mừng bạn đã bốc trúng " },
        { kind: "gift", text: dto.myGift?.title ?? "" },
        { kind: "text", text: left > 0 ? ` nhé. Hôm nay còn ${left} lượt – bốc tiếp nè!` : " nhé. Ngày mai lại bốc quà tiếp nè!" },
      ];
      break;
    }
    case "tease": {
      const w = dto.winner;
      if (!w) return null;
      // Hôm nay chưa ai trúng → người trúng ở ngày gần nhất trước đó (BR-045)
      const when = w.day === dto.today ? "" : w.day === previousDayKey(dto.today) ? "Hôm qua " : `Ngày ${ddmm(w.day)}, `;
      parts = [
        ...(when ? [{ kind: "text", text: when } as const] : []),
        { kind: "name", text: w.name },
        { kind: "text", text: " đã trúng " },
        { kind: "gift", text: w.giftTitle },
        { kind: "text", text: ". Còn bạn thì sao, lại chờ may mắn đến à? " },
        { kind: "smirk" },
      ];
      break;
    }
    case "empty":
      parts = [{ kind: "text", text: "Quà hôm nay vẫn đang chờ người may mắn đầu tiên. Bạn thử vận may chưa?" }];
      break;
    default:
      return null;
  }
  const plain = parts
    .map((p) => (p.kind === "smirk" ? "" : p.text))
    .join("")
    .replace(/\s+/g, " ")
    .trim();
  return { parts, gold, plain };
}
