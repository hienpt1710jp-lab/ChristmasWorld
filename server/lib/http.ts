import type { FastifyError, FastifyInstance } from "fastify";
import { ZodError } from "zod";

export class HttpError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public fields?: Record<string, string>,
  ) {
    super(message);
  }
}

export const badRequest = (message: string, fields?: Record<string, string>, code = "BAD_REQUEST") =>
  new HttpError(400, code, message, fields);
export const unauthorized = (message = "Bạn cần đăng nhập.") => new HttpError(401, "UNAUTHORIZED", message);
export const forbidden = (message = "Bạn không có quyền thực hiện thao tác này.") => new HttpError(403, "FORBIDDEN", message);
export const notFound = (message = "Không tìm thấy.") => new HttpError(404, "NOT_FOUND", message);
export const conflict = (message: string, fields?: Record<string, string>, code = "CONFLICT") =>
  new HttpError(409, code, message, fields);

/** Lỗi Zod → { field: message } (lấy lỗi đầu tiên của mỗi trường) */
export function zodFields(err: ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of err.issues) {
    const key = issue.path.join(".") || "_";
    if (!fields[key]) fields[key] = issue.message;
  }
  return fields;
}

export function registerErrorHandler(app: FastifyInstance) {
  app.setErrorHandler((err: FastifyError | HttpError | ZodError, req, reply) => {
    if (err instanceof HttpError) {
      return reply.status(err.status).send({ error: { code: err.code, message: err.message, fields: err.fields } });
    }
    if (err instanceof ZodError) {
      return reply
        .status(400)
        .send({ error: { code: "VALIDATION", message: "Thông tin chưa hợp lệ.", fields: zodFields(err) } });
    }
    const fe = err as FastifyError;
    if (fe.code === "FST_REQ_FILE_TOO_LARGE" || fe.code === "FST_PARTS_LIMIT" || fe.code === "FST_FILES_LIMIT") {
      return reply.status(400).send({
        error: { code: "FILE_TOO_LARGE", message: "Ảnh phải là JPG hoặc PNG và nhỏ hơn 5 MB.", fields: { avatar: "Ảnh phải là JPG hoặc PNG và nhỏ hơn 5 MB." } },
      });
    }
    if (fe.statusCode && fe.statusCode < 500) {
      return reply.status(fe.statusCode).send({ error: { code: fe.code ?? "BAD_REQUEST", message: fe.message } });
    }
    req.log.error(err);
    return reply.status(500).send({ error: { code: "INTERNAL", message: "Máy chủ gặp lỗi. Vui lòng thử lại." } });
  });
}
