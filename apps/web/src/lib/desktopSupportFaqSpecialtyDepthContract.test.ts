import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

describe("desktop Steam Support FAQ specialty MIT depth", () => {
  it("EN+pt-BR ship specialty elective answers with Living Device honesty", () => {
    const root = join(__dirname, "../../../..");
    const en = readFileSync(join(root, "apps/desktop/steam/SUPPORT_FAQ.md"), "utf8");
    const pt = readFileSync(join(root, "apps/desktop/steam/SUPPORT_FAQ.pt-BR.md"), "utf8");
    expect(en).toMatch(/MIT specialty depth|static-1|hazard/i);
    expect(en).toMatch(/tri-state|open-drain|Mealy|branch-predict|Living Device/i);
    expect(en).toMatch(/Law:/);
    expect(pt).toMatch(/especialidade|hazard|tri-state|Mealy|Dispositivo Vivo/i);
    expect(pt).toMatch(/Lei:/);
    // keep local-first steam ops
    expect(en).toMatch(/local-first|backup/i);
  });
});
