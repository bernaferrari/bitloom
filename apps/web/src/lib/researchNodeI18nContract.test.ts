import { describe, expect, it } from "vitest";
import { RESEARCH_NODES } from "./researchTree";
import { UNLOCKS } from "./unlocks";
import {
  researchNodeCopy,
  unlockCopy,
  researchNodeCoverageIds,
  unlockCoverageIds,
} from "./researchCopy";
import { t } from "./i18n";

describe("research nodes + unlocks i18n", () => {
  it("covers nodes/unlocks and wires research panel", () => {
    const cov = new Set(researchNodeCoverageIds());
    for (const n of RESEARCH_NODES) {
      expect(cov.has(n.id), n.id).toBe(true);
      const pt = researchNodeCopy(n.id, "pt-BR", n);
      expect(pt.blurb.length).toBeGreaterThan(3);
    }
    const ucov = new Set(unlockCoverageIds());
    for (const u of UNLOCKS) {
      expect(ucov.has(u.id), u.id).toBe(true);
      expect(unlockCopy(u.id, "pt-BR", u).title.length).toBeGreaterThan(2);
    }

    expect(t("research.do", "pt-BR")).toMatch(/Pesquisar/);
  });
});
