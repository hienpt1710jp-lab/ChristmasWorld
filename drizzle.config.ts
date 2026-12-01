import { defineConfig } from "drizzle-kit";

// Chỉ dùng để sinh file migration SQL (npm run db:generate) – không cần kết nối DB.
export default defineConfig({
  dialect: "postgresql",
  schema: "./server/db/schema.ts",
  out: "./drizzle",
});
