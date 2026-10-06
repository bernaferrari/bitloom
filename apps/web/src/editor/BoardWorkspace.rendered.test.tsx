import { createSignal } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createBoardCrossingExample, createEmptyProject } from "@signal-foundry/project-model";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import BoardWorkspace from "./BoardWorkspace";

// Native copper geometry and camera gestures have their own model and browser coverage.
vi.mock("./BoardViewport", () => ({ BoardViewport: () => <div data-board-viewport /> }));
let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});
const project = () => ({ ...createEmptyProject(), boards: [createBoardCrossingExample()] });
const button = (name: string) =>
  [...rendered!.container.querySelectorAll<HTMLButtonElement>("button")].find(
    (node) => node.getAttribute("aria-label") === name || node.textContent === name,
  )!;
const key = (target: Element, value: string) => {
  const event = new KeyboardEvent("keydown", { key: value, bubbles: true, cancelable: true });
  target.dispatchEvent(event);
  return event;
};

describe("physical board workspace interaction boundary", () => {
  it("explains failed creation without a phantom board or undo entry and supports a successful retry", () => {
    const empty = createEmptyProject();
    let succeeds = false;
    const save = vi.fn(() => succeeds);
    rendered = renderSolid(() => (
      <BoardWorkspace
        project={() => empty}
        locale="en"
        active
        canMutate
        onSave={save}
        onClose={vi.fn()}
      />
    ));
    button("Open crossing lab").click();
    expect(rendered.container.querySelector('[role="alert"]')?.textContent).toContain(
      "The board could not be saved",
    );
    expect(
      rendered.container.querySelector("[data-pcb-workspace]")!.getAttribute("data-board-id"),
    ).toBeNull();
    expect(button("Undo board edit").disabled).toBe(true);
    succeeds = true;
    button("Open crossing lab").click();
    expect(rendered.container.querySelector('[role="alert"]')).toBeNull();
    expect(
      rendered.container.querySelector("[data-pcb-workspace]")!.getAttribute("data-via-count"),
    ).toBe("2");
    expect(button("Undo board edit").disabled).toBe(false);
    expect(save).toHaveBeenCalledTimes(2);
  });
  it("preserves native keyboard activation while reserving route shortcuts for the editing surface", () => {
    const save = vi.fn(() => true);
    rendered = renderSolid(() => (
      <BoardWorkspace
        project={project}
        locale="en"
        active
        canMutate
        onSave={save}
        onClose={vi.fn()}
      />
    ));
    button("Route manually").click();
    rendered.container
      .querySelector<HTMLButtonElement>('[data-board-pad-action="west:pad-1"]')!
      .click();
    const cancel = button("Cancel route"),
      summary = rendered.container.querySelector("summary")!;
    expect(key(cancel, "Enter").defaultPrevented).toBe(false);
    expect(key(cancel, " ").defaultPrevented).toBe(false);
    expect(key(summary, "Enter").defaultPrevented).toBe(false);
    expect(key(summary, " ").defaultPrevented).toBe(false);
    expect(save).not.toHaveBeenCalled();
    const surface = rendered.container.querySelector('[aria-label="Board editing surface"]')!;
    expect(key(surface, "ArrowRight").defaultPrevented).toBe(true);
    expect(key(surface, "Enter").defaultPrevented).toBe(true);
    cancel.click();
    expect(button("Cancel route")).toBeUndefined();
    expect(save).not.toHaveBeenCalled();
  });

  it("focuses the board on every reopen and makes Escape cancel before returning to the circuit", async () => {
    const [active, setActive] = createSignal(true),
      close = vi.fn();
    rendered = renderSolid(() => (
      <BoardWorkspace
        project={project}
        locale="en"
        active={active()}
        canMutate
        onSave={() => true}
        onClose={close}
      />
    ));
    await Promise.resolve();
    const workspace = rendered.container.querySelector<HTMLElement>("[data-pcb-workspace]")!;
    expect(document.activeElement).toBe(workspace);
    button("Route manually").click();
    key(workspace, "Escape");
    expect(close).not.toHaveBeenCalled();
    expect(button("Cancel route")).toBeUndefined();
    key(workspace, "Escape");
    expect(close).toHaveBeenCalledOnce();
    setActive(false);
    button("Return to circuit").focus();
    setActive(true);
    await Promise.resolve();
    expect(document.activeElement).toBe(workspace);
  });

  it("allows physical inspection while live permissions prevent route and history changes", () => {
    const [allowed, setAllowed] = createSignal(true),
      save = vi.fn(() => true);
    rendered = renderSolid(() => (
      <BoardWorkspace
        project={project}
        locale="en"
        active
        canMutate={allowed()}
        onSave={save}
        onClose={vi.fn()}
      />
    ));
    button("East / west").click();
    button("Clear selected route").click();
    expect(save).toHaveBeenCalledOnce();
    setAllowed(false);
    expect(button("Route manually").disabled).toBe(true);
    expect(button("Undo board edit").disabled).toBe(true);
    const workspace = rendered.container.querySelector("[data-pcb-workspace]")!;
    workspace.dispatchEvent(
      new KeyboardEvent("keydown", { key: "z", ctrlKey: true, bubbles: true }),
    );
    expect(save).toHaveBeenCalledOnce();
    button("North / south").click();
    expect(
      rendered.container.querySelector("[data-board-connection-info]")!.getAttribute("data-net-id"),
    ).toBe("north-south");
  });
});
