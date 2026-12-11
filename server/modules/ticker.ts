// GL-05 Dải thông báo trúng quà (CHG-025): chọn người trúng ngẫu nhiên để "trêu" người xem. Không đổi DB.
import { randomInt } from "node:crypto";
import { and, desc, eq, isNull, lt, ne, sql, type SQL } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import type { TickerDto } from "../../shared/api-types";
import { calendarPhase, vnDateKey } from "../../shared/calendar";
import { dailyOpens, users } from "../db/schema";
import { requireUser } from "../lib/auth";
import { now } from "../lib/clock";
import { getStartDay } from "../lib/settings";
import { streakOf, tickerReminder } from "../../shared/streak";

/** Quà thật: loại "Chúc may mắn" và quà dự phòng khi hết kho (BR-016, BR-045) */
const realGift = sql`(${dailyOpens.snapshot}->>'type') <> 'luck' and coalesce(${dailyOpens.snapshot}->>'fallback', 'false') <> 'true'`;

export async function tickerRoutes(app: FastifyInstance) {
  const { db, config } = app;
  const year = config.eventYear;

  app.get("/api/ticker", async (req, reply): Promise<TickerDto> => {
    const me = requireUser(req);
    // Mỗi lần gọi chọn lại ngẫu nhiên → không cho trình duyệt / proxy giữ bản cũ
    reply.header("Cache-Control", "no-store");
    const today = vnDateKey(now());

    // BR-047: ẩn khi tắt bằng cấu hình, trước ngày bắt đầu lịch, từ 25/12
    if (!config.winnerTickerEnabled) return { mode: "hidden", today };
    const phase = calendarPhase(today, year, await getStartDay(db));
    if (phase !== "running") return { mode: "hidden", today };

    // Quà của chính người xem hôm nay (có thể nhiều quà khi CHG-022 vào → lấy quà mới nhất)
    const mine = await db
      .select({ title: sql<string>`${dailyOpens.snapshot}->>'title'` })
      .from(dailyOpens)
      .where(and(eq(dailyOpens.userId, me.id), eq(dailyOpens.day, today), realGift))
      .orderBy(desc(dailyOpens.openedAt))
      .limit(1);
    // CHG-030: câu nhắc chuyên cần theo chuỗi của người xem
    let reminder: TickerDto["reminder"] = null;
    if (config.weekendMakeupEnabled) {
      const rows = await db.select({ day: dailyOpens.day, openedAt: dailyOpens.openedAt }).from(dailyOpens).where(eq(dailyOpens.userId, me.id));
      reminder = tickerReminder(streakOf(rows, year, today), today, year);
    }
    if (mine[0]) return { mode: "won", today, myGift: { title: mine[0].title }, drawsLeft: 0, reminder };

    // Còn lượt hôm nay = chưa mở quà hôm nay (mỗi ngày 1 lượt khi chưa có CHG-022)
    const opened = await db
      .select({ id: dailyOpens.id })
      .from(dailyOpens)
      .where(and(eq(dailyOpens.userId, me.id), eq(dailyOpens.day, today)))
      .limit(1);
    const drawsLeft = opened.length ? 0 : 1;

    // Người có thể được nêu tên: không phải người xem, tài khoản đang hoạt động, trúng quà thật
    const eligible = (...extra: SQL[]) =>
      and(ne(dailyOpens.userId, me.id), isNull(users.deactivatedAt), realGift, ...extra);

    const pickDay = async (): Promise<string | null> => {
      const [todayRow] = await db
        .select({ day: dailyOpens.day })
        .from(dailyOpens)
        .innerJoin(users, eq(users.id, dailyOpens.userId))
        .where(eligible(eq(dailyOpens.day, today)))
        .limit(1);
      if (todayRow) return today;
      // Hôm nay chưa ai trúng → ngày gần nhất trước đó
      const [earlier] = await db
        .select({ day: dailyOpens.day })
        .from(dailyOpens)
        .innerJoin(users, eq(users.id, dailyOpens.userId))
        .where(eligible(lt(dailyOpens.day, today)))
        .orderBy(desc(dailyOpens.day))
        .limit(1);
      return earlier?.day ?? null;
    };

    const day = await pickDay();
    if (!day) return { mode: "empty", today, drawsLeft, reminder };

    const pool = await db
      .select({ name: users.username, giftTitle: sql<string>`${dailyOpens.snapshot}->>'title'` })
      .from(dailyOpens)
      .innerJoin(users, eq(users.id, dailyOpens.userId))
      .where(eligible(eq(dailyOpens.day, day)));
    if (!pool.length) return { mode: "empty", today, drawsLeft, reminder }; // vừa bị tắt tài khoản giữa hai truy vấn
    const w = pool[randomInt(pool.length)];
    return { mode: "tease", today, winner: { name: w.name, giftTitle: w.giftTitle, day }, drawsLeft, reminder };
  });
}
