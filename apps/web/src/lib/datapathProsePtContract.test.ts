import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { missionCopy } from "./missionCopy";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("datapath/Core lab prose uses caminho de dados / Lab central in pt-BR", () => {
  it("mission RV build title + mux reward", () => {
    const m = missionCopy("sf.rv32i-build", "pt-BR", {
      title: "Build the RV datapath",
      desire: "x",
      goal: "y",
      blurb: "z",
    });
    expect(m.title.toLowerCase()).toMatch(/caminho de dados/);
    expect(m.title.toLowerCase()).not.toMatch(/\bdatapath\b/);
    const mux = missionCopy("sf.mux21", "pt-BR", {
      title: "Pick a lane",
      desire: "x",
      goal: "y",
      blurb: "z",
      reward: "Datapath select unlocked",
    });
    expect(mux.reward ?? "").toMatch(/caminho de dados/i);
    expect(mux.reward ?? "").not.toMatch(/\bdatapath\b/i);
    const dp = missionCopy("sf.datapath1", "pt-BR", {
      title: "Single-cycle map",
      desire: "Name the stages when the clock is one long beat.",
      goal: "y",
      blurb: "z",
    });
    expect(dp.desire.toLowerCase()).toMatch(/longo ciclo/);
    expect(dp.desire.toLowerCase()).not.toMatch(/\bbeat\b/);
  });

  it("coach datapath1 + FAQ/store surfaces", () => {
    expect(t("coach.datapath1", "pt-BR")).toMatch(/Lab central/i);
    expect(t("coach.datapath1", "pt-BR")).toMatch(/banco de regs/i);
    expect(t("coach.datapath1", "pt-BR")).not.toMatch(/\bREGFILE\b/);
    expect(t("coach.handshake", "pt-BR")).toMatch(/contrapressão|backpressure/i);
    const faq = readFileSync(join(root, "apps/desktop/steam/SUPPORT_FAQ.pt-BR.md"), "utf8");
    expect(faq).toMatch(/esqueleto/i);
    expect(faq).not.toMatch(/\bblueprint\b/i);
    const store = readFileSync(join(root, "apps/desktop/steam/STORE_PAGE.pt-BR.md"), "utf8");
    expect(store).toMatch(/Lab central/i);
    expect(store).not.toMatch(/\bCore lab\b/i);
  });
});
