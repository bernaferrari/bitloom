import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CombinationalAnalysisPanel } from "./CombinationalAnalysisPanel";
import type { CombinationalAnalysisResult } from "./combinationalAnalysis";

let rendered: RenderedSolid | undefined;
afterEach(() => rendered?.dispose());
const container = () => rendered!.container;
const button = (text: string) =>
  [...container().querySelectorAll<HTMLButtonElement>("button")].find(
    (element) => element.textContent === text,
  )!;
const result: CombinationalAnalysisResult = {
  ok: true,
  inputs: ["A"],
  outputs: ["Y"],
  rows: [
    { inputs: ["0"], outputs: ["1"] },
    { inputs: ["1"], outputs: ["0"] },
  ],
  expressions: ["¬A"],
  hasUnknowns: false,
};

describe("circuit analysis panel", () => {
  it("shows measured rows, their expression, and an accessible CSV action", () => {
    const analyze = vi.fn(() => result);
    rendered = renderSolid(() => <CombinationalAnalysisPanel locale="en" analyze={analyze} />);
    expect(container().querySelector("table")).toBeNull();
    button("Generate truth table").click();
    expect(analyze).toHaveBeenCalledOnce();
    expect(
      container().querySelectorAll('table[aria-label="Circuit truth table"] tbody tr'),
    ).toHaveLength(2);
    expect(container().querySelector("[data-analysis-expressions] p")?.textContent).toBe("Y = ¬A");
    expect(button("Save CSV")).toBeTruthy();
    expect(button("Refresh table")).toBeTruthy();
  });

  it("explains a real analysis limit in Portuguese", () => {
    rendered = renderSolid(() => (
      <CombinationalAnalysisPanel
        locale="pt-BR"
        analyze={() => ({ ok: false, reason: "sequential" })}
      />
    ));
    button("Gerar tabela-verdade").click();
    expect(container().querySelector("[role=status]")?.textContent).toContain("Memória e relógios");
    expect(container().querySelector("table")).toBeNull();
  });
});
