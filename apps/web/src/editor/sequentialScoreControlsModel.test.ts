import { describe, expect, it, vi } from "vitest";
import { sequentialScoreControls } from "./sequentialScoreControlsModel";

describe("real score control inputs", () => {
  const parts = [{ id: "en", typeId: "C-INPUT", label: "EN" }, { id: "reset", typeId: "C-INPUT", label: "RESET" }];
  it("reads real drive values, identifies input IDs, and routes the existing input action", () => {
    const toggle = vi.fn();
    const controls = sequentialScoreControls("sf.score-controls", parts, { en: "1", reset: "0" }, toggle)!;
    expect(controls.enable).toEqual({ id: "en", value: "1" });
    expect(controls.reset).toEqual({ id: "reset", value: "0" });
    controls.toggle(controls.enable!.id);
    expect(toggle).toHaveBeenCalledWith("en");
    expect(sequentialScoreControls("sf.score-controls", parts, {}, toggle)?.enable?.value).toBe("0");
  });
  it("does not invent controls or target a duplicate label", () => {
    const toggle = vi.fn();
    expect(sequentialScoreControls("sf.counter4", parts, {}, toggle)).toBeNull();
    const controls = sequentialScoreControls("sf.score-controls", [...parts, { id: "other", typeId: "C-INPUT", label: "EN" }], {}, toggle)!;
    expect(controls.enable).toBeNull();
    expect(controls.reset?.id).toBe("reset");
    expect(sequentialScoreControls("sf.score-controls", [{ id: "gate", typeId: "C-AND", label: "EN" }], {}, toggle)?.enable).toBeNull();
  });
});
