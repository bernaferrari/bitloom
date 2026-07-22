
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("Arch + Layers + History stranger surfaces", () => {
  it("exposes workbench, floors, and checkpoints with data hooks", () => {
    expect(app).toMatch(/data-arch-panel/);
    expect(app).toMatch(/data-arch-isa/);
    expect(app).toMatch(/data-arch-core-lab/);
    expect(app).toMatch(/data-arch-factory=/);
    expect(app).toMatch(/data-arch-fsm-traffic/);
    expect(app).toMatch(/data-layer-stack/);
    expect(app).toMatch(/data-layer-help/);
    expect(app).toMatch(/data-history-panel/);
    expect(app).toMatch(/data-history-help/);
    expect(app).toMatch(/data-left-panel=/);
  });
});
