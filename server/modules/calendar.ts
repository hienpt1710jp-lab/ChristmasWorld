import { and, asc, eq, sql } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { CalendarDto, DayOpensResponse, OpenResponse } from "../../shared/api-types";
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
import { isMakeupOpen, isWeekend, makeupOf, streakOf } from "../../shared/streak";
import { giverNames } from "./member-wish";
import { bonusAmountFor, drawBudget, drawConfigOf, findOpen, isStockEmpty, listOpens, openGift, toOpenDto } from "./gift-engine";

/** EC-03: bấm lúc 23:59:59 mà request tới sau 00:00 vẫn tính ngày cũ */
const MIDNIGHT_GRACE_MS = 10_000;

const dayParam = z.object({ day: z.coerce.number().int().min(1).max(CHRISTMAS_DAY) });
const drawNoSchema = z.coerce.number().int().min(1).max(20);

export async function calendarRoutes(app: FastifyInstance) {
  const { db, config } = app;
  const year = config.eventYear;
  const drawCfg = drawConfigOf(config);

  /** Tổng số lượt của một ngày: hôm nay = cơ bản + thưởng đã nhận; ngày trước = số kết quả đã mở */
  const totalFor = async (userId: string, dateKey: string, today: string) => {
    const b = await drawBudget(db, userId, dateKey, drawCfg);
    return dateKey === today ? b.total : b.used;
  };

  // SCR-004
  app.get("/api/calendar", async (req): Promise<CalendarDto> => {
    const me = requireUser(req);
    const at = now();
    const today = vnDateKey(at);
    const startDay = await getStartDay(db);
    const opens = await db
      .select({ day: dailyOpens.day, drawNo: dailyOpens.drawNo, openedAt: dailyOpens.openedAt, type: sql<string>`${dailyOpens.snapshot}->>'type'` })
      .from(dailyOpens)
      .where(eq(dailyOpens.userId, me.id))
      .orderBy(asc(dailyOpens.day), asc(dailyOpens.drawNo));
    const openedMap = new Map<string, GiftType>(); // loại quà của lượt 1
    const countMap = new Map<string, number>();
    for (const o of opens) {
      if (!openedMap.has(o.day)) openedMap.set(o.day, o.type as GiftType);
      countMap.set(o.day, (countMap.get(o.day) ?? 0) + 1);
    }
    // CHG-030: chuỗi chăm chỉ + mở bù cuối tuần
    const streak = config.weekendMakeupEnabled ? streakOf(opens, year, today) : undefined;
    const makeup = streak ? makeupOf(opens, year, startDay, at, streak) : undefined;
    const makeupMap = new Map<string, "wait" | "ready" | "done">();
    for (const m of makeup?.days ?? []) {
      if (m.opened) makeupMap.set(m.date, "done");
      else if (makeup?.status === "wait" && today === decemberKey(year, CHRISTMAS_DAY)) makeupMap.set(m.date, "wait");
      else if (makeup?.status === "open") makeupMap.set(m.date, "ready");
    }
    const tiles = Array.from({ length: CHRISTMAS_DAY }, (_, i) => {
      const day = i + 1;
      const date = decemberKey(year, day);
      const giftType = openedMap.get(date);
      const state = tileState({ day, year, todayKey: today, startDay, opened: !!giftType });
      const n = countMap.get(date) ?? 0;
      const mk = makeupMap.get(date);
      const extra = mk ? { makeup: mk } : {};
      return giftType ? { day, date, state, giftType, ...(n >= 2 ? { draws: n } : {}), ...extra } : { day, date, state, ...extra };
    });
    const phase = calendarPhase(today, year, startDay);
    const budget = await drawBudget(db, me.id, today, drawCfg);
    return {
      serverNow: at.toISOString(),
      today,
      eventYear: year,
      startDay,
      phase,
      matchAt: matchingTime(year).toISOString(),
      tiles,
      todayOpened: budget.used >= 1,
      bonusDrawsToday: budget.bonus,
      drawLimitToday: budget.total,
      drawsUsedToday: budget.used,
      drawsLeftToday: phase === "running" ? budget.left : 0,
      // Còn nhận được lượt thưởng hôm nay: đang bật, chưa nhận, lịch đang chạy (01 → 24/12)
      bonusAvailable: drawCfg.shareBonusPerDay > 0 && budget.bonus === 0 && phase === "running",
      bonusAmountToday: bonusAmountFor(drawCfg, today),
      ...(isAdmin(me) ? { stockEmpty: await isStockEmpty(db) } : {}),
      ...(streak ? { streak } : {}),
      ...(makeup ? { makeup } : {}),
    };
  });

  // CHG-030 (FR-047, BR-061 → BR-064): mở bù 1 ngày thứ Bảy / Chủ nhật đã lỡ – 25/12 từ 11:11 đến 23:59, người đủ chuỗi
  app.post("/api/calendar/makeup", async (req): Promise<OpenResponse> => {
    const at = now();
    const me = requireUser(req);
    const { day } = dayParam.parse(req.body ?? {});
    if (!config.weekendMakeupEnabled) throw badRequest("Chức năng mở bù đang tắt.", undefined, "MAKEUP_DISABLED");
    const dateKey = decemberKey(year, day);
    const today = vnDateKey(at);
    const rows = await db.select({ day: dailyOpens.day, openedAt: dailyOpens.openedAt }).from(dailyOpens).where(eq(dailyOpens.userId, me.id));
    const startDay = await getStartDay(db);
    const streak = streakOf(rows, year, today);
    const mk = makeupOf(rows, year, startDay, at, streak);
    const respond = async (open: Parameters<typeof toOpenDto>[0], alreadyOpened: boolean, left: number): Promise<OpenResponse> => {
      const b = await drawBudget(db, me.id, today, drawCfg);
      return {
        open: toOpenDto(open, year, today, 1, await giverNames(db, [open.snapshot])),
        alreadyOpened,
        drawLimitToday: b.total,
        drawsUsedToday: b.used,
        drawsLeftToday: b.left,
        makeupLeft: left,
      };
    };
    // Đã mở bù ngày này → trả lại đúng quà cũ (idempotent – 2 tab / bấm 2 lần)
    const existing = await findOpen(db, me.id, dateKey, 1);
    if (existing && isMakeupOpen(existing.day, existing.openedAt)) {
      return respond(existing, true, mk.days.filter((d) => !d.opened).length);
    }
    if (mk.status === "none") throw badRequest("Chưa đủ chuỗi chăm chỉ 14 → 24/12.", undefined, "MAKEUP_NOT_ELIGIBLE");
    if (mk.status === "wait") throw badRequest("Mở bù từ 11:11 hôm nay – quay lại nhé!", undefined, "MAKEUP_NOT_YET");
    if (mk.status === "closed") throw badRequest("Đã hết giờ mở bù (23:59 ngày 25/12).", undefined, "MAKEUP_CLOSED");
    if (!isWeekend(year, day)) throw badRequest("Chỉ thứ Bảy, Chủ nhật mới được mở bù.", undefined, "MAKEUP_NOT_WEEKEND");
    const target = mk.days.find((d) => d.date === dateKey);
    if (!target) throw badRequest(`Ô ${ddmm(dateKey)} không mở bù được.`, undefined, "MAKEUP_NOT_AVAILABLE");
    const { open, alreadyOpened } = await openGift(db, me.id, dateKey, at, undefined, { config: drawCfg, drawNo: 1 });
    if (!alreadyOpened && open.giftId == null) {
      req.log.warn({ userId: me.id, day: dateKey }, "Kho quà hết khi mở bù – trả 'Chúc may mắn lần sau' (BR-016)");
    }
    return respond(open, alreadyOpened, mk.days.filter((d) => !d.opened && d.date !== dateKey).length);
  });

  // UC-004 Mở quà hôm nay (mỗi lần gọi mở 1 lượt – CHG-022)
  app.post("/api/calendar/open", async (req): Promise<OpenResponse> => {
    const at = now(); // thời điểm bấm = thời điểm request tới, trước mọi truy vấn
    const me = requireUser(req);
    const { day, drawNo } = z.object({ day: dayParam.shape.day, drawNo: drawNoSchema.optional() }).parse(req.body ?? {});
    const dateKey = decemberKey(year, day);
    const today = vnDateKey(at);
    const graceKey = vnDateKey(new Date(at.getTime() - MIDNIGHT_GRACE_MS)); // EC-03
    const respond = async (open: Parameters<typeof toOpenDto>[0], alreadyOpened: boolean): Promise<OpenResponse> => {
      const b = await drawBudget(db, me.id, dateKey, drawCfg);
      return {
        open: toOpenDto(open, year, today, dateKey === today ? b.total : b.used, await giverNames(db, [open.snapshot])),
        alreadyOpened,
        drawLimitToday: b.total,
        drawsUsedToday: b.used,
        drawsLeftToday: b.left,
      };
    };

    // Đã có kết quả → trả lại đúng kết quả cũ, kể cả khi ô đã qua (R1)
    const existing = await listOpens(db, me.id, dateKey);
    if (existing.length > 0) {
      const same = drawNo != null ? existing.find((o) => o.drawNo === drawNo) : dateKey !== today && dateKey !== graceKey ? existing[0] : undefined;
      if (same) return respond(same, true);
    }

    if (day === CHRISTMAS_DAY) {
      throw badRequest("Ngày Giáng sinh không mở quà – ghép quà lúc 11:11.", undefined, "CHRISTMAS");
    }
    const startDay = await getStartDay(db);
    if (startDay == null) throw badRequest("Lịch sắp bắt đầu – ban tổ chức đang chuẩn bị quà.", undefined, "NOT_STARTED");
    if (day < startDay) throw badRequest("Ô này không có quà.", undefined, "NO_GIFT");

    if (dateKey !== today && dateKey !== graceKey) {
      if (dateKey > today) throw badRequest(`Mở vào ngày ${ddmm(dateKey)} – quay lại nhé!`, undefined, "LOCKED");
      throw badRequest(`Đã lỡ – ô ${ddmm(dateKey)} không mở bù được`, undefined, "MISSED");
    }

    // Mỗi lần gọi mở đúng 1 lượt; trong cửa sổ 10 s sau 00:00 (dateKey !== today) chỉ được 1 lượt (BR-042)
    const { open, alreadyOpened } = await openGift(db, me.id, dateKey, at, undefined, { config: drawCfg, drawNo, grace: dateKey !== today });
    if (!alreadyOpened && open.giftId == null) {
      req.log.warn({ userId: me.id, day: dateKey, drawNo: open.drawNo }, "Kho quà hết – trả 'Chúc may mắn lần sau' (BR-016)");
    }
    return respond(open, alreadyOpened);
  });

  // SCR-006 Xem lại quà (FR-012) – ngày có nhiều quà trả đủ danh sách theo lượt
  app.get("/api/calendar/days/:day", async (req): Promise<DayOpensResponse> => {
    const me = requireUser(req);
    const { day } = dayParam.parse(req.params);
    const dateKey = decemberKey(year, day);
    const rows = await listOpens(db, me.id, dateKey);
    if (rows.length === 0) throw notFound("Bạn chưa mở quà ngày này.");
    const today = vnDateKey(now());
    const total = await totalFor(me.id, dateKey, today);
    const names = await giverNames(db, rows.map((r) => r.snapshot));
    const opens = rows.map((o) => toOpenDto(o, year, today, total, names));
    return { open: opens[0], opens };
  });

  // UC-007 Trả lời câu đố / thử thách / câu hỏi thật lòng (theo từng lượt – mặc định lượt 1)
  app.put("/api/calendar/days/:day/answer", async (req) => {
    const me = requireUser(req);
    const { day } = dayParam.parse(req.params);
    const { answer, drawNo } = z
      .object({ answer: z.string().max(500, "Câu trả lời tối đa 500 ký tự."), drawNo: drawNoSchema.default(1) })
      .parse(req.body ?? {});
    const dateKey = decemberKey(year, day);
    const open = await findOpen(db, me.id, dateKey, drawNo);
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
    return { open: toOpenDto(updated, year, today, await totalFor(me.id, dateKey, today), await giverNames(db, [updated.snapshot])) };
  });
}
