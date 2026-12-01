// Bundle server TypeScript → dist/server/index.js (+ cli.js). Thư viện trong node_modules giữ nguyên (external).
import { build } from "esbuild";

const common = {
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node24",
  packages: "external",
  sourcemap: true,
  logLevel: "info",
};

await build({ ...common, entryPoints: ["server/index.ts"], outfile: "dist/server/index.js" });
await build({ ...common, entryPoints: ["server/cli.ts"], outfile: "dist/server/cli.js" });
