
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const mp = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");

describe("prediction stimulus hint i18n", () => {
  it("predict coach buttons use t(pred.*)", () => {
    expect(mp).toMatch(/t\("pred\./);
    expect(mp).not.toMatch(/^\s*Y=1 if A=0 \(NOT\)\s*$/m);
    expect(mp).not.toMatch(/^\s*Y=0 if A=B=0 \(AND\)\s*$/m);
    expect(t("pred.y_1_if_a_0_not", "pt-BR")).toMatch(/Y=/);
    expect(t("pred.y_1_if_a_0_not", "pt-BR")).toMatch(/se|if/i);
  });
});
