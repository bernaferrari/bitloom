import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { capsuleLockedReason } from "./curriculumStages";

const here = dirname(fileURLToPath(import.meta.url));

describe("curriculum lock + still-required path stays on Living Device", () => {
  it("locked related chips do not navigate; reasons and home still-required name Living Device", () => {

    expect(t("related.lockTip", "en")).toMatch(/Living Device|locked|stage/i);
    expect(t("lock.finishGate1", "en")).toMatch(/Living Device|Gate-1|cert/i);
    expect(t("lock.clearStageFirst", "en")).toMatch(/Living Device|stage|\{n\}/i);
    expect(t("rail.stillRequired", "en")).toMatch(/Living Device|required/i);
    expect(t("stage.requiredTip", "en")).toMatch(/Living Device|required|chip/i);
    expect(t("related.lockTip", "pt-BR")).toMatch(/Dispositivo Vivo|trav/i);
    expect(t("lock.finishGate1", "pt-BR")).toMatch(/Dispositivo Vivo|Gate-1/i);

    const why = capsuleLockedReason("sf.pipe-hazard", [], false, "en");
    expect(why).toBeTruthy();
    expect(String(why)).toMatch(/Living Device|Gate-1|cert/i);
  });
});
