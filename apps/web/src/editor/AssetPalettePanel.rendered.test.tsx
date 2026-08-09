import { listPaletteAll } from "@signal-foundry/components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { AssetPalettePanel } from "./AssetPalettePanel";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("AssetPalettePanel", () => {
  it("routes search, keyboard choice, group disclosure, and support", () => {
    const items = listPaletteAll().slice(0, 2);
    expect(items).toHaveLength(2);
    const onQueryChange = vi.fn();
    const onFocusChange = vi.fn();
    const onGroupCollapsedChange = vi.fn();
    const onChoose = vi.fn();
    const onOpenSupport = vi.fn();
    rendered = renderSolid(() => (
      <AssetPalettePanel
        locale="en"
        query=""
        focusIndex={0}
        groups={[{ id: "io", label: "I/O", items }]}
        flatItems={items}
        collapsedGroups={{}}
        iconOnly={false}
        placeType="C-AND"
        tool="select"
        activeMission={null}
        components={[]}
        onQueryChange={onQueryChange}
        onFocusChange={onFocusChange}
        onGroupCollapsedChange={onGroupCollapsedChange}
        onChoose={onChoose}
        onOpenSupport={onOpenSupport}
      />
    ));

    const search = rendered.container.querySelector("[data-palette-search]") as HTMLInputElement;
    search.value = "clock";
    search.dispatchEvent(new InputEvent("input", { bubbles: true }));
    search.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    search.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    (rendered.container.querySelector(".cs-lib-head") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-palette-support-faq]") as HTMLButtonElement).click();

    expect(onQueryChange).toHaveBeenCalledWith("clock");
    expect(onFocusChange).toHaveBeenCalledWith(1);
    expect(onChoose).toHaveBeenCalledWith(items[0]);
    expect(onGroupCollapsedChange).toHaveBeenCalledWith("io", true);
    expect(onOpenSupport).toHaveBeenCalledOnce();
  });
});
