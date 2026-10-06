import { afterEach, describe, expect, it, vi } from "vitest";
import { createSignal } from "solid-js";
import { renderSolid, type RenderedSolid } from "../../test/renderSolid";
import { SelectionToolbar } from "../SelectionToolbar";
import { SelectionContextMenu } from "../SelectionContextMenu";
import type { WireCrossingAnalysis } from "./wireCrossing";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});
const join: WireCrossingAnalysis = { kind: "join", point: { x: 60, y: 40 }, wireIds: ["h", "v"] };

describe("crossing actions", () => {
  it("offers an understandable wire-only toolbar and reacts to the saved junction", () => {
    const [crossing, setCrossing] = createSignal<WireCrossingAnalysis>(join);
    const onChange = vi.fn(() => setCrossing({ ...join, kind: "separate", junctionId: "joined" }));
    rendered = renderSolid(() => (
      <SelectionToolbar
        visible
        locale="en"
        position={{ left: "120px", top: "50px", placement: "above" }}
        selectedCount={2}
        inputSelected={false}
        canMutate
        wireOnly
        crossing={crossing()}
        onChangeCrossing={onChange}
        onEdit={vi.fn()}
        onDuplicate={vi.fn()}
        onFlipInput={vi.fn()}
        onDelete={vi.fn()}
        onRotate={vi.fn()}
        onMakeChip={vi.fn()}
      />
    ));
    const button = rendered.container.querySelector("button")!;
    expect(button.getAttribute("aria-label")).toBe("Join crossing");
    expect(button.textContent).toContain("Join crossing");
    expect(rendered.container.querySelectorAll("button")).toHaveLength(1);
    expect(button.title).toContain("share one signal");
    button.click();
    expect(onChange).toHaveBeenCalledOnce();
    expect(rendered.container.querySelector("button")!.getAttribute("aria-label")).toBe(
      "Keep separate",
    );
    setCrossing({ kind: "blocked", reason: "locked" });
    expect(rendered.container.querySelector("button")).toBeNull();
    expect(rendered.container.querySelector("[role=toolbar]")).toBeNull();
  });

  it("keyboard-reaches a localized crossing action and closes after activation", async () => {
    const onChange = vi.fn();
    const onClose = vi.fn();
    rendered = renderSolid(() => (
      <SelectionContextMenu
        open
        locale="pt-BR"
        position={{ x: 20, y: 20 }}
        selectedCount={0}
        selectedWireCount={2}
        isMac={false}
        canEnterModule={false}
        crossing={join}
        onChangeCrossing={onChange}
        onClose={onClose}
        onCopy={vi.fn()}
        onCut={vi.fn()}
        onDuplicate={vi.fn()}
        onDelete={vi.fn()}
        onFrame={vi.fn()}
        onEnterModule={vi.fn()}
        onAlign={vi.fn()}
        onDistribute={vi.fn()}
        onAddJunction={vi.fn()}
      />
    ));
    await Promise.resolve();
    const menu = rendered.container.querySelector("[role=menu]")!;
    for (let index = 0; index < 4; index++)
      menu.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(document.activeElement?.textContent).toContain("Unir cruzamento");
    (document.activeElement as HTMLButtonElement).click();
    expect(onChange).toHaveBeenCalledOnce();
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("explains why an unsafe crossing cannot be edited without an inert action", () => {
    rendered = renderSolid(() => (
      <SelectionContextMenu
        open
        locale="en"
        position={{ x: 20, y: 20 }}
        selectedCount={0}
        selectedWireCount={2}
        isMac={false}
        canEnterModule={false}
        crossing={{ kind: "blocked", reason: "branches" }}
        onChangeCrossing={vi.fn()}
        onClose={vi.fn()}
        onCopy={vi.fn()}
        onCut={vi.fn()}
        onDuplicate={vi.fn()}
        onDelete={vi.fn()}
        onFrame={vi.fn()}
        onEnterModule={vi.fn()}
        onAlign={vi.fn()}
        onDistribute={vi.fn()}
        onAddJunction={vi.fn()}
      />
    ));
    expect(rendered.container.querySelector("[data-crossing-unavailable]")?.textContent).toContain(
      "Other wires meet here",
    );
    expect(
      [...rendered.container.querySelectorAll("button")].some((button) =>
        button.textContent?.includes("Join crossing"),
      ),
    ).toBe(false);
  });
});
