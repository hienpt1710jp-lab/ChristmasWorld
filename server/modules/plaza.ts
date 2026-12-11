// Quảng trường Giáng sinh (CHG-021): đọc bài, gửi bài, lượt thưởng chia sẻ.
//
// ẨN DANH (BR-034): `posts.author_user_id` / `bonus_day` chỉ có ở bài nhận lượt thưởng (tối đa 1 bài / người / ngày) và
// chỉ dùng để cộng lượt thưởng đúng 1 lần / ngày. Không bao giờ đưa vào DTO, log hay audit; không có API / trang quản trị nào đọc bài.
// CHG-024: người viết có thể TỰ NHẬP một tên hiển thị cho bài (`signature`, công khai, không gắn tài khoản); không nhập = "Ẩn danh".
import { randomInt } from "node:crypto";
import { count, desc, eq, sql } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { CreatePostResponse, PlazaStateDto, PostDto, PostsResponse } from "../../shared/api-types";
import { plazaPhase, vnDateKey } from "../../shared/calendar";
import { checkPostContent, checkSignature, ORNAMENT_COLORS, ORNAMENT_SHAPES } from "../../shared/plaza";
import { posts, users, type PostRow } from "../db/schema";
import { requireUser } from "../lib/auth";
import { now } from "../lib/clock";
import { badRequest, HttpError } from "../lib/http";
import { bonusAmountFor, bonusReceived, drawConfigOf } from "./gift-engine";

const PAGE_DEFAULT = 100;
const PAGE_MAX = 200;

/** Chỉ chọn đúng các trường công khai – không bao giờ trả cả dòng `posts` */
export function toPostDto(p: Pick<PostRow, "id" | "content" | "ornamentShape" | "ornamentColor" | "signature" | "createdAt">): PostDto {
  return { id: p.id, content: p.content, shape: p.ornamentShape, color: p.ornamentColor, signature: p.signature, createdAt: p.createdAt.toISOString() };
}

/** Các cột công khai của `posts` (không có author_user_id / bonus_day) */
const publicPostColumns = {
  id: posts.id,
  content: posts.content,
  ornamentShape: posts.ornamentShape,
  ornamentColor: posts.ornamentColor,
  signature: posts.signature,
  createdAt: posts.createdAt,
};

const encodeCursor = (p: Pick<PostRow, "id" | "createdAt">) => Buffer.from(`${p.createdAt.toISOString()}|${p.id}`).toString("base64url");
function decodeCursor(c: string): { at: Date; id: string } | null {
  const [iso, id] = Buffer.from(c, "base64url").toString("utf8").split("|");
  const at = new Date(iso ?? "");
  return Number.isNaN(at.getTime()) || !id || !z.uuid().safeParse(id).success ? null : { at, id };
}

export async function plazaRoutes(app: FastifyInstance) {
  const { db, config } = app;
  const year = config.eventYear;
  const cfg = drawConfigOf(config);

  const state = async (userId: string): Promise<PlazaStateDto> => {
    const at = now();
    const today = vnDateKey(at);
    const phase = plazaPhase(today, year);
    const claimed = (await bonusReceived(db, userId, today, cfg)) > 0;
    return {
      serverNow: at.toISOString(),
      today,
      phase,
      canPost: phase === "open",
      bonusEnabled: cfg.shareBonusPerDay > 0,
      bonusClaimedToday: claimed,
      bonusAvailable: cfg.shareBonusPerDay > 0 && !claimed && phase === "open",
      bonusAmount: bonusAmountFor(cfg, today),
    };
  };

  // SCR-015: trạng thái chip thưởng, quyền gửi bài
  app.get("/api/plaza/state", async (req): Promise<PlazaStateDto> => state(requireUser(req).id));

  // SCR-015 / SCR-017: danh sách bài, mới nhất trước, phân trang bằng con trỏ. Không có thông tin người viết.
  app.get("/api/plaza/posts", async (req): Promise<PostsResponse> => {
    requireUser(req);
    const q = z
      .object({ cursor: z.string().max(200).optional(), limit: z.coerce.number().int().min(1).max(PAGE_MAX).default(PAGE_DEFAULT) })
      .parse(req.query);
    const cur = q.cursor ? decodeCursor(q.cursor) : null;
    if (q.cursor && !cur) throw badRequest("Con trỏ trang không hợp lệ.", undefined, "BAD_CURSOR");
    const rows = await db
      .select(publicPostColumns)
      .from(posts)
      .where(cur ? sql`(${posts.createdAt}, ${posts.id}) < (${cur.at.toISOString()}::timestamptz, ${cur.id}::uuid)` : undefined)
      .orderBy(desc(posts.createdAt), desc(posts.id))
      .limit(q.limit + 1);
    const page = rows.slice(0, q.limit);
    const [{ n }] = await db.select({ n: count() }).from(posts);
    return {
      posts: page.map(toPostDto),
      nextCursor: rows.length > q.limit ? encodeCursor(page[page.length - 1]) : null,
      total: n,
    };
  });

  // SCR-016: gửi bài (BR-033, BR-036, BR-039, BR-040)
  app.post("/api/plaza/posts", async (req): Promise<CreatePostResponse> => {
    const at = now();
    const me = requireUser(req);
    const body = z.object({ content: z.string(), signature: z.string().max(200).nullish() }).parse(req.body ?? {});

    const today = vnDateKey(at);
    const phase = plazaPhase(today, year);
    if (phase === "before") throw new HttpError(403, "PLAZA_CLOSED", "Quảng trường chưa mở – hẹn bạn từ ngày 01/12.");
    if (phase === "readonly") {
      throw new HttpError(403, "PLAZA_READONLY", "Quảng trường mở để ngắm – cảm ơn mọi điều ước mùa này.");
    }
    const check = checkPostContent(body.content);
    if (!check.ok) throw badRequest(check.message, { content: check.message }, "VALIDATION");
    // CHG-024: tên người chúc tự nhập; trống / không gửi = ẩn danh
    const sig = checkSignature(body.signature);
    if (!sig.ok) throw badRequest(sig.message, { signature: sig.message }, "VALIDATION");

    const result = await db.transaction(async (tx) => {
      // Khóa dòng người dùng: 2 tab / 2 request gửi cùng lúc xử lý lần lượt → chỉ 1 bài được cộng lượt (BR-040).
      // Chỉ mục duy nhất một phần (author_user_id, bonus_day) là lớp bảo vệ thứ hai.
      await tx.select({ id: users.id }).from(users).where(eq(users.id, me.id)).for("update");
      const claimedBefore = await bonusReceived(tx, me.id, today, cfg);
      const grant = claimedBefore === 0 && cfg.shareBonusPerDay > 0;
      const [row] = await tx
        .insert(posts)
        .values({
          content: check.value,
          ornamentShape: ORNAMENT_SHAPES[randomInt(ORNAMENT_SHAPES.length)],
          ornamentColor: randomInt(ORNAMENT_COLORS),
          signature: sig.value,
          createdAt: at,
          // Chỉ bài nhận lượt thưởng mới gắn tài khoản (để chặn trùng); các bài còn lại không gắn với ai (BR-034)
          authorUserId: grant ? me.id : null,
          bonusDay: grant ? today : null,
        })
        .returning(publicPostColumns);
      return { row, grant, claimed: claimedBefore > 0 || grant };
    });

    return { post: toPostDto(result.row), bonusGranted: result.grant, bonusClaimedToday: result.claimed, bonusDraws: bonusAmountFor(cfg, today) };
  });
}
