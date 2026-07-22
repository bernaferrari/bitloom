import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { notTipForMission } from "./notTip";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("next unlock toast + RV tip honesty", () => {
  it("next unlock toast is localized with capsuleTitle", () => {
    expect(app).toMatch(/toast\.nextMission/);
    expect(app).toMatch(/capsuleTitle\(next\.id, localeId\(\)\)/);
    expect(app).not.toMatch(/Next: \$\{next\.title\}/);
    expect(t("toast.nextMission", "pt-BR")).toMatch(/Próximo/i);
  });

  it("RV build tip PT is real Portuguese, not Spanglish", () => {
    const tip = notTipForMission("sf.rv32i-build", "pt-BR")!;
    expect(tip).toBeTruthy();
    expect(tip.goal.toLowerCase()).toMatch(/eixo|espinha|ligue|laborat/);
    expect(tip.goal).not.toMatch(/Ligue the spine/);
    expect(tip.truth.toLowerCase()).toMatch(/programa|trilha|run/);
    expect(tip.blurb.toLowerCase()).toMatch(/montar|build|explain/);
    expect(tip.title.toLowerCase()).toMatch(/núcleo|caminho|rv/);
  });
});
