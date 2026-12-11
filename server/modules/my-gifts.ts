// SCR-018 Giỏ quà (CHG-027): danh sách mọi quà mình đã nhận. Không đổi DB.
import { desc, eq } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import type { MyGiftItemDto, MyGiftsDto } from "../../shared/api-types";
import { GIFT_TYPE_META, isPlayableAudio } from "../../shared/gift-types";
import { dailyOpens, type DailyOpenRow } from "../db/schema";
import { requireUser } from "../lib/auth";
import { isMakeupOpen } from "../../shared/streak";
import { giverNames, publicGift } from "./member-wish";

const SUMMARY_MAX = 200;

function summarize(text: string): string {
  const t = text.replace(/\s+/g, " ").trim();
  return t.length > SUMMARY_MAX ? `${t.slice(0, SUMMARY_MAX - 1).trimEnd()}…` : t;
}

export function toMyGiftItem(o: DailyOpenRow, names?: Map<string, string>): MyGiftItemDto {
  const s = publicGift(o.snapshot, names);
  const item: MyGiftItemDto = {
    day: Number(o.day.slice(8, 10)),
    date: o.day,
    type: s.type,
    title: s.title,
    // Chỉ nội dung nhìn thấy được lúc trúng – tuyệt đối không có đáp án (s.solution)
    summary: summarize(s.content ?? ""),
    isLuck: s.type === "luck",
    openedAt: o.openedAt.toISOString(),
  };
  if (s.giver) item.giver = s.giver;
  if (isMakeupOpen(o.day, o.openedAt)) item.isMakeup = true;
  if (o.code) item.code = o.code;
  if (s.delivery === "hand") item.handedOver = o.deliveredAt != null;
  if (GIFT_TYPE_META[s.type]?.answerable) item.answered = o.answer != null;
  if (s.type === "song" && s.url && isPlayableAudio(s.url)) item.hasPlayer = true;
  return item;
}

export async function myGiftRoutes(app: FastifyInstance) {
  const { db } = app;

  // Chỉ lấy người dùng từ phiên đăng nhập – không nhận bất kỳ tham số người dùng nào (BR-048)
  app.get("/api/me/gifts", async (req, reply): Promise<MyGiftsDto> => {
    const me = requireUser(req);
    // Có mã voucher / thẻ → tuyệt đối không cho trình duyệt hay proxy lưu lại (C-33)
    reply.header("Cache-Control", "no-store");
    const rows = await db
      .select()
      .from(dailyOpens)
      .where(eq(dailyOpens.userId, me.id))
      .orderBy(desc(dailyOpens.day), desc(dailyOpens.openedAt));
    const names = await giverNames(db, rows.map((r) => r.snapshot));
    const items = rows.map((r) => toMyGiftItem(r, names));
    return {
      items,
      counts: {
        gifts: items.filter((i) => !i.isLuck).length,
        waiting: items.filter((i) => i.handedOver === false).length,
        luck: items.filter((i) => i.isLuck).length,
      },
    };
  });
}
