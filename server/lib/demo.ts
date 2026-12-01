// Dữ liệu demo cho dev / diễn tập: npm run seed-demo. KHÔNG dùng cho dữ liệu thật.
import { eq } from "drizzle-orm";
import sharp from "sharp";
import { decemberKey, vnDateKey } from "../../shared/calendar";
import type { GiftType } from "../../shared/gift-types";
import type { DB } from "../db/client";
import { giftCodes, gifts, users } from "../db/schema";
import { openGift } from "../modules/gift-engine";
import { now } from "./clock";
import { hashPassword } from "./password";
import { getStartDay, setStartDay } from "./settings";

async function avatar(dataDir: string, color: string, text: string): Promise<string> {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><rect width="512" height="512" fill="${color}"/><text x="50%" y="58%" font-size="200" font-family="Arial" font-weight="bold" fill="#fff" text-anchor="middle">${text}</text></svg>`;
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  const { saveAvatar } = await import("./images");
  return saveAvatar(dataDir, { filename: "demo.png", mimetype: "image/png", buffer: buf });
}

const SAMPLE: { type: GiftType; title: string; content?: string; url?: string; delivery?: "code" | "hand"; weight?: number; limit?: number; codes?: string[] }[] = [
  { type: "joke", title: "Chuyện vui Giáng sinh", content: "Vì sao ông già Noel luôn vui vẻ?\nVì ông biết tất cả các bé ngoan ở đâu… và các bé hư cũng vậy!", weight: 3 },
  { type: "riddle", title: "Câu đố Giáng sinh", content: "Cái gì càng gói càng to, càng mở càng vui?", weight: 3 },
  { type: "challenge", title: "Thử thách hôm nay", content: "Khen thật lòng 3 đồng nghiệp trước 17:00 hôm nay.", weight: 2 },
  { type: "truth", title: "Câu hỏi thật lòng", content: "Khoảnh khắc nào ở công ty năm 2026 khiến bạn tự hào nhất?", weight: 2 },
  { type: "song", title: "Bài hát tặng bạn", content: "Một bài hát Giáng sinh để bật khi làm việc.", url: "https://www.youtube.com/results?search_query=jingle+bell+rock", weight: 2 },
  { type: "link", title: "Một đường link thú vị", content: "Theo dõi ông già Noel bay khắp thế giới.", url: "https://www.noradsanta.org/", weight: 1 },
  { type: "voucher", title: "Voucher trà sữa 50.000đ", content: "Dùng được tại quán trà sữa gần công ty.", delivery: "code", codes: ["TRASUA-7F3K-29QX", "TRASUA-8M2P-41ZD", "TRASUA-5H9R-63LT"], weight: 1 },
  { type: "phone_card", title: "Thẻ điện thoại 50.000đ", content: "Giải được trao tận tay.", delivery: "hand", limit: 2, weight: 1 },
  { type: "wish", title: "Thẻ \"Làm theo ý mình\"", weight: 1, limit: 3 },
  { type: "luck", title: "Chúc may mắn lần sau!", weight: 1 },
];

export async function seedDemo(db: DB, dataDir: string, demoPassword: string): Promise<string[]> {
  const log: string[] = [];
  if ((await getStartDay(db)) == null) {
    await setStartDay(db, 3, null);
    log.push("Đặt ngày bắt đầu lịch: 03/12");
  }

  const [sa] = await db.select().from(users).where(eq(users.role, "super_admin")).limit(1);
  if (sa && !sa.avatarPath) {
    await db
      .update(users)
      .set({ displayName: "Quốc Bảo", avatarPath: await avatar(dataDir, "#1E4A8C", "QB"), interestTags: ["tech", "coffee_tea"] })
      .where(eq(users.id, sa.id));
    log.push("Hoàn thiện hồ sơ Super Admin (Quốc Bảo)");
  }

  const existing = await db.select({ id: gifts.id }).from(gifts).limit(1);
  if (!existing.length) {
    for (const s of SAMPLE) {
      const [g] = await db
        .insert(gifts)
        .values({
          type: s.type,
          title: s.title,
          content: s.content ?? "",
          url: s.url ?? null,
          delivery: s.delivery ?? null,
          quantityLimit: s.codes ? s.codes.length : s.limit ?? null,
          weight: s.weight ?? 1,
          createdBy: sa?.id ?? null,
        })
        .returning();
      if (s.codes) await db.insert(giftCodes).values(s.codes.map((code) => ({ giftId: g.id, code })));
    }
    log.push(`Tạo ${SAMPLE.length} quà mẫu`);
  }

  const people = [
    { username: "minhanh", name: "Minh Anh", color: "#D7353B", tags: ["snacks", "books", "cute"] },
    { username: "thuha", name: "Thu Hà", color: "#4C9A6A", tags: ["plants", "candles"] },
  ];
  const year = Number(vnDateKey(now()).slice(0, 4));
  for (const p of people) {
    const [found] = await db.select().from(users).where(eq(users.usernameLower, p.username)).limit(1);
    if (found) continue;
    const [u] = await db
      .insert(users)
      .values({
        username: p.username,
        usernameLower: p.username,
        passwordHash: await hashPassword(demoPassword),
        displayName: p.name,
        avatarPath: await avatar(dataDir, p.color, p.name.split(" ").map((x) => x[0]).join("")),
        interestTags: p.tags,
        noticeSeenVersion: 0,
      })
      .returning();
    // Mở sẵn vài ngày trước hôm nay để có ô "đã mở" / "đã lỡ"
    const today = vnDateKey(now());
    for (const d of [3, 4, 6, 7]) {
      const key = decemberKey(year, d);
      if (key < today) await openGift(db, u.id, key, new Date(Date.parse(`${key}T09:30:00+07:00`)));
    }
    log.push(`Tạo người tham gia demo @${p.username}`);
  }
  return log;
}
