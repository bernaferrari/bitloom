import { describe, expect, it } from "vitest";
import { uiText as t } from "../../lib/i18n";
import { missionOpenPresentation } from "./missionOpenPresentation";

describe("missionOpenPresentation", () => {
  it("opens sequential labs on the edge-step instrument", () => {
    const view = missionOpenPresentation(
      { isBlueprint: false, sequential: true, width: false, pipeline: false },
      "Edge",
      "en",
      (tab) => tab,
      (tab) => `[data-${tab}]`,
    );
    expect(view.status).toBe(t("status.seqEdgeOpen", "en").replace("{title}", "Edge"));
    expect(view.focus).toEqual({ selector: "[data-seq-edge-step]", focus: true });
  });

  it("uses blueprint copy and focus when the desk is a blueprint", () => {
    const view = missionOpenPresentation(
      { isBlueprint: true, sequential: false, width: false, pipeline: false },
      "Desk",
      "en",
      (tab) => tab,
      (tab) => `[data-${tab}]`,
    );
    expect(view.status).toBe(t("status.blueprintColon", "en").replace("{title}", "Desk"));
    expect(view.focus?.selector).toBe("[data-blueprint-answer]");
  });

  it("routes cache path labs to the cache coach", () => {
    const view = missionOpenPresentation(
      {
        isBlueprint: false,
        sequential: false,
        width: false,
        pipeline: false,
        pathOpenKey: "status.cacheOpen",
      },
      "Cache",
      "en",
      (tab) => tab,
      (tab) => `[data-${tab}]`,
    );
    expect(view.focus?.selector).toContain("data-cache-coach");
  });
});
