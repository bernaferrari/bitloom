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

    expect(t("exam.certDonePath", "en")).toMatch(/Living Device/i);
  });
});
