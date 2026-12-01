import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { badRequest } from "./http";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const AVATAR_ERROR = "Ảnh phải là JPG hoặc PNG và nhỏ hơn 5 MB.";

export interface UploadedFile {
  filename: string;
  mimetype: string;
  buffer: Buffer;
}

/** BR-006: JPG/PNG ≤ 5 MB → xoay theo EXIF, cắt vuông giữa, 512×512 WebP, bỏ metadata */
export async function saveAvatar(dataDir: string, file: UploadedFile, field = "avatar"): Promise<string> {
  if (file.buffer.length > MAX_IMAGE_BYTES) throw badRequest(AVATAR_ERROR, { [field]: AVATAR_ERROR });
  let format: string | undefined;
  try {
    format = (await sharp(file.buffer).metadata()).format;
  } catch {
    format = undefined;
  }
  if (format !== "jpeg" && format !== "png") throw badRequest(AVATAR_ERROR, { [field]: AVATAR_ERROR });
  const out = await sharp(file.buffer).rotate().resize(512, 512, { fit: "cover", position: "centre" }).webp({ quality: 85 }).toBuffer();
  return writeUpload(dataDir, "avatars", out);
}

/** Ảnh quà (meme): JPG/PNG/WebP/GIF ≤ 5 MB, cạnh dài ≤ 1600, giữ ảnh động */
export async function saveGiftImage(dataDir: string, file: UploadedFile): Promise<string> {
  const msg = "Ảnh phải là JPG, PNG, WebP hoặc GIF và nhỏ hơn 5 MB.";
  if (file.buffer.length > MAX_IMAGE_BYTES) throw badRequest(msg, { image: msg });
  let meta: Awaited<ReturnType<ReturnType<typeof sharp>["metadata"]>>;
  try {
    meta = await sharp(file.buffer, { animated: true }).metadata();
  } catch {
    throw badRequest(msg, { image: msg });
  }
  if (!meta.format || !["jpeg", "png", "webp", "gif"].includes(meta.format)) throw badRequest(msg, { image: msg });
  const out = await sharp(file.buffer, { animated: true })
    .rotate()
    .resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 85 })
    .toBuffer();
  return writeUpload(dataDir, "gifts", out);
}

async function writeUpload(dataDir: string, folder: string, data: Buffer): Promise<string> {
  const dir = path.join(dataDir, "uploads", folder);
  await fs.mkdir(dir, { recursive: true });
  const name = `${randomUUID()}.webp`;
  await fs.writeFile(path.join(dir, name), data);
  return `${folder}/${name}`;
}

export function uploadUrl(p: string | null | undefined): string | null {
  return p ? `/uploads/${p}` : null;
}
