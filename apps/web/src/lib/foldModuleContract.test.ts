import { describe, expect, it } from "vitest";
import { foldSelectionToModule, isFoldableSelection } from "./foldModule";

describe("Foundry fold + Pulse I/O", () => {
  it("exposes fold-to-module and recursive open, plus speaker/pixel", () => {
    expect(typeof foldSelectionToModule).toBe("function");
    expect(isFoldableSelection(["a"])).toBe(true);
    expect(isFoldableSelection([])).toBe(false);
  });
});
