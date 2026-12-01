import fs from "node:fs/promises";
import path from "node:path";
import type { FastifyInstance } from "fastify";
import type { MusicDto } from "../../shared/api-types";

const AUDIO_EXT = new Set([".mp3", ".ogg", ".m4a", ".wav"]);

/** GL-04: BTC thả file nhạc vào <DATA_DIR>/music – không cần build lại */
export async function musicRoutes(app: FastifyInstance) {
  const dir = path.join(app.config.dataDir, "music");
  app.get("/api/music", async (): Promise<MusicDto> => {
    let files: string[] = [];
    try {
      files = await fs.readdir(dir);
    } catch {
      files = [];
    }
    const tracks = files
      .filter((f) => AUDIO_EXT.has(path.extname(f).toLowerCase()))
      .sort((a, b) => a.localeCompare(b))
      .map((f) => ({ name: path.parse(f).name, url: `/music/${encodeURIComponent(f)}` }));
    return { tracks };
  });
}
