import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("coach stage N label i18n", () => {
  it("localizes Stage N rail chips under pt-BR and removes bare English Stage strings", () => {
    expect(t("coach.stageN", "pt-BR").replace("{n}", "3")).toMatch(/Estágio 3|Estagio 3/);
    expect(t("coach.stageN", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("coach.stageN", "en").replace("{n}", "3")).toMatch(/^Stage 3/);
    expect(t("coach.stageN", "en")).toMatch(/Living Device/i);
    expect(app).toMatch(/coach\.stageN/);
    expect(app).toMatch(/replace\("\{n\}", "6"\)/);
    expect(app).toMatch(/replace\("\{n\}", "1"\)/);
    expect(app).not.toMatch(/\? "Stage [1-6]"/);
    expect(app).not.toMatch(/: "Stage [1-6]"/);
  });
});
