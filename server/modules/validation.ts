import { z } from "zod";
import { TAG_CODES, TAG_MAX } from "../../shared/tags";
import { PASSWORD_MAX, PASSWORD_MIN } from "../lib/password";

/** Tên đăng nhập cũng là tên hiển thị: 2–30 ký tự, cho phép chữ có dấu, số, khoảng trắng, . _ - */
export const USERNAME_RE = /^[\p{L}\p{N}][\p{L}\p{N} ._-]{1,29}$/u;

export function normalizeUsername(raw: string): string {
  return raw.normalize("NFC").replace(/\s+/g, " ").trim();
}

export const usernameSchema = z
  .string({ error: "Hãy nhập tên đăng nhập." })
  .transform(normalizeUsername)
  .pipe(z.string().min(1, "Hãy nhập tên đăng nhập.").regex(USERNAME_RE, "Tên 2–30 ký tự: chữ, số, khoảng trắng, dấu . _ -"));

export const passwordSchema = z
  .string({ error: "Hãy nhập mật khẩu." })
  .min(PASSWORD_MIN, "Mật khẩu cần tối thiểu 6 ký tự.")
  .max(PASSWORD_MAX, "Mật khẩu tối đa 128 ký tự.");

export const tagsSchema = z
  .array(z.string())
  .transform((arr) => [...new Set(arr)])
  .refine((arr) => arr.every((c) => TAG_CODES.has(c)), "Sở thích không hợp lệ.")
  .refine((arr) => arr.length <= TAG_MAX, "Chỉ chọn tối đa 5 sở thích.");

export const interestNoteSchema = z.string().trim().max(200, "Mô tả tối đa 200 ký tự.").default("");

export const profileSchema = z.object({
  interestTags: tagsSchema,
  interestNote: interestNoteSchema,
});

export const PASSWORD_MISMATCH = "Mật khẩu nhập lại không khớp.";
export const USERNAME_TAKEN = "Tên đăng nhập đã có người dùng. Hãy chọn tên khác.";
