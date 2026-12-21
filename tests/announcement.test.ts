// CHG-028 – POP-002 Popup thông báo (FR-043, BR-051 → BR-053, AC-042 → AC-045)
import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { MeResponse } from "../shared/api-types";
import { defineAnnouncement, type Announcement } from "../web/src/announcements/define";
import { ANNOUNCEMENTS } from "../web/src/announcements";
import { activeAnnouncements, canShowAnnouncement, markSeen, pickAnnouncement, readSeen, SEEN_MAX, type PopupContext, type SeenStore } from "../web/src/announcements/select";
import { createTestApp } from "./helpers";

const page = { hero: "basket" as const, kicker: "Mới", title: "Tiêu đề", body: "Nội dung", primary: { label: "Tiếp" } };
const make = (id: string, from: string, to: string): Announcement =>
  defineAnnouncement({ id, from, to, theme: "night", badge: "Mới", pages: [page] });

function memoryStore(): SeenStore & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
}

describe("AC-042 chọn thông báo theo ngày + ghi 'đã xem'", () => {
  const gioQua = make("a-gio-qua", "2026-12-10", "2026-12-13");
  it("hiện trong from → to (gồm hai đầu), ngoài khoảng thì không", () => {
    expect(pickAnnouncement([gioQua], "2026-12-09", [])).toBeNull();
    expect(pickAnnouncement([gioQua], "2026-12-10", [])?.id).toBe("a-gio-qua");
    expect(pickAnnouncement([gioQua], "2026-12-13", [])?.id).toBe("a-gio-qua");
    expect(pickAnnouncement([gioQua], "2026-12-14", [])).toBeNull();
  });
  it("đóng → ghi đã xem → không hiện lại (kể cả sau khi tải lại)", () => {
    const store = memoryStore();
    expect(pickAnnouncement([gioQua], "2026-12-11", readSeen("u1", store))?.id).toBe("a-gio-qua");
    markSeen("u1", "a-gio-qua", store);
    expect(pickAnnouncement([gioQua], "2026-12-11", readSeen("u1", store))).toBeNull();
    expect(pickAnnouncement([gioQua], "2026-12-11", readSeen("u2", store))?.id).toBe("a-gio-qua"); // theo tài khoản
  });
  it("khóa lưu là cw-announce-seen:<userId>, giữ tối đa 50 id mới nhất, dữ liệu hỏng coi như chưa xem", () => {
    const store = memoryStore();
    for (let i = 0; i < SEEN_MAX + 5; i++) markSeen("u1", `id-${i}`, store);
    const saved = JSON.parse(store.data.get("cw-announce-seen:u1")!) as string[];
    expect(saved).toHaveLength(SEEN_MAX);
    expect(saved.at(-1)).toBe(`id-${SEEN_MAX + 4}`);
    store.data.set("cw-announce-seen:u1", "{hỏng");
    expect(readSeen("u1", store)).toEqual([]);
    expect(readSeen("u1", null)).toEqual([]);
  });
  it("phát hành 2026-12-10-gio-qua (2 trang, không gạch đầu dòng, hết hạn 11/12 – CHG-029), 2026-12-12-loi-chuc-doi-ten và 2026-12-20-nhac-doi-qua-25-12 (CHG-036)", () => {
    expect(ANNOUNCEMENTS.map((a) => a.id)).toEqual(["2026-12-10-gio-qua", "2026-12-12-loi-chuc-doi-ten", "2026-12-20-nhac-doi-qua-25-12"]);
    const [a, b] = ANNOUNCEMENTS;
    expect(a.pages).toHaveLength(2);
    expect(a.to).toBe("2026-12-11");
    expect(a.pages.every((p) => !p.bullets?.length)).toBe(true);
    expect(a.pages[1].primary).toEqual({ label: "Mở Giỏ quà", to: "/gifts" });
    // POP-003 (CHG-029): 12 → 24/12, trang 2 có lời mời Premium, nút "Đổi tên ngay"
    expect(b).toMatchObject({ from: "2026-12-12", to: "2026-12-24" });
    expect(b.pages).toHaveLength(2);
    expect(b.pages[1]).toMatchObject({ offer: "premium", primary: { label: "Đổi tên ngay", to: "/profile#ten-hien-thi" } });
    // Từ 12/12 không ai thấy lại popup 10/12
    expect(pickAnnouncement(ANNOUNCEMENTS, "2026-12-12", [])?.id).toBe("2026-12-12-loi-chuc-doi-ten");
  });
});

describe("CHG-036 popup nhắc sự kiện đổi quà 25/12", () => {
  const reminder = ANNOUNCEMENTS.find((a) => a.id === "2026-12-20-nhac-doi-qua-25-12")!;
  const text = (page: number, today: string) => {
    const body = reminder.pages[page].body;
    const node = typeof body === "function" ? body({ today, bonusAmount: 1 }) : body;
    return renderToStaticMarkup(createElement(Fragment, null, node)).replace(/<[^>]+>/g, "");
  };
  it("hiện từ 20/12 đến hết 24/12, trước và sau đó không hiện", () => {
    expect(reminder).toMatchObject({ from: "2026-12-20", to: "2026-12-24", theme: "festive", badge: "Nhắc nhẹ" });
    expect(pickAnnouncement(ANNOUNCEMENTS, "2026-12-19", ["2026-12-12-loi-chuc-doi-ten"])?.id).toBeUndefined();
    for (const d of ["2026-12-20", "2026-12-22", "2026-12-24"]) expect(activeAnnouncements(ANNOUNCEMENTS, d).map((a) => a.id)).toContain(reminder.id);
    expect(activeAnnouncements(ANNOUNCEMENTS, "2026-12-25").map((a) => a.id)).not.toContain(reminder.id);
  });
  it("1 trang, không hiện ngày phát hành, nút chính chỉ đóng popup", () => {
    expect(reminder.pages).toHaveLength(1);
    expect(reminder.hideDate).toBe(true);
    expect(reminder.pages[0].title).toBe("Sự kiện đổi quà – 25/12");
    expect(reminder.pages[0].primary.to).toBeUndefined();
  });
  it("4 gạch đầu dòng đúng thứ tự PO giao", () => {
    expect(reminder.pages[0].bullets?.map(([, s]) => s)).toEqual([
      "Ngân sách tối đa 100.000 VNĐ / món quà",
      "24/12 – mang quà đến công ty, đặt dưới gốc cây thông Noel",
      "25/12 – chính thức: bốc thăm, đổi quà",
      "Xem lại thể lệ bất cứ lúc nào: menu tài khoản → Thể lệ đổi quà",
    ]);
  });
  it("câu mở đầu đếm ngược theo ngày máy chủ", () => {
    expect(text(0, "2026-12-21")).toBe("Chỉ còn 4 ngày nữa là tới sự kiện đổi quà. Mọi người đã mua quà chưa nhỉ?");
    expect(text(0, "2026-12-23")).toContain("Chỉ còn 2 ngày nữa");
    expect(text(0, "2026-12-24")).toContain("Ngày mai là sự kiện đổi quà");
  });
  it("từ 20/12 hiện trước popup 12/12 chưa xem; xem xong mới tới popup 12/12; đã xem cả hai thì hết", () => {
    const seen: string[] = [];
    const first = pickAnnouncement(ANNOUNCEMENTS, "2026-12-20", seen)!;
    expect(first.id).toBe(reminder.id);
    seen.push(first.id);
    expect(pickAnnouncement(ANNOUNCEMENTS, "2026-12-20", seen)?.id).toBe("2026-12-12-loi-chuc-doi-ten");
    seen.push("2026-12-12-loi-chuc-doi-ten");
    expect(pickAnnouncement(ANNOUNCEMENTS, "2026-12-20", seen)).toBeNull();
  });
});

describe("AC-044 hai thông báo cùng còn hạn", () => {
  const cu = make("a-cu", "2026-12-10", "2026-12-20");
  const moi = make("a-moi", "2026-12-12", "2026-12-20");
  it("lần 1 hiện cái có from mới nhất, lần sau hiện cái còn lại", () => {
    const seen: string[] = [];
    const first = pickAnnouncement([cu, moi], "2026-12-13", seen)!;
    expect(first.id).toBe("a-moi");
    seen.push(first.id);
    expect(pickAnnouncement([cu, moi], "2026-12-13", seen)?.id).toBe("a-cu");
    seen.push("a-cu");
    expect(pickAnnouncement([cu, moi], "2026-12-13", seen)).toBeNull();
  });
});

describe("AC-043 / AC-045 điều kiện hiện (BR-051, BR-052)", () => {
  const ok: PopupContext = { enabled: true, signedIn: true, calendarLoaded: true, noticeShownThisVisit: false, giftOverlayOpen: false, christmasDialogOpen: false, deepLink: false, alreadyShownThisVisit: false };
  it("đủ điều kiện → hiện", () => expect(canShowAnnouncement(ok)).toBe(true));
  it.each([
    ["tắt bằng ANNOUNCEMENT_POPUP_ENABLED=false", { enabled: false }],
    ["chưa đăng nhập", { signedIn: false }],
    ["lịch chưa tải xong", { calendarLoaded: false }],
    ["lượt vào này đã hiện POP-001", { noticeShownThisVisit: true }],
    ["đang có thẻ quà / hiệu ứng mở quà", { giftOverlayOpen: true }],
    ["đang mở hộp thoại ngày 25/12", { christmasDialogOpen: true }],
    ["vào bằng deep link /?day=", { deepLink: true }],
    ["lượt vào này đã hiện một thông báo", { alreadyShownThisVisit: true }],
  ] as [string, Partial<PopupContext>][])("không hiện khi %s", (_n, patch) => expect(canShowAnnouncement({ ...ok, ...patch })).toBe(false));
});

describe("defineAnnouncement kiểm tra cấu hình", () => {
  const base: Announcement = { id: "x-1", from: "2026-12-10", to: "2026-12-11", theme: "night", badge: "Mới", pages: [page] };
  it("từ chối cấu hình sai", () => {
    expect(() => defineAnnouncement({ ...base, from: "2026-12-12" })).toThrow(/from/);
    expect(() => defineAnnouncement({ ...base, from: "10/12/2026" })).toThrow();
    expect(() => defineAnnouncement({ ...base, pages: [] })).toThrow(/trang/);
    expect(() => defineAnnouncement({ ...base, pages: [page, page, page, page] })).toThrow(/trang/);
    expect(() => defineAnnouncement({ ...base, pages: [{ ...page, primary: { label: "Đi", to: "https://x.vn" } }] })).toThrow(/nội bộ/);
    expect(() => defineAnnouncement({ ...base, pages: [{ ...page, hero: { image: "/a.webp", alt: " " } }] })).toThrow(/alt/);
    expect(() => defineAnnouncement({ ...base, pages: [{ ...page, bullets: Array(5).fill(["key", "x"]) }] })).toThrow(/gạch/);
  });
  it("nhận cấu hình đúng", () => expect(defineAnnouncement(base).id).toBe("x-1"));
});

describe("GET /api/auth/me trả announcementPopupEnabled", () => {
  it("mặc định true; ANNOUNCEMENT_POPUP_ENABLED=false → false (AC-043)", async () => {
    for (const [env, want] of [[{}, true], [{ ANNOUNCEMENT_POPUP_ENABLED: "false" }, false]] as [Record<string, string>, boolean][]) {
      const ctx = await createTestApp(env);
      try {
        const res = await ctx.app.inject({ method: "GET", url: "/api/auth/me" });
        expect((res.json() as MeResponse).announcementPopupEnabled).toBe(want);
      } finally {
        await ctx.close();
      }
    }
  });
});
