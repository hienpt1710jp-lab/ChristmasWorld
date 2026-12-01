import { auditLogs } from "../db/schema";
import type { DbOrTx } from "../db/client";

/** DATA-01: ghi lại thao tác quản trị (không có màn xem ở R1 – DQ-03) */
export async function audit(
  db: DbOrTx,
  actorId: string | null,
  action: string,
  target?: { type: string; id: string },
  detail?: Record<string, unknown>,
): Promise<void> {
  await db.insert(auditLogs).values({
    actorId,
    action,
    targetType: target?.type ?? null,
    targetId: target?.id ?? null,
    detail: detail ?? null,
  });
}
