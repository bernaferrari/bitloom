import { describe, expect, it } from "vitest";
import {
  CODE_LANGUAGE_LABELS,
  CODE_LANGUAGES,
  codePanelId,
  codeSourceTitle,
  codeTabId,
  codeTabIndex,
  halfAdderStarName,
  isStarlarkLang,
} from "./componentCodeSelectedModel";

describe("component code selected leftovers", () => {
  it("keeps language tabs, panel ids, and starlark helpers", () => {
    expect(CODE_LANGUAGES).toEqual(["vhdl", "verilog", "starlark"]);
    expect(CODE_LANGUAGE_LABELS.vhdl).toBe("VHDL");
    expect(codeTabId("verilog")).toBe("component-code-tab-verilog");
    expect(codePanelId("starlark")).toBe("component-code-panel-starlark");
    expect(codeTabIndex(true)).toBe(0);
    expect(isStarlarkLang("starlark")).toBe(true);
    expect(codeSourceTitle("{name} {lang}", "AND", "vhdl")).toBe("AND vhdl");
    expect(halfAdderStarName()).toBe("half_adder.star");
  });
});
