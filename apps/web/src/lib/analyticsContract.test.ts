
import { describe, expect, it, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { clearAnalytics, summarize, track } from "./analytics";
import { BACKUP_KEYS } from "./localBackup";

const here = dirname(fileURLToPath(import.meta.url));
const pageSrc = readFileSync(join(here, "../pages/AnalyticsPage.tsx"), "utf8");
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("local analytics for Steam QA", () => {
  beforeEach(() => {
    clearAnalytics();
  });

  it("tracks mission_complete and summarizes with byType", () => {
    track({ type: "session_start" });
    track({ type: "mission_complete", missionId: "sf.blink" });
    track({ type: "component_place", typeId: "C-NOT" });
    const s = summarize();
    expect(s.total).toBeGreaterThanOrEqual(3);
    expect(s.byType["mission_complete"]).toBe(1);
    expect(s.places).toBe(1);
    expect(s.topComponents[0]?.typeId).toBe("C-NOT");
    expect(appSrc).toMatch(/mission_complete/);
    expect(BACKUP_KEYS).toEqual(expect.arrayContaining(["circuit-studio.analytics.v1"]));
  });

  it("analytics page shows KPIs and Solid Show keyed summary", () => {
    expect(pageSrc).toMatch(/data-analytics-page/);
    expect(pageSrc).toMatch(/data-analytics-kpis/);
    expect(pageSrc).toMatch(/data-analytics-total/);
    expect(pageSrc).toMatch(/when=\{summary\(\)\}/);
    expect(pageSrc).toMatch(/keyed/);
    expect(pageSrc).toMatch(/s\.total/);
    expect(pageSrc).toMatch(/s\.topComponents/);
  });
});
