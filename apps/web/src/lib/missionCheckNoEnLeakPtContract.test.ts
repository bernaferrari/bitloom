import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { missionCheckMessageCopy } from "./missionCheckCopy";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("missionCheck pt-BR no EN leak", () => {
  it("returns empty for unmapped EN and app avoids || result.message", () => {
    expect(missionCheckMessageCopy("Place AND from Gates (or NAND+NOT), wire A·B → Y pin-to-pin", "pt-BR")).toMatch(/AND|Portas|pino/i);
    expect(missionCheckMessageCopy("Totally unknown structure fail XYZ", "pt-BR")).toBe("");
    expect(missionCheckMessageCopy("Totally unknown structure fail XYZ", "en")).toBe(
      "Totally unknown structure fail XYZ",
    );
    expect(app).not.toMatch(/\|\|\s*result\.message/);
    expect(app).toMatch(/coach\.genericFail/);
  });
});
