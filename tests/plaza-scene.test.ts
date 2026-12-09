// Cảnh Quảng trường (CHG-021): các bất biến mà giao diện dựa vào – số ô treo, thứ tự ô, vật trang trí.
// scene.ts chỉ sinh chuỗi SVG nên chạy được trong Node (không cần DOM).
import { describe, expect, it } from "vitest";
import { ORNAMENT_COLORS, ORNAMENT_SHAPES, TREE_CAPACITY, slotOfIndex } from "../shared/plaza";
import { ornSVG, sceneData, sceneMarkup } from "../web/src/plaza/scene";

describe("Quảng trường – cảnh isometric", () => {
  const { SLOTS } = sceneData();

  it("có đúng 154 ô treo (BR-038): 112 trên cây chính + 42 trên 6 cây thông nhỏ", () => {
    expect(SLOTS.length).toBe(TREE_CAPACITY);
    expect(SLOTS.filter((s: { h: unknown }) => s.h === "t")).toHaveLength(112);
    expect(SLOTS.filter((s: { h: unknown }) => s.h !== "t")).toHaveLength(42);
  });

  it("mọi ô có toạ độ hữu hạn và không có hai ô trùng chỗ", () => {
    const seen = new Set<string>();
    for (const s of SLOTS as { h: string | number; x: number; y: number }[]) {
      expect(Number.isFinite(s.x) && Number.isFinite(s.y)).toBe(true);
      const k = `${s.h}:${s.x}:${s.y}`;
      expect(seen.has(k)).toBe(false);
      seen.add(k);
    }
  });

  it("chỉ còn Cây thông chung và Hòm thư là điểm tương tác (ghế, góc quà chỉ để trang trí)", () => {
    expect(Object.keys(sceneData().LOCS).sort()).toEqual(["mail", "tree"]);
  });

  it("cảnh được dựng ổn định giữa các lần gọi (vị trí ô không nhảy khi tải lại)", () => {
    expect(sceneMarkup().world).toBe(sceneMarkup().world);
    expect(sceneData().SLOTS).toBe(SLOTS);
  });

  it("vẽ được mọi dạng × màu vật trang trí và tham chiếu gradient đã khai báo", () => {
    const defs = sceneMarkup().world;
    for (const shape of ORNAMENT_SHAPES) {
      for (let c = 0; c < ORNAMENT_COLORS; c++) {
        const svg = ornSVG(shape, c);
        expect(svg.length).toBeGreaterThan(20);
        for (const m of svg.matchAll(/url\(#([A-Za-z0-9]+)\)/g)) expect(defs).toContain(`id="${m[1]}"`);
      }
    }
  });
});

describe("slotOfIndex – vị trí vật trang trí ổn định khi có bài mới", () => {
  it("bài mới nhất luôn rơi vào ô (total-1) mod 154", () => {
    for (const total of [1, 2, 153, 154, 155, 308, 1000]) expect(slotOfIndex(0, total)).toBe((total - 1) % TREE_CAPACITY);
  });

  it("một bài giữ nguyên ô khi có thêm bài mới (chỉ số dịch 1, tổng tăng 1)", () => {
    for (const total of [5, 154, 200]) {
      for (let i = 0; i < Math.min(total, 10); i++) expect(slotOfIndex(i + 1, total + 1)).toBe(slotOfIndex(i, total));
    }
  });

  it("154 bài mới nhất phủ đủ 154 ô khác nhau, không đè lên nhau", () => {
    for (const total of [154, 171, 500]) {
      const slots = new Set(Array.from({ length: TREE_CAPACITY }, (_, i) => slotOfIndex(i, total)));
      expect(slots.size).toBe(TREE_CAPACITY);
    }
  });

  it("bài thứ 155 thay thế đúng bài cũ nhất đang hiển thị", () => {
    // 154 bài: bài cũ nhất (index 153) ở ô 0. Bài thứ 155 (mới nhất) cũng rơi vào ô 0.
    expect(slotOfIndex(153, 154)).toBe(0);
    expect(slotOfIndex(0, 155)).toBe(0);
  });
});
