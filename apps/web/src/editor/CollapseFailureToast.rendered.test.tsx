import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { CollapseFailureToast, type CollapseFailureModel } from "./CollapseFailureToast";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

const baseModel: CollapseFailureModel = {
  kind: "logic",
  title: "AND lab",
  message: "Output Y differs",
  coach: "Inspect the failing output",
  questHint: "Compare the truth table",
  budgetFail: false,
  failRow: 1,
  failInputs: { A: "1", B: "1" },
  failOutputs: ["Y"],
  notTip: null,
  cmosForgeAvailable: false,
  board: { gates: 3, wires: 2, delay: 1 },
  factory: { label: "Workshop", total: 6, capacity: 10, blurb: "Compact" },
  focusLabel: "Focus auto",
  budget: { maxGates: 4, maxArea: 8 },
};

describe("CollapseFailureToast", () => {
  it("routes failing vector diagnostics and focus controls", () => {
    const onOpenWhy = vi.fn();
    const onCycleFocus = vi.fn();
    rendered = renderSolid(() => (
      <CollapseFailureToast
        locale="en"
        visible
        model={baseModel}
        onOpenQuestLock={vi.fn()}
        onOpenQuestHint={vi.fn()}
        onOpenWhy={onOpenWhy}
        onFocusPredict={vi.fn()}
        onFocusCmosForge={vi.fn()}
        onOpenSupport={vi.fn()}
        onCycleFocus={onCycleFocus}
      />
    ));

    expect(rendered.container.querySelector("[data-fail-diag]")?.textContent).toContain("A=1");
    (rendered.container.querySelector('[data-fail-vector="Y"]') as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-focus-toggle]") as HTMLButtonElement).click();
    expect(onOpenWhy).toHaveBeenCalledWith("Y");
    expect(onCycleFocus).toHaveBeenCalledOnce();
  });

  it("routes predict-first recovery and support", () => {
    const onOpenQuestLock = vi.fn();
    const onOpenSupport = vi.fn();
    rendered = renderSolid(() => (
      <CollapseFailureToast
        locale="en"
        visible
        model={{
          ...baseModel,
          kind: "predict",
          notTip: {
            missionId: "sf.and",
            goal: "Predict Y",
            blurb: "Use the truth table",
            truth: "11 -> 1",
            place: "AND",
          },
        }}
        onOpenQuestLock={onOpenQuestLock}
        onOpenQuestHint={vi.fn()}
        onOpenWhy={vi.fn()}
        onFocusPredict={vi.fn()}
        onFocusCmosForge={vi.fn()}
        onOpenSupport={onOpenSupport}
        onCycleFocus={vi.fn()}
      />
    ));

    (rendered.container.querySelector("[data-fail-lock-pred]") as HTMLButtonElement).click();
    (
      rendered.container.querySelector("[data-fail-predict-tip-support-faq]") as HTMLButtonElement
    ).click();
    expect(onOpenQuestLock).toHaveBeenCalledOnce();
    expect(onOpenSupport).toHaveBeenCalledWith("testStructure");
  });
});
