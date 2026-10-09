import { describe, expect, it } from "vitest";
import { INSIGHTS, insightStore, reveal } from "./insights";
import { ORDERS } from "./hub";
import { TOPICS } from "../course/syllabus";

describe("insights", () => {
  it("every hub order teaches something, linked to a real course topic", () => {
    for (const o of ORDERS) {
      const ins = INSIGHTS[`order:${o.id}`];
      expect(ins, o.id).toBeDefined();
      expect(ins!.text.pt, `${o.id} pt`).toBeTruthy();
      if (ins!.topic) expect(TOPICS.some((t) => t.id === ins!.topic), ins!.topic).toBe(true);
    }
  });
  it("each insight shows only the first time", () => {
    reveal("mech:replicate");
    expect(insightStore.get().current).toBe("mech:replicate");
    insightStore.set({ current: null });
    reveal("mech:replicate");
    expect(insightStore.get().current).toBeNull();
  });
});
