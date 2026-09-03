import { createCircuitDoc, listComponents, listWires, addWire, placeComponent } from "@signal-foundry/collab";
import { createCircuitId } from "@signal-foundry/core";
import { describe, expect, it } from "vitest";
import { advancePlayOnboarding, beatOneComplete, initialPlayOnboardingState, loadPlayOnboarding, savePlayOnboarding } from "./playOnboarding";

function board() {
  const binding = createCircuitDoc(createCircuitId());
  const a = placeComponent(binding, "C-INPUT", { x: 200, y: 260 }, { label: "A" });
  const y = placeComponent(binding, "C-OUTPUT", { x: 520, y: 260 }, { label: "Y" });
  return { binding, a, y };
}

describe("Play onboarding state", () => {
  it("only advances on the canonical one-wire A→Y board", () => {
    const b = board();
    expect(beatOneComplete(listComponents(b.binding), listWires(b.binding))).toBe(false);
    addWire(b.binding, [{ x: 228, y: 274 }, { x: 520, y: 274 }], {
      start: { componentId: b.a }, end: { componentId: b.y },
    });
    expect(beatOneComplete(listComponents(b.binding), listWires(b.binding))).toBe(true);
    expect(advancePlayOnboarding(initialPlayOnboardingState(), listComponents(b.binding), listWires(b.binding))).toEqual({ beat: 2, beat1Complete: true });
  });

  it("persists and resumes beat two", () => {
    const storage = new Map<string, string>();
    const s = { getItem: (k: string) => storage.get(k) ?? null, setItem: (k: string, v: string) => storage.set(k, v) } as unknown as Storage;
    savePlayOnboarding("p1", { beat: 2, beat1Complete: true }, s);
    expect(loadPlayOnboarding("p1", s)).toEqual({ beat: 2, beat1Complete: true });
  });
});
