import type { FastifyRequest } from "fastify";
import { badRequest } from "./http";
import { MAX_IMAGE_BYTES, type UploadedFile } from "./images";

/** Đọc toàn bộ form multipart: trường chữ + tối đa 1 file (giữ trong bộ nhớ, ≤ 5 MB) */
export async function readMultipart(req: FastifyRequest): Promise<{ fields: Record<string, string>; file: UploadedFile | null }> {
  if (!req.isMultipart()) throw badRequest("Yêu cầu phải là multipart/form-data.");
  const fields: Record<string, string> = {};
  let file: UploadedFile | null = null;
  for await (const part of req.parts({ limits: { fileSize: MAX_IMAGE_BYTES, files: 1 } })) {
    if (part.type === "file") {
      const buffer = await part.toBuffer();
      if (part.file.truncated) {
        throw badRequest("Ảnh phải là JPG hoặc PNG và nhỏ hơn 5 MB.", { [part.fieldname]: "Ảnh phải là JPG hoặc PNG và nhỏ hơn 5 MB." }, "FILE_TOO_LARGE");
      }
      if (buffer.length > 0) file = { filename: part.filename, mimetype: part.mimetype, buffer };
    } else {
      fields[part.fieldname] = String(part.value ?? "");
    }
  }
  return { fields, file };
}

/** Trường danh sách gửi dạng JSON ("[\"a\",\"b\"]") hoặc "a,b" */
export function parseList(v: string | undefined): string[] {
  if (!v) return [];
  const s = v.trim();
  if (s.startsWith("[")) {
    try {
      const arr = JSON.parse(s);
      return Array.isArray(arr) ? arr.map(String) : [];
    } catch {
      return [];
    }
  }
  return s
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
}
