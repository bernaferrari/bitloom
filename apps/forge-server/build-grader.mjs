import { build } from "esbuild";
await build({ entryPoints: ["../forge/src/classroom/gradeCore.ts"], outfile: "dist/classroom-grade.mjs", bundle: true, platform: "node", target: "node22", format: "esm" });
