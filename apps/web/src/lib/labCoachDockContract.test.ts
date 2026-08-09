import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

import {
  orderLabCoachTabs,
  preferredLabCoachTab,
  LAB_COACH_TAB_CAP,
} from "./labCoachPolicy";

describe("lab coach dock", () => {

  it("caps visible tabs and prefers mission domain", () => {
    expect(preferredLabCoachTab("sf.cmos-inv")).toBe("cmos");
    expect(preferredLabCoachTab("sf.gray2")).toBe("gray");
    expect(preferredLabCoachTab("sf.pipe-hazard")).toBe("pipe");
    const tabs = [
      { id: "bits" },
      { id: "cmos" },
      { id: "seq" },
      { id: "pipe" },
      { id: "gray" },
    ];
    const vis = orderLabCoachTabs({
      tabs,
      activeId: "seq",
      missionId: "sf.cmos-inv",
      expanded: false,
      cap: LAB_COACH_TAB_CAP,
    });
    expect(vis).toHaveLength(1);
    expect(vis[0]!.id).toBe("seq"); // active wins when collapsed
    const prefOnly = orderLabCoachTabs({
      tabs,
      activeId: null,
      missionId: "sf.cmos-inv",
      expanded: false,
    });
    expect(prefOnly).toHaveLength(1);
    expect(prefOnly[0]!.id).toBe("cmos");
    const all = orderLabCoachTabs({
      tabs,
      missionId: "sf.cmos-inv",
      expanded: true,
    });
    expect(all.length).toBe(tabs.length);

  });
});
