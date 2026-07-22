import { describe, expect, it } from "vitest";
import { buildBranchPcSnap } from "./branchPcCoach";
import { t } from "./i18n";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("branch-PC chip i18n", () => {
  it("localizes NEXT/TGT chip prefixes and keeps formula teaching under pt-BR", () => {
    expect(t("coach.npc.next", "pt-BR")).toMatch(/próx|prox|next/i);
    expect(t("coach.npc.tgt", "pt-BR")).toMatch(/alvo|tgt/i);
    expect(t("coach.npc.next", "en")).toBe("NEXT");
    const snap = buildBranchPcSnap({ pc: 0x100, tgt: 0x140, taken: true, locale: "pt-BR" });
    expect(snap.formula.toLowerCase()).toMatch(/tomado|tgt|next/);
    expect(snap.formula).not.toMatch(/\(taken\)/);
    const fall = buildBranchPcSnap({ pc: 0x100, tgt: 0x140, taken: false, locale: "pt-BR" });
    expect(fall.formula.toLowerCase()).toMatch(/queda|pc\+4|sequenc/);
    expect(dock).toMatch(/coach\.npc\.next/);
    expect(dock).toMatch(/coach\.npc\.tgt/);
    expect(dock).not.toMatch(/>\s*NEXT 0x\{npcSnap/);
    expect(dock).not.toMatch(/>\s*TGT 0x\{npcSnap/);
  });
});
