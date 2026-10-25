import { build } from "esbuild";
import { existsSync } from "node:fs";
const options = { bundle: true, platform: "node", target: "node22", format: "esm", sourcemap: true };
await build({ ...options, entryPoints: ["src/main.ts"], outfile: "dist/forge-grade.mjs", define: { __FORGE_GRADER_BUNDLE__: "true" } });
if (existsSync("../forge/src/interop/logisim/import.ts")) await build({ ...options, entryPoints: ["../forge/src/interop/logisim/import.ts"], outfile: "dist/logisim-import.mjs" });
