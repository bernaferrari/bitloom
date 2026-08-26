import { describe, expect, it } from "vitest";
import { supportFaqCoverageIds, supportFaqItems } from "./supportFaq";

describe("Support FAQ hierarchy is MIT abstraction invite not FOMO", () => {
  it("covers hierarchy id EN+pt-BR with Make Chip / Living Device / optional demand", () => {
    expect(supportFaqCoverageIds()).toContain("hierarchy");
    const en = supportFaqItems("en").find((x) => x.id === "hierarchy")!;
    const pt = supportFaqItems("pt-BR").find((x) => x.id === "hierarchy")!;
    expect(en.q).toMatch(/Hierarchy|Living Device|flat/i);
    expect(en.a).toMatch(/Living Device|Make Chip|stamp|abstraction|optional|FOMO/i);
    expect(en.a.toLowerCase()).toMatch(/not a fail timer|invitation|when you want/);
    expect(en.a.toLowerCase()).not.toMatch(/must raise|rage quit required/);
    expect(pt.q).toMatch(/Hierarquia|Dispositivo Vivo/i);
    expect(pt.a).toMatch(/Dispositivo Vivo|Make Chip|carimb|abstração|opcional|FOMO/i);
    expect(pt.a.toLowerCase()).toMatch(/não um timer|convite|quando quiser/);
    expect(pt.a).not.toMatch(/\bQuest\b/);
  });

  it("depot SUPPORT_FAQ documents hierarchy Make Chip loop", () => {
    const en = supportFaqItems("en").find((x) => x.id === "hierarchy")!;
    const pt = supportFaqItems("pt-BR").find((x) => x.id === "hierarchy")!;
    expect(en.a).toMatch(/Make Chip|Living Device|optional/i);
    expect(pt.a).toMatch(/Hierarquia|Make Chip|Dispositivo Vivo/i);
  });
});
