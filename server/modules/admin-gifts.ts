import { asc, count, desc, eq } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { GiftAdminDto, GiftDetailDto, GiftListResponse, GiftSnapshot } from "../../shared/api-types";
import { GIFT_TYPE_META, GIFT_TYPES, maskCode, parseCodeList, type GiftType } from "../../shared/gift-types";
import type { DbOrTx } from "../db/client";
import { dailyOpens, giftCodes, gifts, type GiftRow } from "../db/schema";
import { audit } from "../lib/audit";
import { requireAdmin } from "../lib/auth";
import { badRequest, notFound } from "../lib/http";
import { MAX_AUDIO_BYTES, saveGiftAudio, saveGiftImage, uploadUrl } from "../lib/images";
import { readMultipart } from "../lib/multipart";
import { giverNames } from "./member-wish";

const giftInputSchema = z.object({
  type: z.enum(GIFT_TYPES, { error: "Hãy chọn loại quà." }),
  title: z.string().trim().min(1, "Hãy nhập tiêu đề.").max(80, "Tiêu đề tối đa 80 ký tự."),
  content: z.string().max(2000, "Nội dung tối đa 2000 ký tự.").default(""),
  solution: z.string().max(500, "Đáp án tối đa 500 ký tự.").default(""),
  url: z.string().trim().max(1000).nullable().default(null),
  imagePath: z.string().trim().max(300).nullable().default(null),
  delivery: z.enum(["code", "hand"]).nullable().default(null),
  quantityMode: z.enum(["unlimited", "limited"]).default("unlimited"),
  quantityLimit: z.coerce.number().int().min(0, "Số lượng phải ≥ 0.").max(100000).nullable().default(null),
  weight: z.coerce.number().int("Trọng số là số nguyên.").min(1, "Trọng số tối thiểu là 1.").max(1000, "Trọng số tối đa 1000."),
  status: z.enum(["visible", "hidden"]).default("visible"),
  newCodes: z.string().max(200_000).default(""),
});
type GiftInputParsed = z.infer<typeof giftInputSchema>;

function isCodeGift(g: { type: string; delivery: string | null }) {
  return (g.type === "voucher" || g.type === "phone_card") && g.delivery === "code";
}

function remainingOf(g: GiftRow): number | null {
  return g.quantityLimit == null ? null : Math.max(0, g.quantityLimit - g.issuedCount);
}

function isEligible(g: GiftRow): boolean {
  const rem = remainingOf(g);
  return g.status === "visible" && (rem == null || rem > 0) && g.weight >= 1;
}

function toDto(g: GiftRow, totalWeight: number, giverName?: string | null): GiftAdminDto {
  const remaining = remainingOf(g);
  const eligible = isEligible(g);
  return {
    id: g.id,
    type: g.type as GiftType,
    title: g.title,
    content: g.content,
    solution: g.solution ?? "",
    url: g.url,
    imageUrl: uploadUrl(g.imagePath),
    imagePath: g.imagePath,
    delivery: g.delivery,
    quantityLimit: g.quantityLimit,
    issuedCount: g.issuedCount,
    remaining,
    weight: g.weight,
    status: g.status,
    effectiveStatus: g.status === "hidden" ? "hidden" : remaining === 0 ? "out" : "visible",
    estimatedPercent: eligible && totalWeight > 0 ? Math.round((g.weight / totalWeight) * 1000) / 10 : null,
    ...(g.giverUserId ? { memberWish: true } : {}),
    ...(giverName ? { giverName } : {}),
    createdAt: g.createdAt.toISOString(),
    updatedAt: g.updatedAt.toISOString(),
  };
}

/** CHG-029: tên hiện tại của người tặng thẻ ước của thành viên */
async function giverNameMap(db: DbOrTx, rows: GiftRow[]): Promise<Map<string, string>> {
  return giverNames(db, rows.filter((g) => g.giverUserId).map((g) => ({ giverUserId: g.giverUserId ?? undefined }) as GiftSnapshot));
}

async function loadAll(db: DbOrTx) {
  const rows = await db.select().from(gifts).orderBy(desc(gifts.createdAt), asc(gifts.id));
  const totalWeight = rows.filter(isEligible).reduce((s, g) => s + g.weight, 0);
  return { rows, totalWeight };
}

/** Kiểm tra theo loại (E1) – trả về lỗi theo trường */
function validateByType(input: GiftInputParsed): Record<string, string> {
  const errors: Record<string, string> = {};
  const meta = GIFT_TYPE_META[input.type];
  if (meta.requires === "content" && !input.content.trim()) errors.content = `Quà “${meta.label}” cần có nội dung.`;
  if (meta.requires === "url") {
    if (!input.url) errors.url = `Quà “${meta.label}” cần có URL.`;
  }
  if (input.url && !/^https?:\/\/\S+$/i.test(input.url) && !/^\/uploads\/songs\/[\w.-]+$/.test(input.url)) errors.url = "URL phải bắt đầu bằng http:// hoặc https://";
  if (meta.requires === "image" && !input.imagePath) errors.imagePath = `Quà “${meta.label}” cần có ảnh.`;
  if (meta.hasDelivery && !input.delivery) errors.delivery = "Hãy chọn cách trao.";
  if (input.quantityMode === "limited" && input.quantityLimit == null && !(meta.hasDelivery && input.delivery === "code")) {
    errors.quantityLimit = "Hãy nhập số lượng.";
  }
  return errors;
}

export async function adminGiftRoutes(app: FastifyInstance) {
  const { db, config } = app;

  // SCR-008 Kho quà
  app.get("/api/admin/gifts", async (req): Promise<GiftListResponse> => {
    const me = requireAdmin(req);
    const { rows, totalWeight } = await loadAll(db);
    // CHG-029: chỉ Super Admin thấy người tặng thẻ ước của thành viên
    const names = me.role === "super_admin" ? await giverNameMap(db, rows) : new Map<string, string>();
    const dtos = rows.map((g) => toDto(g, totalWeight, g.giverUserId ? names.get(g.giverUserId) : null));
    const visibleInRandom = rows.filter(isEligible).length;
    return { gifts: dtos, totalWeight, visibleInRandom, stockEmpty: visibleInRandom === 0 };
  });

  app.get("/api/admin/gifts/:id", async (req): Promise<GiftDetailDto> => {
    const me = requireAdmin(req);
    const { id } = z.object({ id: z.uuid() }).parse(req.params);
    const { rows, totalWeight } = await loadAll(db);
    const g = rows.find((r) => r.id === id);
    if (!g) throw notFound("Không tìm thấy quà.");
    const codes = await db
      .select({ id: giftCodes.id, code: giftCodes.code, assignedTo: giftCodes.assignedTo })
      .from(giftCodes)
      .where(eq(giftCodes.giftId, id))
      .orderBy(asc(giftCodes.seq));
    const masked = me.role !== "super_admin"; // BR-022
    return {
      ...toDto(g, totalWeight, g.giverUserId && !masked ? (await giverNameMap(db, [g])).get(g.giverUserId) : null),
      codes: codes.map((c) => ({ id: c.id, code: masked ? maskCode(c.code) : c.code, assigned: c.assignedTo != null })),
      codesMasked: masked,
    };
  });

  // Ảnh quà meme
  app.post("/api/admin/uploads/gift-image", async (req) => {
    requireAdmin(req);
    const { file } = await readMultipart(req);
    if (!file) throw badRequest("Hãy chọn ảnh.", { image: "Hãy chọn ảnh." });
    const imagePath = await saveGiftImage(config.dataDir, file);
    return { imagePath, imageUrl: uploadUrl(imagePath) };
  });

  // File nhạc cho quà "Bài hát" – phát ngay trên web
  app.post("/api/admin/uploads/gift-audio", async (req) => {
    requireAdmin(req);
    const { file } = await readMultipart(req, MAX_AUDIO_BYTES);
    if (!file) throw badRequest("Hãy chọn file nhạc.", { audio: "Hãy chọn file nhạc." });
    const audioPath = await saveGiftAudio(config.dataDir, file);
    return { url: uploadUrl(audioPath) };
  });

  // UC-005 Thêm quà
  app.post("/api/admin/gifts", async (req) => {
    const me = requireAdmin(req);
    const input = parseInput(req.body);
    const created = await db.transaction(async (tx) => {
      const { codes } = parseCodeList(input.newCodes);
      const codeGift = isCodeGift(input);
      const [g] = await tx
        .insert(gifts)
        .values({
          type: input.type,
          title: input.title,
          content: input.content,
          solution: input.type === "riddle" ? input.solution.trim() || null : null,
          url: input.url || null,
          imagePath: input.imagePath || null,
          delivery: GIFT_TYPE_META[input.type].hasDelivery ? input.delivery : null,
          quantityLimit: codeGift ? codes.length : input.quantityMode === "limited" ? input.quantityLimit : null,
          weight: input.weight,
          status: input.status,
          createdBy: me.id,
        })
        .returning();
      if (codeGift && codes.length) {
        await tx.insert(giftCodes).values(codes.map((code) => ({ giftId: g.id, code })));
      }
      await audit(tx, me.id, "gift.create", { type: "gift", id: g.id }, { title: g.title, type: g.type, codes: codes.length });
      return g;
    });
    return { id: created.id };
  });

  // UC-005 Sửa quà
  app.put("/api/admin/gifts/:id", async (req) => {
    const me = requireAdmin(req);
    const { id } = z.object({ id: z.uuid() }).parse(req.params);
    const input = parseInput(req.body);
    await db.transaction(async (tx) => {
      const [g] = await tx.select().from(gifts).where(eq(gifts.id, id)).for("update");
      if (!g) throw notFound("Không tìm thấy quà.");
      // CHG-029: thẻ ước của thành viên – nội dung chỉ đọc (tên người tặng điền lúc hiển thị); chỉ chỉnh trọng số / số lượng / ẩn
      if (g.giverUserId && (input.type !== g.type || input.title.trim() !== g.title || input.content !== g.content)) {
        throw badRequest("Thẻ ước của thành viên chỉ chỉnh được trọng số, số lượng và hiện / ẩn.", undefined, "MEMBER_WISH_READONLY");
      }
      const issued = g.issuedCount;
      if (issued > 0 && input.type !== g.type) {
        throw badRequest("Quà đã có người trúng – không đổi được loại quà.", { type: "Không đổi được loại khi đã có người trúng." });
      }
      const delivery = GIFT_TYPE_META[input.type].hasDelivery ? input.delivery : null;
      if (issued > 0 && delivery !== g.delivery) {
        throw badRequest("Quà đã có người trúng – không đổi được cách trao.", { delivery: "Không đổi được cách trao khi đã có người trúng." });
      }
      const codeGift = isCodeGift({ type: input.type, delivery });
      let quantityLimit: number | null;
      let addedCodes = 0;
      if (codeGift) {
        // BR-026: số lượng = tổng số mã; chỉ thêm mã mới (bỏ mã đã có)
        const existing = await tx.select({ code: giftCodes.code }).from(giftCodes).where(eq(giftCodes.giftId, id));
        const have = new Set(existing.map((c) => c.code));
        const fresh = parseCodeList(input.newCodes).codes.filter((c) => !have.has(c));
        if (fresh.length) await tx.insert(giftCodes).values(fresh.map((code) => ({ giftId: id, code })));
        addedCodes = fresh.length;
        quantityLimit = existing.length + fresh.length;
      } else {
        // Đổi từ "hiện mã" sang cách khác khi chưa ai trúng → xóa mã cũ
        if (isCodeGift(g)) await tx.delete(giftCodes).where(eq(giftCodes.giftId, id));
        quantityLimit = input.quantityMode === "limited" ? input.quantityLimit : null;
        if (quantityLimit != null && quantityLimit < issued) {
          // E2
          throw badRequest(`Đã phát ${issued} – số lượng không được nhỏ hơn ${issued}.`, {
            quantityLimit: `Đã phát ${issued} – số lượng không được nhỏ hơn ${issued}.`,
          });
        }
      }
      await tx
        .update(gifts)
        .set({
          type: input.type,
          title: input.title,
          content: input.content,
          solution: input.type === "riddle" ? input.solution.trim() || null : null,
          url: input.url || null,
          imagePath: input.imagePath || null,
          delivery,
          quantityLimit,
          weight: input.weight,
          status: input.status,
          updatedAt: new Date(),
        })
        .where(eq(gifts.id, id));
      await audit(tx, me.id, "gift.update", { type: "gift", id }, { title: input.title, addedCodes });
    });
    return { ok: true };
  });

  // FR-022 Ẩn / hiện
  app.post("/api/admin/gifts/:id/status", async (req) => {
    const me = requireAdmin(req);
    const { id } = z.object({ id: z.uuid() }).parse(req.params);
    const { status } = z.object({ status: z.enum(["visible", "hidden"]) }).parse(req.body ?? {});
    const [g] = await db.update(gifts).set({ status, updatedAt: new Date() }).where(eq(gifts.id, id)).returning();
    if (!g) throw notFound("Không tìm thấy quà.");
    await audit(db, me.id, status === "hidden" ? "gift.hide" : "gift.show", { type: "gift", id }, { title: g.title });
    return { ok: true };
  });

  // DQ-02 Xóa quà – chỉ khi chưa ai trúng
  app.delete("/api/admin/gifts/:id", async (req) => {
    const me = requireAdmin(req);
    const { id } = z.object({ id: z.uuid() }).parse(req.params);
    await db.transaction(async (tx) => {
      const [g] = await tx.select().from(gifts).where(eq(gifts.id, id)).for("update");
      if (!g) throw notFound("Không tìm thấy quà.");
      const [{ n }] = await tx.select({ n: count() }).from(dailyOpens).where(eq(dailyOpens.giftId, id));
      if (g.issuedCount > 0 || n > 0) throw badRequest("Đã có người trúng – chỉ ẩn được.", undefined, "HAS_WINNERS");
      await tx.delete(gifts).where(eq(gifts.id, id));
      await audit(tx, me.id, "gift.delete", { type: "gift", id }, { title: g.title, type: g.type });
    });
    return { ok: true };
  });
}

function parseInput(body: unknown): GiftInputParsed {
  const input = giftInputSchema.parse(body ?? {});
  const errors = validateByType(input);
  if (Object.keys(errors).length) throw badRequest("Thông tin quà chưa hợp lệ.", errors, "VALIDATION");
  return input;
}
