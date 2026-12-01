import fs from "node:fs";
import dotenv from "dotenv";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(() => {
  // PORT của API lấy từ .env ở thư mục gốc (giống server/config.ts – .env được ưu tiên)
  const envFile = new URL("./.env", import.meta.url);
  const fileEnv = fs.existsSync(envFile) ? dotenv.parse(fs.readFileSync(envFile)) : {};
  const api = `http://127.0.0.1:${fileEnv.PORT || 3000}`;
  return {
  root: "web",
  plugins: [react(), tailwindcss()],
  build: {
    outDir: "../dist/web",
    emptyOutDir: true,
    chunkSizeWarningLimit: 900,
  },
  server: {
    host: true,
    port: 5173,
    strictPort: true,
    // Giữ nguyên Host để API kiểm tra Origin (chống CSRF) đúng như khi chạy production
    proxy: {
      "/api": { target: api, changeOrigin: false },
      "/uploads": { target: api, changeOrigin: false },
      "/music": { target: api, changeOrigin: false },
    },
  },
  };
});
