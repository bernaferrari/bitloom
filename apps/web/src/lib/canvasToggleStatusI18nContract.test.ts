
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("canvas toggle + import status i18n", () => {
  it("grid/guides/flow/import/sound statuses use t()", () => {
    expect(app).toMatch(/status\.gridOn|status\.guidesOn|status\.flowOn|status\.magnetOn/);
    expect(app).toMatch(/status\.importClassified|status\.importBlocked/);
    expect(app).toMatch(/status\.soundMuted|status\.blueprintDeskOffline/);
    expect(app).toMatch(/status\.timedPathOn|status\.pinValuesOn/);
    expect(app).not.toMatch(/"Grid on"/);
    expect(app).not.toMatch(/"Import blocked"/);
    expect(t("status.gridOn", "pt-BR")).toMatch(/Grade/);
    expect(t("status.blueprintDeskOffline", "pt-BR")).toMatch(/esqueleto|offline/i);
  });
});
