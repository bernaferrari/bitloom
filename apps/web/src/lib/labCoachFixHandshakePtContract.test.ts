import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { localizeCoachFace } from "./coachFaceCopy";
import { blueprintCopy } from "./blueprintCopy";
import { scaffoldHintCopy } from "./missionCopy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("lab coach Fix label + handshake/posedge PT", () => {
  it("dock uses coach.fixLabel not bare Fix:", () => {
    expect(dock).toMatch(/coach\.fixLabel/);
    expect(dock).not.toMatch(/Fix:\s*\{/);
    expect(t("coach.fixLabel", "pt-BR").toLowerCase()).toMatch(/correção|fix/);
    expect(t("coach.fixLabel", "en")).toMatch(/Fix/i);
  });

  it("handshake + posedge status faces", () => {
    expect(t("coach.handshake", "pt-BR").toLowerCase()).toMatch(/contrapressão/);
    expect(t("coach.handshake", "pt-BR").toLowerCase()).not.toMatch(/\(backpressure\)/);
    const bp = blueprintCopy("sf.handshake", "pt-BR", {
      prompt: "x",
      hint: "y",
    });
    expect(bp.prompt.toLowerCase()).toMatch(/contrapressão|ready/);
    expect(bp.prompt.toLowerCase()).not.toMatch(/\bbackpressure\b/);
    const hint = scaffoldHintCopy(
      "sf.handshake",
      "pt-BR",
      "Scaffold: transfer = ready∧valid; backpressure stalls producer.",
    );
    expect(hint.toLowerCase()).toMatch(/contrapressão/);
    expect(localizeCoachFace("Loaded Din on posedge", "pt-BR")).toMatch(/borda de subida/);
    expect(localizeCoachFace("Held Q on posedge", "pt-BR")).toMatch(/borda de subida/);
    expect(localizeCoachFace("Next traffic phase", "pt-BR")).toMatch(/fase|tráfego/i);
    expect(t("toast.stageGateGoal", "pt-BR").toLowerCase()).toMatch(/trava de estágio|portão/);
  });
});
