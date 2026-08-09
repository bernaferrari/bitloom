import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("history/proposal diff i18n", () => {
  it("localizes version meta and component labels in diffs", () => {
    expect(app).toMatch(/t\("versions\.kindNamed"/);
    expect(app).toMatch(/t\("versions\.partsWires"/);
    expect(app).toMatch(/t\("versions\.diffSummary"/);
    expect(app).toMatch(/componentCopy\(c\.typeId, localeId\(\)/);
    expect(app).not.toMatch(/\? "auto" : "named"/);
    expect(app).not.toMatch(/parts ·\{\" \"\}\s*\{ver\.summary\.wires\} wires/);
    expect(t("versions.partsWires", "pt-BR")).toMatch(/peças|fios|\{parts\}/i);
    expect(t("versions.kindNamed", "pt-BR")).toMatch(/nomeada/i);
    expect(t("versions.kindNamed", "en")).not.toBe(t("versions.kindNamed", "pt-BR"));
  });
});
