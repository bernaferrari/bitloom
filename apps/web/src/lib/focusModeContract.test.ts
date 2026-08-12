import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  FOCUS_INSPECTOR_TABS,
  isFocusInspectorTab,
  isFocusLeftPanel,
  shouldFocusChrome,
  shouldShowStatusInFocus,
} from "./focusMode";

const here = dirname(fileURLToPath(import.meta.url));

describe("focus mode chrome diet", () => {
  it("limits inspector/left surfaces", () => {
    expect(FOCUS_INSPECTOR_TABS).toContain("mission");
    expect(isFocusInspectorTab("mission")).toBe(true);
    expect(isFocusInspectorTab("research")).toBe(false);
    expect(isFocusLeftPanel("assets")).toBe(true);
    expect(isFocusLeftPanel("versions")).toBe(false);
  });

  it("filters routine status in focus", () => {
    expect(shouldShowStatusInFocus("Factory wall: fold a slice")).toBe(true);
    expect(shouldShowStatusInFocus("Placed AND")).toBe(false);
    expect(shouldShowStatusInFocus("Selected 3")).toBe(false);
    expect(shouldShowStatusInFocus("Module folded into Foundry")).toBe(true);
  });

  it("auto focus on living missions", () => {
    expect(shouldFocusChrome({ pref: "auto", missionId: "sf.and" })).toBe(true);
    expect(shouldFocusChrome({ pref: "auto", missionId: "bp", scaffold: "blueprint" })).toBe(false);
  });

});
