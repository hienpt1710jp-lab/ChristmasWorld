// 17 tag cố định (R1_REQUIREMENTS Phụ lục A – D-055). Dùng chung cho sở thích (R1), điều ước, mô tả quà (R2).

export interface Tag {
  code: string;
  label: string;
  example: string;
}

export const TAGS: readonly Tag[] = [
  { code: "snacks", label: "Đồ ăn vặt", example: "Bánh kẹo, hạt dinh dưỡng, snack" },
  { code: "coffee_tea", label: "Cà phê – trà", example: "Cà phê gói / phin, trà túi lọc, ca cao" },
  { code: "books", label: "Sách – truyện", example: "Sách, truyện tranh, sách tô màu" },
  { code: "stationery", label: "Văn phòng phẩm", example: "Sổ tay, bút đẹp, sticker, giấy note" },
  { code: "desk", label: "Đồ dùng bàn làm việc", example: "Cốc, bình giữ nhiệt nhỏ, giá đỡ điện thoại, đèn mini" },
  { code: "plants", label: "Cây cảnh", example: "Sen đá, cây mini để bàn, terrarium" },
  { code: "decor", label: "Trang trí – decor", example: "Đèn led, khung ảnh, đồ trang trí Noel" },
  { code: "candles", label: "Nến thơm – tinh dầu", example: "Nến thơm, sáp thơm, tinh dầu" },
  { code: "beauty", label: "Làm đẹp – chăm sóc cá nhân", example: "Son dưỡng, mặt nạ, kem tay" },
  { code: "fashion", label: "Phụ kiện thời trang", example: "Tất, khăn, kẹp tóc, móc khóa" },
  { code: "tech", label: "Phụ kiện công nghệ", example: "Cáp sạc, đế sạc, lót chuột, ốp điện thoại" },
  { code: "sports", label: "Thể thao – sức khỏe", example: "Dây nhảy, bóng bóp tay, khăn thể thao" },
  { code: "toys", label: "Đồ chơi – giải trí", example: "Rubik, puzzle, board game mini, đồ chơi xả stress" },
  { code: "cute", label: "Gấu bông – đồ cute", example: "Gấu bông nhỏ, gối ôm mini, đồ cute" },
  { code: "diy", label: "Handmade – DIY", example: "Bộ tự làm, len, tô tượng, tranh tô số" },
  { code: "funny", label: "Vui nhộn – troll", example: "Quà hài hước, đồ \"troll\" vui vẻ" },
  { code: "other", label: "Khác", example: "Dùng khi không có tag phù hợp (kèm mô tả thêm)" },
];

export const TAG_CODES = new Set(TAGS.map((t) => t.code));
export const TAG_MIN = 1;
export const TAG_MAX = 5;

export function tagLabel(code: string): string {
  return TAGS.find((t) => t.code === code)?.label ?? code;
}
