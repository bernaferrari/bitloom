import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { BoardEmptyState } from "./BoardEmptyState";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("BoardEmptyState", () => {
  it("offers one concise starter action on a blank root board", () => {
    const onPlaceStarter = vi.fn();
    const onOpenSupport = vi.fn();
    rendered = renderSolid(() => (
      <BoardEmptyState
        locale="en"
        visible
        blueprint={false}
        insideModule={false}
        onPlaceStarter={onPlaceStarter}
        onLeaveModule={vi.fn()}
        onOpenSupport={onOpenSupport}
        onFocusBlueprint={vi.fn()}
      />
    ));
    (rendered.container.querySelector("[data-board-empty] button") as HTMLButtonElement).click();
    expect(onPlaceStarter).toHaveBeenCalledOnce();
    expect(onOpenSupport).not.toHaveBeenCalled();
    expect(rendered.container.querySelectorAll("[data-board-empty] button")).toHaveLength(1);
    expect(rendered.container.querySelector(".cs-empty-card")).not.toBeNull();
    const instruction = rendered.container.querySelector("[data-empty-board-body]")?.textContent;
    expect(instruction).toMatch(/input.*gate.*output/i);
    expect(instruction).toMatch(/connect.*run/i);
  });

  it("keeps hierarchy exit and recovery available inside an empty module", () => {
    const onLeaveModule = vi.fn();
    const onOpenSupport = vi.fn();
    rendered = renderSolid(() => (
      <BoardEmptyState
        locale="en"
        visible
        blueprint={false}
        insideModule
        onPlaceStarter={vi.fn()}
        onLeaveModule={onLeaveModule}
        onOpenSupport={onOpenSupport}
        onFocusBlueprint={vi.fn()}
      />
    ));
    (rendered.container.querySelector("[data-empty-chip-up]") as HTMLButtonElement).click();
    (
      rendered.container.querySelector("[data-board-empty-support-faq]") as HTMLButtonElement
    ).click();
    expect(onLeaveModule).toHaveBeenCalledOnce();
    expect(onOpenSupport).toHaveBeenCalledWith("hierarchy");
  });

  it("routes blueprint focus without exposing starter controls", () => {
    const onFocusBlueprint = vi.fn();
    rendered = renderSolid(() => (
      <BoardEmptyState
        locale="en"
        visible
        blueprint
        insideModule={false}
        onPlaceStarter={vi.fn()}
        onLeaveModule={vi.fn()}
        onOpenSupport={vi.fn()}
        onFocusBlueprint={onFocusBlueprint}
      />
    ));
    expect(rendered.container.querySelector("[data-blueprint-empty-title]")).not.toBeNull();
    (rendered.container.querySelector("[data-blueprint-focus-quest]") as HTMLButtonElement).click();
    expect(onFocusBlueprint).toHaveBeenCalledOnce();
  });
});
