import { describe, expect, it } from "vitest";
import {
  enterPathShortName,
  initialDifficulty,
  initialPathId,
  pathOptionSelectedClass,
  pathPickerSupportTopic,
  pathTopicPreview,
} from "./pathPickerModel";

describe("path picker model", () => {
  it("defaults campaign, support topic, and selected classes", () => {
    expect(pathPickerSupportTopic()).toBe("pathChoice");
    expect(initialPathId(null)).toBe("riscv");
    expect(initialDifficulty(null)).toBe("standard");
    expect(initialPathId({ pathId: "arm" })).toBe("arm");
    expect(pathOptionSelectedClass(true)["border-primary/50 bg-primary/10"]).toBe(true);
    expect(
      pathOptionSelectedClass(false)["border-border/70 bg-background/40 hover:bg-muted/30"],
    ).toBe(true);
    expect(pathTopicPreview(["a", "b", "c", "d"])).toEqual(["a", "b", "c"]);
    expect(enterPathShortName("riscv", "en")).toBeTruthy();
  });
});
