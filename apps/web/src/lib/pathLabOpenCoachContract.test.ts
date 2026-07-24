import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { isCacheCoachMission } from "./cacheCoach";
import { isDatapathCoachMission } from "./datapathCoach";
import { isFsmCoachMission } from "./fsmCoach";
import { isHandshakeCoachMission } from "./handshakeCoach";
import { isRvCoachMission } from "./rvCoach";
import { t } from "./i18n";

describe("path labs open Living Device coaches (cache/datapath/fsm/handshake/RV)", () => {
  it("openMission wires pathOpen keys and coach detectors stay true", () => {
    expect(isCacheCoachMission("sf.cache-hit")).toBe(true);
    expect(isDatapathCoachMission("sf.datapath1")).toBe(true);
    expect(isDatapathCoachMission("sf.rv32i-build")).toBe(true);
    expect(isHandshakeCoachMission("sf.handshake")).toBe(true);
    expect(isFsmCoachMission("sf.fsm-toggle")).toBe(true);
    expect(isRvCoachMission("sf.rv-decode")).toBe(true);

    const root = join(dirname(fileURLToPath(import.meta.url)), "../editor/CircuitStudioApp.tsx");
    const app = readFileSync(root, "utf8");
    for (const k of [
      "status.cacheOpen",
      "status.datapathOpen",
      "status.handshakeOpen",
      "status.fsmOpen",
      "status.branchPcOpen",
      "status.rvOpen",
    ]) {
      expect(app).toContain(k);
      expect(t(k as never, "en")).toMatch(/Living Device/i);
      expect(t(k as never, "pt-BR")).toMatch(/Dispositivo Vivo/i);
    }
    expect(app).toMatch(/data-cache-coach/);
    expect(app).toMatch(/data-fsm-coach/);
    expect(app).toMatch(/data-rv-coach/);
    expect(app).toMatch(/pathOpenKey/);
    expect(t("exam.certDonePath", "en")).toMatch(/Living Device/i);
  });
});
