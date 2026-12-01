import { and, eq, sql } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { CalendarDto, OpenResponse } from "../../shared/api-types";
import {
  answersLocked,
  calendarPhase,
  CHRISTMAS_DAY,
  ddmm,
  decemberKey,
  matchingTime,
  tileState,
  vnDateKey,
} from "../../shared/calendar";
import { GIFT_TYPE_META, type GiftType } from "../../shared/gift-types";
import { dailyOpens } from "../db/schema";
import { isAdmin, requireUser } from "../lib/auth";
import { now } from "../lib/clock";
import { badRequest, notFound } from "../lib/http";
import { getStartDay } from "../lib/settings";
import { findOpen, isStockEmpty, openGift, toOpenDto } from "./gift-engine";

/** EC-03: bấm lúc 23:59:59 mà request tới sau 00:00 vẫn tính ngày cũ */
const MIDNIGHT_GRACE_MS = 10_000;

const dayParam = z.object({ day: z.coerce.number().int().min(1).max(CHRISTMAS_DAY) });

export async function calendarRoutes(app: FastifyInstance) {
  const { db, config } = app;
  const year = config.eventYear;

  // SCR-004
  app.get("/api/calendar", async (req): Promise<CalendarDto> => {
    const me = requireUser(req);
    const at = now();
    const today = vnDateKey(at);
    const startDay = await getStartDay(db);
    const opens = await db
      .select({ day: dailyOpens.day, type: sql<string>`${dailyOpens.snapshot}->>'type'` })
      .from(dailyOpens)
      .where(eq(dailyOpens.userId, me.id));
    const openedMap = new Map(opens.map((o) => [o.day, o.type as GiftType]));
    const tiles = Array.from({ length: CHRISTMAS_DAY }, (_, i) => {
      const day = i + 1;
      const date = decemberKey(year, day);
      const giftType = openedMap.get(date);
      const state = tileState({ day, year, todayKey: today, startDay, opened: !!giftType });
      return giftType ? { day, date, state, giftType } : { day, date, state };
    });
    return {
      serverNow: at.toISOString(),
      today,
      eventYear: year,
      startDay,
      phase: calendarPhase(today, year, startDay),
      matchAt: matchingTime(year).toISOString(),
      tiles,
      todayOpened: openedMap.has(today),
      ...(isAdmin(me) ? { stockEmpty: await isStockEmpty(db) } : {}),
    };
  });

  // UC-004 Mở quà hôm nay
  app.post("/api/calendar/open", async (req): Promise<OpenResponse> => {
    const at = now(); // thời điểm bấm = thời điểm request tới, trước mọi truy vấn
    const me = requireUser(req);
    const { day } = dayParam.parse(req.body ?? {});
    const dateKey = decemberKey(year, day);

    const existing = await findOpen(db, me.id, dateKey);
    const today = vnDateKey(at);
    if (existing) return { open: toOpenDto(existing, year, today), alreadyOpened: true };

    if (day === CHRISTMAS_DAY) {
      throw badRequest("Ngày Giáng sinh không mở quà – ghép quà lúc 11:11.", undefined, "CHRISTMAS");
    }
    const startDay = await getStartDay(db);
    if (startDay == null) throw badRequest("Lịch sắp bắt đầu – ban tổ chức đang chuẩn bị quà.", undefined, "NOT_STARTED");
    if (day < startDay) throw badRequest("Ô này không có quà.", undefined, "NO_GIFT");

    const graceKey = vnDateKey(new Date(at.getTime() - MIDNIGHT_GRACE_MS));
    if (dateKey !== today && dateKey !== graceKey) {
      if (dateKey > today) throw badRequest(`Mở vào ngày ${ddmm(dateKey)} – quay lại nhé!`, undefined, "LOCKED");
      throw badRequest(`Đã lỡ – ô ${ddmm(dateKey)} không mở bù được`, undefined, "MISSED");
    }

    const { open, alreadyOpened } = await openGift(db, me.id, dateKey, at);
    if (!alreadyOpened && open.giftId == null) {
      req.log.warn({ userId: me.id, day: dateKey }, "Kho quà hết – trả 'Chúc may mắn lần sau' (BR-016)");
    }
    return { open: toOpenDto(open, year, today), alreadyOpened };
  });

  // SCR-006 Xem lại quà (FR-012)
  app.get("/api/calendar/days/:day", async (req) => {
    const me = requireUser(req);
    const { day } = dayParam.parse(req.params);
    const open = await findOpen(db, me.id, decemberKey(year, day));
    if (!open) throw notFound("Bạn chưa mở quà ngày này.");
    return { open: toOpenDto(open, year, vnDateKey(now())) };
  });

  // UC-007 Trả lời câu đố / thử thách / câu hỏi thật lòng
  app.put("/api/calendar/days/:day/answer", async (req) => {
    const me = requireUser(req);
    const { day } = dayParam.parse(req.params);
    const { answer } = z
      .object({ answer: z.string().max(500, "Câu trả lời tối đa 500 ký tự.") })
      .parse(req.body ?? {});
    const dateKey = decemberKey(year, day);
    const open = await findOpen(db, me.id, dateKey);
    if (!open) throw notFound("Bạn chưa mở quà ngày này.");
    if (!GIFT_TYPE_META[open.snapshot.type]?.answerable) throw badRequest("Quà này không có ô trả lời.");
    const today = vnDateKey(now());
    if (answersLocked(today, year)) {
      throw badRequest("Đã khóa sau 25/12 – chỉ xem.", undefined, "ANSWER_LOCKED");
    }
    const text = answer.trim();
    const [updated] = await db
      .update(dailyOpens)
      .set({
        answer: text || null,
        answeredAt: text ? now() : null,
        answerEdited: open.answerEdited || (open.answer != null && text !== open.answer),
      })
      .where(and(eq(dailyOpens.id, open.id), eq(dailyOpens.userId, me.id)))
      .returning();
    return { open: toOpenDto(updated, year, today) };
  });
}
