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
const input = (name: string, value: string) => {
  const node = rendered!.container.querySelector<HTMLInputElement>(`input[aria-label="${name}"]`)!;
  node.value = value;
  node.dispatchEvent(new InputEvent("input", { bubbles: true }));
  return node;
};
const selectDevice = () => {
  const details = rendered!.container.querySelector<HTMLDetailsElement>("[data-board-devices]")!;
  details.open = true;
  rendered!.container
    .querySelector<HTMLButtonElement>('[data-board-device-action="west"]')!
    .click();
};

describe("physical board workspace interaction boundary", () => {
  it("previews precise placement without saving and cancels Escape from a focused numeric field", () => {
    const save = vi.fn(() => true),
      close = vi.fn();
    rendered = renderSolid(() => (
      <BoardWorkspace
        project={project}
        locale="en"
        active
        canMutate
        onSave={save}
        onClose={close}
      />
    ));
    selectDevice();
    expect(rendered.container.querySelector('[data-board-device-inspector="west"]')).not.toBeNull();
    expect(input("X (mm)", "4,").value).toBe("4,");
    expect(button("Apply placement").disabled).toBe(true);
    expect(input("X (mm)", "4,2").value).toBe("4,2");
    expect(button("Apply placement").disabled).toBe(true);
    expect(rendered.container.querySelector('[role="alert"]')?.textContent).toContain(
      "0.25 mm steps",
    );
    expect(input("X (mm)", "6.25").value).toBe("6.25");
    expect(save).not.toHaveBeenCalled();
    expect(rendered.container.querySelector("[data-device-route-review]")?.textContent).toContain(
      "Copper stays fixed",
    );
    expect(button("Apply placement").disabled).toBe(false);
    const y = input("Y (mm)", "");
    expect(y.value).toBe("");
    expect(button("Apply placement").disabled).toBe(true);
    expect(rendered.container.querySelector('[role="alert"]')?.textContent).toContain(
      "Enter finite numbers",
    );
    y.focus();
    expect(key(y, "Escape").defaultPrevented).toBe(true);
    expect(close).not.toHaveBeenCalled();
    expect(button("Cancel placement")).toBeUndefined();
    expect(
      rendered.container.querySelector<HTMLInputElement>('input[aria-label="X (mm)"]')?.value,
    ).toBe("4");
    expect(save).not.toHaveBeenCalled();
  });
  it("applies one device edit with unchanged copper and restores its connectivity through undo", () => {
    const original = project(),
      save = vi.fn(() => true);
    rendered = renderSolid(() => (
      <BoardWorkspace
        project={() => original}
        locale="en"
        active
        canMutate
        onSave={save}
        onClose={vi.fn()}
      />
    ));
    selectDevice();
    input("X (mm)", "8");
    input("Y (mm)", "16");
    expect(
      rendered.container.querySelector("[data-device-disconnected-net]")?.textContent,
    ).toContain("East / west needs routing in this preview");
    expect(rendered.container.querySelector("[data-connection-preview]")).toBeNull();
    const rotation = rendered.container.querySelector<HTMLSelectElement>(
      '[aria-label="Device rotation"]',
    )!;
    rotation.value = "90";
    rotation.dispatchEvent(new Event("change", { bubbles: true }));
    button("Apply placement").click();
    expect(document.activeElement).toBe(
      rendered.container.querySelector('[aria-label="Board editing surface"]'),
    );
    expect(save).toHaveBeenCalledOnce();
    const saved = save.mock.calls[0]![0] as unknown as (typeof original.boards)[0];
    expect(saved.devices.find((device) => device.id === "west")).toMatchObject({
      positionMm: { x: 8, y: 16 },
      rotationDeg: 90,
    });
    expect(saved.tracks).toEqual(original.boards[0]!.tracks);
    expect(saved.vias).toEqual(original.boards[0]!.vias);
    expect(
      rendered.container
        .querySelector("[data-pcb-workspace]")
        ?.getAttribute("data-board-connected"),
    ).toBe("false");
    document.activeElement!.dispatchEvent(
      new KeyboardEvent("keydown", { key: "z", ctrlKey: true, bubbles: true, cancelable: true }),
    );
    expect(save).toHaveBeenCalledTimes(2);
    expect(save.mock.calls[1]![0]).toEqual(original.boards[0]);
    expect(
      rendered.container
        .querySelector("[data-pcb-workspace]")
        ?.getAttribute("data-board-connected"),
    ).toBe("true");
  });
  it("shows real copper shorts in the placement preview while saved board checks and copper stay unchanged", () => {
    const original = project(),
      save = vi.fn(() => true);
    rendered = renderSolid(() => (
      <BoardWorkspace
        project={() => original}
        locale="en"
        active
        canMutate
        onSave={save}
        onClose={vi.fn()}
      />
    ));
    selectDevice();
    input("X (mm)", "20");
    input("Y (mm)", "4");
    const checks = rendered.container.querySelector<HTMLDetailsElement>(
      "[data-device-placement-checks]",
    )!;
    expect(checks.open).toBe(true);
    const short = checks.querySelector('[data-placement-issue="short"]')!;
    expect(short.textContent).toContain("East / west ↔ North / south");
    expect(short.textContent).toContain("touches");
    expect(
      [...rendered.container.querySelectorAll("summary")].find((node) =>
        node.textContent?.includes("Board checks (saved)"),
      )?.textContent,
    ).toContain("0");
    expect(button("Apply placement").disabled).toBe(false);
    expect(original.boards[0]!.devices[0]!.positionMm).toEqual({ x: 4, y: 14 });
    expect(save).not.toHaveBeenCalled();
    button("Cancel placement").click();
    expect(document.activeElement).toBe(
      rendered.container.querySelector('[aria-label="Board editing surface"]'),
    );
    expect(rendered.container.querySelector("[data-device-placement-checks]")).toBeNull();
    expect(save).not.toHaveBeenCalled();
  });
  it("keeps precise fields across projections, reserves movement arrows, and responds to live viewer permissions", () => {
    const [allowed, setAllowed] = createSignal(true),
      save = vi.fn(() => true),
      close = vi.fn();
    rendered = renderSolid(() => (
      <BoardWorkspace
        project={project}
        locale="en"
        active
        canMutate={allowed()}
        onSave={save}
        onClose={close}
      />
    ));
    selectDevice();
    button("Move selected device").click();
    const surface = rendered.container.querySelector('[aria-label="Board editing surface"]')!;
    expect(document.activeElement).toBe(surface);
    expect(key(surface, "ArrowRight").defaultPrevented).toBe(true);
    expect(
      rendered.container.querySelector<HTMLInputElement>('input[aria-label="X (mm)"]')?.value,
    ).toBe("4.25");
    button("2.5D: Orthographic view").click();
    expect(button("Move selected device").disabled).toBe(true);
    expect(
      rendered.container.querySelector<HTMLInputElement>('input[aria-label="X (mm)"]')?.value,
    ).toBe("4.25");
    input("Y (mm)", "16");
    expect(button("Apply placement").disabled).toBe(false);
    setAllowed(false);
    expect(button("Apply placement").disabled).toBe(true);
    expect(
      rendered.container.querySelector<HTMLInputElement>('input[aria-label="X (mm)"]')?.disabled,
    ).toBe(true);
    expect(
      rendered.container.querySelector('[aria-label="Device rotation"]')?.hasAttribute("disabled"),
    ).toBe(true);
    button("Cancel placement").click();
    expect(save).not.toHaveBeenCalled();
    expect(close).not.toHaveBeenCalled();
    expect(rendered.container.querySelector('[data-board-device-inspector="west"]')).not.toBeNull();
  });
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
