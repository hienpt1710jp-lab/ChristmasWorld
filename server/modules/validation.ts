import { z } from "zod";
import { TAG_CODES, TAG_MAX, TAG_MIN } from "../../shared/tags";
import { PASSWORD_MAX, PASSWORD_MIN } from "../lib/password";

export const USERNAME_RE = /^[a-zA-Z0-9._]{2,30}$/;

export const usernameSchema = z
  .string({ error: "Hãy nhập tên đăng nhập." })
  .trim()
  .min(1, "Hãy nhập tên đăng nhập.")
  .regex(USERNAME_RE, "Tên đăng nhập 2–30 ký tự: chữ không dấu, số, dấu . và _");

export const passwordSchema = z
  .string({ error: "Hãy nhập mật khẩu." })
  .min(PASSWORD_MIN, "Mật khẩu cần tối thiểu 6 ký tự.")
  .max(PASSWORD_MAX, "Mật khẩu tối đa 128 ký tự.");

export const displayNameSchema = z
  .string({ error: "Hãy nhập tên hiển thị." })
  .trim()
  .min(1, "Hãy nhập tên hiển thị.")
  .max(30, "Tên hiển thị tối đa 30 ký tự.");

export const tagsSchema = z
  .array(z.string())
  .transform((arr) => [...new Set(arr)])
  .refine((arr) => arr.every((c) => TAG_CODES.has(c)), "Sở thích không hợp lệ.")
  .refine((arr) => arr.length >= TAG_MIN, "Hãy chọn ít nhất 1 sở thích.")
  .refine((arr) => arr.length <= TAG_MAX, "Chỉ chọn tối đa 5 sở thích.");

export const interestNoteSchema = z.string().trim().max(200, "Mô tả tối đa 200 ký tự.").default("");

export const profileSchema = z.object({
  displayName: displayNameSchema,
  interestTags: tagsSchema,
  interestNote: interestNoteSchema,
});

export const AVATAR_REQUIRED = "Hãy chọn ảnh đại diện.";
export const PASSWORD_MISMATCH = "Mật khẩu nhập lại không khớp.";
export const USERNAME_TAKEN = "Tên đăng nhập đã có người dùng. Hãy chọn tên khác.";
