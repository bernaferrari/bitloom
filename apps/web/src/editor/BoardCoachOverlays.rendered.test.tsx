import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { BoardCoachOverlays } from "./BoardCoachOverlays";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("BoardCoachOverlays", () => {
  it("routes primary, hierarchy, support, and inventory actions", () => {
    const onPrimary = vi.fn();
    const onFold = vi.fn();
    const onArmModule = vi.fn();
    const onOpenSupport = vi.fn();
    rendered = renderSolid(() => (
      <BoardCoachOverlays
        primary={{
          verb: "continue",
          label: "Continue",
          detail: "Next step",
        }}
        tip={{
          missionId: "and",
          goal: "Build AND",
          place: "Place AND",
          truth: "11 → 1",
          blurb: "Correct",
        }}
        hierarchy={{
          label: "Fold a module",
          message: "Too many gates",
          hint: "Select a block",
          fold: "Fold",
          support: "Hierarchy help",
          tipBlurb: "Use hierarchy",
          tipSupport: "More help",
        }}
        mode={{
          kind: "wire",
          goal: "Connect pins",
          blurb: "Start and end on pins",
          support: "Wire help",
        }}
        inventory={{
          title: "Modules",
          hint: "Stamp a module",
          support: "Factory help",
          modules: [{ id: "alu", ref: "alu", name: "ALU", armed: false, title: "Stamp ALU" }],
        }}
        onPrimary={onPrimary}
        onFold={onFold}
        onArmModule={onArmModule}
        onOpenSupport={onOpenSupport}
      />
    ));
    const primary = rendered.container.querySelector("[data-primary-next]") as HTMLButtonElement;
    expect(primary.title).toBe("Next step");
    expect(primary.textContent).toContain("Next step");
    primary.click();
    (rendered.container.querySelector("[data-hierarchy-fold]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-foundry-module]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-wire-mode-support-faq]") as HTMLButtonElement).click();
    expect(onPrimary).toHaveBeenCalledOnce();
    expect(onFold).toHaveBeenCalledOnce();
    expect(onArmModule).toHaveBeenCalledWith("alu");
    expect(onOpenSupport).toHaveBeenCalledWith("softlock");
    const slots = [
      ...rendered.container.querySelectorAll<HTMLElement>("[data-board-overlay-region]"),
    ].map((region) => region.dataset.boardOverlayRegion);
    expect(slots).toEqual(["coach-left", "coach-mode", "coach-right"]);
    expect(new Set(slots).size).toBe(slots.length);
    const rightStack = rendered.container.querySelector(
      '[data-board-overlay-region="coach-right"]',
    ) as HTMLElement;
    expect(
      [...rightStack.querySelectorAll("[data-overlay-item]")].map((item) =>
        item.getAttribute("data-overlay-item"),
      ),
    ).toEqual(["inventory", "primary"]);
    expect(rendered.container.querySelector("[data-overlay-item][style*='top']")).toBeNull();
  });
});
