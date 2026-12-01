import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { openDatabase } from "../server/db/client";
import { settings } from "../server/db/schema";

/** Xóa mọi thư mục rỗng (giống kết quả `git clone` – git không lưu thư mục rỗng) */
function removeEmptyDirs(dir: string): number {
  let removed = 0;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    const p = path.join(dir, e.name);
    removed += removeEmptyDirs(p);
    if (fs.readdirSync(p).length === 0) {
      fs.rmdirSync(p);
      removed++;
    }
  }
  return removed;
}

describe("PGlite trên đĩa", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cw-db-"));
  afterAll(() => fs.rmSync(tmp, { recursive: true, force: true }));

  it("mở lại được thư mục dữ liệu lấy từ git (thiếu thư mục rỗng)", async () => {
    const first = await openDatabase({ databaseUrl: null, dataDir: tmp });
    await first.migrate();
    await first.db.insert(settings).values({ key: "calendar_start_day", value: 5 });
    await first.close();

    expect(removeEmptyDirs(path.join(tmp, "pglite"))).toBeGreaterThan(0);

    const second = await openDatabase({ databaseUrl: null, dataDir: tmp });
    const rows = await second.db.select().from(settings);
    expect(rows).toEqual([expect.objectContaining({ key: "calendar_start_day", value: 5 })]);
    await second.close();
  });
});
