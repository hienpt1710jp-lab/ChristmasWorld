// CHG-034: tính năng ẩn "Kiếm băng trong đá" – phần kiểm được không cần DOM
// (cảnh, khoảng cách, điều kiện phím, chữ). Bấm / popup / hoạt hoạ duyệt tay trên trình duyệt.
import { describe, expect, it } from "vitest";
import { walkable } from "../web/src/plaza/engine";
import { P, sceneData, sceneMarkup } from "../web/src/plaza/scene";
import { SWORD_AT, SWORD_LINK_URL, SWORD_SPOT, nearSword, opensSwordByKey, swordCta, swordStone, swordTileSvg } from "../web/src/plaza/swordSecret";

const world = sceneMarkup().world;
const count = (needle: string) => world.split(needle).length - 1;

describe("Kiếm băng trong đá – cảnh", () => {
  it("có đúng một tảng đá, không data-loc (không nhãn, không prompt)", () => {
    expect(count('id="swordG"')).toBe(1);
    expect(world).toMatch(/<g id="swordG"><g transform="translate\(/);
    expect(Object.keys(sceneData().LOCS)).not.toContain("sword");
  });

  it("bỏ nhà xanh lá ở dãy sau bên phải, giữ nhà cùng màu ở dãy bên kia", () => {
    expect(count('fill="#3F6A5A"')).toBe(1);
  });

  it("bỏ vũng sáng cửa sổ trước nhà đã bỏ, giữ vũng đối xứng bên kia", () => {
    const pool = (x: number, y: number) => {
      const [a, b] = P(x, y);
      return `cx="${Math.round(a * 10) / 10}" cy="${Math.round(b * 10) / 10}" rx="90" ry="30"`;
    };
    expect(world).not.toContain(pool(17.5, 2.4));
    expect(world).toContain(pool(2.4, 17.5));
    expect(world).toContain(pool(14.7, 2.4));
  });

  it("mọi gradient của tảng đá và ô hoạt hoạ đều được khai báo, hai bản không trùng id", () => {
    for (const svg of [swordStone(), swordTileSvg()]) {
      for (const m of svg.matchAll(/url\(#([A-Za-z0-9]+)\)/g)) expect(svg).toContain(`id="${m[1]}"`);
    }
    const ids = (s: string) => [...s.matchAll(/id="([A-Za-z0-9]+)"/g)].map((m) => m[1]);
    const tile = new Set(ids(swordTileSvg()));
    expect(ids(swordStone()).filter((i) => tile.has(i))).toEqual([]);
  });
});

describe("Kiếm băng trong đá – tương tác", () => {
  it("điểm đứng cạnh đá đi tới được và đủ gần để mở; tảng đá nằm ngoài vùng đi lại", () => {
    expect(walkable(...SWORD_SPOT)).toBe(true);
    expect(nearSword(...SWORD_SPOT)).toBe(true);
    expect(walkable(...SWORD_AT)).toBe(false);
  });

  it("chỉ mở ngay khi đứng trong 1,6 ô", () => {
    expect(nearSword(SWORD_AT[0], SWORD_AT[1] + 1.6)).toBe(true);
    expect(nearSword(SWORD_AT[0] - 1.7, SWORD_AT[1])).toBe(false);
    expect(nearSword(14.6, 14.6)).toBe(false); // chỗ đứng khi vào Quảng trường
  });

  it("E / Enter chỉ mở khi đứng cạnh đá, không có prompt, focus ở trang, không phải phím lặp", () => {
    const e = { code: "KeyE", key: "e", repeat: false, onBody: true };
    const enter = { code: "Enter", key: "Enter", repeat: false, onBody: true };
    const s = { near: true, prompt: false };
    expect(opensSwordByKey(e, s)).toBe(true);
    expect(opensSwordByKey(enter, s)).toBe(true);
    expect(opensSwordByKey({ ...enter, code: "NumpadEnter" }, s)).toBe(true);
    expect(opensSwordByKey(e, { ...s, near: false })).toBe(false);
    expect(opensSwordByKey(e, { ...s, prompt: true })).toBe(false);
    expect(opensSwordByKey({ ...enter, onBody: false }, s)).toBe(false);
    expect(opensSwordByKey({ ...e, repeat: true }, s)).toBe(false);
    expect(opensSwordByKey({ ...e, code: "KeyQ", key: "q" }, s)).toBe(false);
  });

  it("chữ theo thiết bị và link https", () => {
    expect(swordCta(false)).toBe("Click để rút kiếm.");
    expect(swordCta(true)).toBe("Chạm để rút kiếm.");
    expect(SWORD_LINK_URL).toMatch(/^https:\/\//);
  });
});
