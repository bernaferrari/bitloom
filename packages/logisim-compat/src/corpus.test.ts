import { describe, expect, it } from "vitest";
import { LOGISIM_CORPUS } from "./corpus";
import { parseCircXml } from "./parse";
import { summarizeImportReport } from "./report";

describe("Logisim compatibility corpus", () => {
  it("reports every fixture object without silent loss", () => {
    for (const fixture of LOGISIM_CORPUS) {
      const report = parseCircXml(fixture.xml);
      expect(report.ok, fixture.id).toBe(true);
      for (const kind of fixture.expectedKinds) {
        expect(report.items.some((item) => item.kind === kind), `${fixture.id}:${kind}`).toBe(true);
      }
      expect(report.items.length, fixture.id).toBeGreaterThanOrEqual(fixture.expectedKinds.length);
    }
  });

  it("scores mapped, approximated, and preserved objects deterministically", () => {
    const report = parseCircXml(LOGISIM_CORPUS.find((fixture) => fixture.id === "opaque-construct")!.xml);
    const summary = summarizeImportReport(report);
    expect(summary.status).toBe("partial");
    expect(summary.counts.opaque_preserved + summary.counts.unsupported).toBeGreaterThan(0);
    expect(summary.weightedScore).toBeGreaterThanOrEqual(0);
    expect(summary.weightedScore).toBeLessThan(1);
  });

  it("keeps source attributes on DOM-backed imported objects", () => {
    if (typeof DOMParser === "undefined") return;
    const report = parseCircXml(LOGISIM_CORPUS[0]!.xml);
    const input = report.items.find((item) => item.typeId === "C-INPUT");
    expect(input?.source?.attributes.facing).toBe("east");
    expect(input?.source?.attributes.loc).toBe("(10,10)");
  });
});
