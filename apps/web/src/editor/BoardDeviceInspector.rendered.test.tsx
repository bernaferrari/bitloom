import { createSignal } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createBoardCrossingExample } from "@signal-foundry/project-model";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { BoardDeviceInspector, type BoardDeviceFields } from "./BoardDeviceInspector";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("physical device inspector", () => {
  it("starts with a quiet device disclosure and exposes readable native fields when a device is inspected", () => {
    const board = createBoardCrossingExample();
    const [id, select] = createSignal("");
    const onField = vi.fn();
    rendered = renderSolid(() => (
      <BoardDeviceInspector
        board={board}
        selected={board.devices.find((device) => device.id === id())}
        locale="en"
        canMutate
        routing={false}
        flat
        moving={false}
        canApply={false}
        problems={[]}
        needsRouteReview={false}
        onSelect={select}
        onField={onField}
        onMove={vi.fn()}
        onApply={vi.fn()}
        onCancel={vi.fn()}
      />
    ));
    const devices = rendered.container.querySelector<HTMLDetailsElement>("[data-board-devices]")!;
    expect(devices.open).toBe(false);
    expect(rendered.container.querySelector("[data-board-device-inspector]")).toBeNull();
    devices.open = true;
    rendered.container
      .querySelector<HTMLButtonElement>('[data-board-device-action="south"]')!
      .click();
    const inspector = rendered.container.querySelector('[data-board-device-inspector="south"]')!;
    expect(inspector.textContent).toContain("Reference · J4");
    expect(inspector.textContent).toContain("Package dimensions unavailable");
    const x = inspector.querySelector<HTMLInputElement>('input[aria-label="X (mm)"]')!;
    expect(x.closest("label")?.textContent).toContain("X (mm)");
    expect(x.value).toBe("20");
    x.value = "20.25";
    x.dispatchEvent(new InputEvent("input", { bubbles: true }));
    expect(onField).toHaveBeenCalledWith("xMm", "20.25");
    select("west");
    expect(
      rendered.container.querySelector<HTMLInputElement>('input[aria-label="X (mm)"]')!.value,
    ).toBe("4");
    expect(
      rendered.container.querySelector("[data-board-device-inspector]")?.textContent,
    ).toContain("2.54 × 2.54 × 6 mm");
  });

  it("keeps inspection available to viewers while preserving an accessible cancel for an existing preview", () => {
    const board = createBoardCrossingExample();
    const [draft, setDraft] = createSignal<BoardDeviceFields | undefined>({
      deviceId: "west",
      xMm: "8",
      yMm: "16",
      rotationDeg: "90",
    });
    const cancel = vi.fn(() => setDraft(undefined));
    rendered = renderSolid(() => (
      <BoardDeviceInspector
        board={board}
        selected={board.devices[0]}
        draft={draft()}
        locale="en"
        canMutate={false}
        routing={false}
        flat={false}
        moving={false}
        canApply
        problems={[]}
        needsRouteReview
        onSelect={vi.fn()}
        onField={vi.fn()}
        onMove={vi.fn()}
        onApply={vi.fn()}
        onCancel={cancel}
      />
    ));
    const buttons = () => [...rendered!.container.querySelectorAll<HTMLButtonElement>("button")];
    const button = (name: string) => buttons().find((node) => node.textContent === name)!;
    expect(button("Apply placement").disabled).toBe(true);
    expect(button("Move selected device").disabled).toBe(true);
    expect(
      rendered.container.querySelector<HTMLInputElement>('input[aria-label="X (mm)"]')!.disabled,
    ).toBe(true);
    expect(
      rendered.container.querySelector<HTMLSelectElement>('[aria-label="Device rotation"]')!
        .disabled,
    ).toBe(true);
    expect(rendered.container.textContent).toContain("Inspecting a read-only board");
    expect(rendered.container.textContent).not.toContain("Switch to 2D to drag");
    expect(button("Cancel placement").disabled).toBe(false);
    button("Cancel placement").click();
    expect(cancel).toHaveBeenCalledOnce();
    expect(
      rendered.container
        .querySelector('[data-board-device-action="east"]')
        ?.hasAttribute("disabled"),
    ).toBe(false);
    expect(
      rendered.container.querySelector<HTMLInputElement>('input[aria-label="X (mm)"]')!.value,
    ).toBe("4");
  });
});
