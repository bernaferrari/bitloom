import { describe, expect, it } from "vitest";
import {
  boardDecisionSupportTopic,
  boardPathPickAttr,
} from "./boardDecisionOverlaysModel";

describe("board decision overlay leftovers", () => {
  it("keeps path-pick attr and support topics", () => {
    expect(boardPathPickAttr()).toBe("logic_only");
    expect(boardDecisionSupportTopic("wall")).toBe("factory");
    expect(boardDecisionSupportTopic("wallTip")).toBe("hierarchy");
    expect(boardDecisionSupportTopic("path")).toBe("pathChoice");
  });
});
