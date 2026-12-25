import fs from "node:fs";
import path from "node:path";
import cookie from "@fastify/cookie";
import multipart from "@fastify/multipart";
import fastifyStatic from "@fastify/static";
import Fastify, { type FastifyInstance, type FastifyServerOptions } from "fastify";
import { vnDateKey } from "../shared/calendar";
import type { Config } from "./config";
import type { Database, DB } from "./db/client";
import type { UserRow } from "./db/schema";
import { loadSessionUser, SESSION_COOKIE } from "./lib/auth";
import { now } from "./lib/clock";
import { forbidden, registerErrorHandler } from "./lib/http";
import { WEB_DIST_DIR } from "./lib/paths";
import { adminExpenseRoutes } from "./modules/admin-expenses";
import { adminGiftRoutes } from "./modules/admin-gifts";
import { adminOtherRoutes } from "./modules/admin-other";
import { authRoutes } from "./modules/auth";
import { calendarRoutes } from "./modules/calendar";
import { exchangeRoutes } from "./modules/exchange";
import { heirRoutes } from "./modules/heir";
import { musicRoutes } from "./modules/music";
import { plazaRoutes } from "./modules/plaza";
import { myGiftRoutes } from "./modules/my-gifts";
import { profileRoutes } from "./modules/profile";
import { tickerRoutes } from "./modules/ticker";

declare module "fastify" {
  interface FastifyInstance {
    db: DB;
    config: Config;
  }
  interface FastifyRequest {
    user: UserRow | null;
    sessionId: string | null;
  }
}

export interface BuildAppOptions {
  database: Database;
  config: Config;
  logger?: FastifyServerOptions["logger"];
  /** Phục vụ giao diện đã build (dist/web). Mặc định: khi thư mục tồn tại */
  serveWeb?: boolean;
}

const MUTATING = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export async function buildApp(opts: BuildAppOptions): Promise<FastifyInstance> {
  const { database, config } = opts;
  const app = Fastify({
    logger: opts.logger ?? false,
    bodyLimit: 1024 * 1024,
    trustProxy: false,
  });

  app.decorate("db", database.db);
  app.decorate("config", config);
  app.decorateRequest("user", null);
  app.decorateRequest("sessionId", null);

  registerErrorHandler(app);
  await app.register(cookie);
  await app.register(multipart, { limits: { fileSize: 25 * 1024 * 1024, files: 1, fields: 30 } });

  // Ảnh đã tải lên (tên file ngẫu nhiên, không đổi nội dung → cache dài)
  const uploadsDir = path.join(config.dataDir, "uploads");
  const musicDir = path.join(config.dataDir, "music");
  fs.mkdirSync(uploadsDir, { recursive: true });
  fs.mkdirSync(musicDir, { recursive: true });

  const webDir = WEB_DIST_DIR;
  const serveWeb = opts.serveWeb ?? fs.existsSync(path.join(webDir, "index.html"));
  if (serveWeb) {
    await app.register(fastifyStatic, { root: webDir, prefix: "/", wildcard: false, index: false });
  }
  await app.register(fastifyStatic, {
    root: uploadsDir,
    prefix: "/uploads/",
    decorateReply: !serveWeb,
    maxAge: "30d",
    immutable: true,
  });
  await app.register(fastifyStatic, { root: musicDir, prefix: "/music/", decorateReply: false, maxAge: "1d" });

  // Chống CSRF: request thay đổi dữ liệu phải đến từ cùng origin
  app.addHook("onRequest", async (req) => {
    if (!MUTATING.has(req.method) || !req.url.startsWith("/api/")) return;
    const origin = req.headers.origin;
    if (origin) {
      let host: string;
      try {
        host = new URL(origin).host;
      } catch {
        throw forbidden("Yêu cầu không hợp lệ.");
      }
      const reqHost = req.headers["x-forwarded-host"] ?? req.headers.host;
      if (host !== reqHost) throw forbidden("Yêu cầu không hợp lệ.");
    }
  });

  // Nạp người dùng từ cookie phiên
  app.addHook("preHandler", async (req) => {
    if (!req.url.startsWith("/api/")) return;
    const found = await loadSessionUser(database.db, req.cookies[SESSION_COOKIE]);
    req.user = found?.user ?? null;
    req.sessionId = found?.sessionId ?? null;
  });

  app.get("/api/health", async () => ({
    ok: true,
    time: now().toISOString(),
    today: vnDateKey(now()),
    db: database.driver,
  }));

  await app.register(authRoutes);
  await app.register(profileRoutes);
  await app.register(calendarRoutes);
  await app.register(tickerRoutes);
  await app.register(myGiftRoutes);
  await app.register(adminGiftRoutes);
  await app.register(adminOtherRoutes);
  await app.register(adminExpenseRoutes);
  await app.register(musicRoutes);
  await app.register(plazaRoutes);
  await app.register(exchangeRoutes);
  await app.register(heirRoutes);

  app.setNotFoundHandler((req, reply) => {
    if (req.url.startsWith("/api/") || req.url.startsWith("/uploads/") || req.url.startsWith("/music/") || req.method !== "GET") {
      return reply.status(404).send({ error: { code: "NOT_FOUND", message: "Không tìm thấy." } });
    }
    if (serveWeb) {
      // SPA: mọi route giao diện trả index.html
      return reply.header("cache-control", "no-cache").sendFile("index.html", webDir);
    }
    return reply.status(404).send({ error: { code: "NOT_FOUND", message: "Không tìm thấy." } });
  });

  return app;
}
