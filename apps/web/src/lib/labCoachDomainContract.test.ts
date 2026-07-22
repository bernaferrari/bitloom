import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  filterLabCoachTabsByDomain,
  labCoachDomain,
  LAB_COACH_DOMAIN_LABEL,
  preferredLabCoachTab,
} from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("lab coach domains", () => {
  it("maps tabs to domains", () => {
    expect(labCoachDomain("pipe")).toBe("path");
    expect(labCoachDomain("cnt")).toBe("seq");
    expect(labCoachDomain("alu")).toBe("arith");
    expect(labCoachDomain("nand")).toBe("bool");
    expect(labCoachDomain("cmos")).toBe("abs");
    expect(LAB_COACH_DOMAIN_LABEL.path).toBe("Path");
  });

  it("filters expanded lists by domain", () => {
    const tabs = [{ id: "pipe" }, { id: "alu" }, { id: "cnt" }, { id: "cpi" }];
    const pathOnly = filterLabCoachTabsByDomain(tabs, "path");
    expect(pathOnly.map((t) => t.id).sort()).toEqual(["cpi", "pipe"]);
    // unknown domain falls back to all
    expect(filterLabCoachTabsByDomain(tabs, "hdl").length).toBe(4);
  });

  it("preferred path missions stay path-domain", () => {
    expect(labCoachDomain(preferredLabCoachTab("sf.pipe-hazard")!)).toBe("path");
    expect(labCoachDomain(preferredLabCoachTab("sf.counter4")!)).toBe("seq");
  });

  it("dock wires domain strip", () => {
    expect(dock).toMatch(/data-lab-coach-domains/);
    expect(dock).toMatch(/labCoachDomainFilter/);
    expect(dock).toMatch(/filterLabCoachTabsByDomain/);
  });
});
