import { describe, expect, it } from "vitest";
import { uiText as t } from "../lib/i18n";
import { applyArmFoundryModule, applyDistributeClockTree } from "./studioFoundryActions";

describe("studio foundry actions", () => {
  it("does not arm when the floor has no module", () => {
    const events: string[] = [];
    applyArmFoundryModule({
      locale: "en",
      ref: "latest",
      floor: { modules: [] },
      patchFoundry: () => events.push("patch"),
      setArmed: (mod) => events.push(mod ? "armed" : "cleared"),
      choosePlaceType: () => events.push("place"),
      setStatus: (status) => events.push(status),
    });
    expect(events).toContain("cleared");
    expect(events).toContain(t("status.stampNeedFold", "en"));
    expect(events).not.toContain("place");
  });

  it("reports empty clock tree when not ready", () => {
    const events: string[] = [];
    const segs = applyDistributeClockTree({
      locale: "en",
      ready: false,
      components: [],
      layerId: "L0",
      dispatchWires: () => events.push("wires"),
      setStatus: (status) => events.push(status),
      armEdge: () => events.push("edge"),
      refresh: () => events.push("refresh"),
    });
    expect(segs).toEqual([]);
    expect(events).toEqual([t("status.clockTreeEmpty", "en")]);
  });
});
