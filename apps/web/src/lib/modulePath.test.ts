
import { describe, expect, it, beforeEach } from "vitest";
import {
  loadModuleStack,
  pushModuleParent,
  navigateModuleStack,
  clearModuleStack,
} from "./modulePath";

describe("modulePath stack", () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it("pushes parents and navigates back", () => {
    const p = "proj1";
    expect(loadModuleStack(p)).toEqual([]);
    pushModuleParent(p, "main");
    pushModuleParent(p, "modA");
    expect(loadModuleStack(p)).toEqual(["main", "modA"]);
    const next = navigateModuleStack(p, "main", "main");
    // navigate to main clears through main's index -> empty before main
    expect(next).toEqual([]);
    pushModuleParent(p, "main");
    pushModuleParent(p, "modA");
    clearModuleStack(p);
    expect(loadModuleStack(p)).toEqual([]);
  });
});
