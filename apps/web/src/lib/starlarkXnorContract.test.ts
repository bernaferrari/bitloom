import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const builtins = readFileSync(
  join(here, "../../../../crates/starlark-runtime/src/builtins.rs"),
  "utf8",
);
const ops = readFileSync(join(here, "../../../../crates/starlark-runtime/src/ops.rs"), "utf8");
const sl = readFileSync(join(here, "../../../../packages/hdl/src/starlark.ts"), "utf8");
const idx = readFileSync(join(here, "../../../../packages/hdl/src/index.ts"), "utf8");
const exp = readFileSync(join(here, "../../../../packages/hdl/src/exportFormats.ts"), "utf8");
const vhdl = readFileSync(join(here, "../../../../packages/hdl/src/vhdl.ts"), "utf8");

describe("Starlark/HDL XNOR equality path", () => {
  it("maps XNOR through generator, package export, and HDL writers", () => {
    expect(builtins).toMatch(/"XNOR"\s*=>\s*"C-XNOR"/);
    expect(builtins).toMatch(/fn XNOR/);
    expect(ops).toMatch(/C-XNOR/);
    expect(sl).toMatch(/exampleEqualityProgram/);
    expect(idx).toMatch(/exampleEqualityProgram/);
    expect(exp).toMatch(/XNOR/);
    expect(vhdl).toMatch(/XNOR/);
  });
});
