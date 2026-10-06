import { listPaletteAll } from "@signal-foundry/components";
import { createSignal } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { AssetPalettePanel } from "./AssetPalettePanel";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("AssetPalettePanel", () => {
  it("keeps ordinary parts visible below Recents without pretending a tile has keyboard focus", () => {
    const all = listPaletteAll();
    const not = all.find((item) => item.typeId === "C-NOT")!;
    const input = all.find((item) => item.typeId === "C-INPUT")!;
    rendered = renderSolid(() => (
      <AssetPalettePanel
        locale="en"
        query=""
        focusIndex={0}
        groups={[
          { id: "recents", label: "Recents", items: [not] },
          { id: "io", label: "I/O", items: [input] },
        ]}
        flatItems={[not, input]}
        collapsedGroups={{}}
        iconOnly={false}
        placeType="C-NOT"
        tool="select"
        activeMission={null}
        components={[]}
        onQueryChange={vi.fn()}
        onFocusChange={vi.fn()}
        onGroupCollapsedChange={vi.fn()}
        onChoose={vi.fn()}
      />
    ));
    expect(rendered.container.querySelector('[data-place-id="C-INPUT"]')).not.toBeNull();
    expect(rendered.container.querySelector('[data-focused="true"]')).toBeNull();
  });

  it("offers a keyboard-accessible complete-catalog mode with accurate pressed state", () => {
    const [all, setAll] = createSignal(false);
    rendered = renderSolid(() => (
      <AssetPalettePanel
        locale="en"
        query=""
        browseAll={all()}
        onBrowseAllChange={setAll}
        focusIndex={0}
        groups={[]}
        flatItems={[]}
        collapsedGroups={{}}
        iconOnly={false}
        placeType="C-NOT"
        tool="select"
        activeMission={null}
        components={[]}
        onQueryChange={vi.fn()}
        onFocusChange={vi.fn()}
        onGroupCollapsedChange={vi.fn()}
        onChoose={vi.fn()}
      />
    ));
    const buttons = [...rendered.container.querySelectorAll<HTMLButtonElement>("[aria-pressed]")];
    const essentials = buttons.find((button) => button.textContent === "Essentials")!;
    const complete = buttons.find((button) => button.textContent === "All parts")!;
    expect(essentials.getAttribute("aria-pressed")).toBe("true");
    expect(complete.getAttribute("aria-pressed")).toBe("false");
    complete.click();
    expect(all()).toBe(true);
    expect(essentials.getAttribute("aria-pressed")).toBe("false");
    expect(complete.getAttribute("aria-pressed")).toBe("true");
  });

  it("opens a keyboard result in a collapsed category and explains the focused part", () => {
    const all = listPaletteAll();
    const not = all.find((item) => item.typeId === "C-NOT")!;
    const input = all.find((item) => item.typeId === "C-INPUT")!;
    const [focus, setFocus] = createSignal(0);
    const [collapsed, setCollapsed] = createSignal<Record<string, boolean>>({ io: true });
    const choose = vi.fn();
    rendered = renderSolid(() => (
      <AssetPalettePanel
        locale="en"
        query=""
        focusIndex={focus()}
        groups={[
          { id: "gates", label: "Gates", items: [not] },
          { id: "io", label: "I/O", items: [input] },
        ]}
        flatItems={[not, input]}
        collapsedGroups={collapsed()}
        iconOnly={false}
        placeType="C-NOT"
        tool="select"
        activeMission={null}
        components={[]}
        onQueryChange={vi.fn()}
        onFocusChange={setFocus}
        onGroupCollapsedChange={(id, value) => setCollapsed((prior) => ({ ...prior, [id]: value }))}
        onChoose={choose}
      />
    ));
    const search = rendered.container.querySelector<HTMLInputElement>("[data-palette-search]")!;
    expect(rendered.container.querySelector('[data-place-id="C-INPUT"]')).toBeNull();
    search.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(
      rendered.container.querySelector('[data-place-id="C-NOT"]')?.getAttribute("data-focused"),
    ).toBe("true");
    search.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(
      rendered.container.querySelector('[data-place-id="C-INPUT"]')?.getAttribute("data-focused"),
    ).toBe("true");
    expect(rendered.container.querySelector("[data-palette-focus-hint]")?.textContent).toContain(
      "Input · Enter to place",
    );
    search.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true, isComposing: true }),
    );
    expect(choose).not.toHaveBeenCalled();
    search.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect(choose).toHaveBeenCalledWith(input);
  });

  it("clears an empty search result and keeps the search input ready", () => {
    const [query, setQuery] = createSignal("nothing like this");
    const choose = vi.fn();
    rendered = renderSolid(() => (
      <AssetPalettePanel
        locale="en"
        query={query()}
        focusIndex={0}
        groups={[]}
        flatItems={[]}
        collapsedGroups={{}}
        iconOnly={false}
        placeType="C-NOT"
        tool="select"
        activeMission={null}
        components={[]}
        onQueryChange={setQuery}
        onFocusChange={vi.fn()}
        onGroupCollapsedChange={vi.fn()}
        onChoose={choose}
      />
    ));
    const search = rendered.container.querySelector<HTMLInputElement>("[data-palette-search]")!;
    expect(rendered.container.textContent).toContain("0 parts found");
    search.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect(choose).not.toHaveBeenCalled();
    rendered.container
      .querySelector<HTMLButtonElement>('button[aria-label="Clear search"]')!
      .click();
    expect(query()).toBe("");
    expect(search.value).toBe("");
    expect(document.activeElement).toBe(search);
  });
  it("routes search, keyboard choice, and group disclosure", () => {
    const items = listPaletteAll().slice(0, 2);
    expect(items).toHaveLength(2);
    const onQueryChange = vi.fn();
    const onFocusChange = vi.fn();
    const onGroupCollapsedChange = vi.fn();
    const onChoose = vi.fn();
    const onDrop = vi.fn(() => true);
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
        onDrop={onDrop}
      />
    ));

    const search = rendered.container.querySelector("[data-palette-search]") as HTMLInputElement;
    search.value = "clock";
    search.dispatchEvent(new InputEvent("input", { bubbles: true }));
    search.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    search.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    (rendered.container.querySelector(".cs-lib-head") as HTMLButtonElement).click();

    expect(onQueryChange).toHaveBeenCalledWith("clock");
    expect(onFocusChange).toHaveBeenCalledWith(0);
    expect(onChoose).toHaveBeenCalledWith(items[0]);
    expect(onGroupCollapsedChange).toHaveBeenCalledWith("io", true);
  });

  it("drops after a real pointer drag without converting the release into click-to-arm", () => {
    const items = listPaletteAll().slice(0, 1);
    const onChoose = vi.fn();
    const onDrop = vi.fn(() => true);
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
        onQueryChange={vi.fn()}
        onFocusChange={vi.fn()}
        onGroupCollapsedChange={vi.fn()}
        onChoose={onChoose}
        onDrop={onDrop}
      />
    ));

    const item = rendered.container.querySelector("[data-place-id]") as HTMLButtonElement;
    item.dispatchEvent(
      new PointerEvent("pointerdown", {
        bubbles: true,
        button: 0,
        pointerId: 7,
        pointerType: "touch",
        clientX: 20,
        clientY: 20,
      }),
    );
    item.dispatchEvent(
      new PointerEvent("pointermove", {
        bubbles: true,
        pointerId: 7,
        pointerType: "touch",
        clientX: 80,
        clientY: 35,
      }),
    );
    expect(rendered.container.querySelector("[data-palette-drag-preview]")).not.toBeNull();
    item.dispatchEvent(
      new PointerEvent("pointermove", {
        bubbles: true,
        pointerId: 7,
        pointerType: "touch",
        clientX: 140,
        clientY: 160,
      }),
    );
    window.dispatchEvent(
      new PointerEvent("pointerup", {
        bubbles: true,
        pointerId: 7,
        pointerType: "touch",
        clientX: 320,
        clientY: 240,
      }),
    );
    item.click();

    expect(onDrop).toHaveBeenCalledWith(items[0], {
      clientX: 320,
      clientY: 240,
      pointerType: "touch",
    });
    expect(onChoose).not.toHaveBeenCalled();
    expect(rendered.container.querySelector("[data-palette-drag-preview]")).toBeNull();

    item.click();
    expect(onChoose).toHaveBeenCalledWith(items[0]);
  });

  it("leaves a vertical touch gesture available for palette scrolling", () => {
    const items = listPaletteAll().slice(0, 1);
    const onChoose = vi.fn();
    const onDrop = vi.fn(() => true);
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
        onQueryChange={vi.fn()}
        onFocusChange={vi.fn()}
        onGroupCollapsedChange={vi.fn()}
        onChoose={onChoose}
        onDrop={onDrop}
      />
    ));

    const item = rendered.container.querySelector("[data-place-id]") as HTMLButtonElement;
    item.dispatchEvent(
      new PointerEvent("pointerdown", {
        bubbles: true,
        button: 0,
        pointerId: 9,
        pointerType: "touch",
        clientX: 20,
        clientY: 20,
      }),
    );
    item.dispatchEvent(
      new PointerEvent("pointermove", {
        bubbles: true,
        pointerId: 9,
        pointerType: "touch",
        clientX: 23,
        clientY: 70,
      }),
    );
    item.dispatchEvent(
      new PointerEvent("pointerup", {
        bubbles: true,
        pointerId: 9,
        pointerType: "touch",
        clientX: 23,
        clientY: 140,
      }),
    );

    expect(onDrop).not.toHaveBeenCalled();
    expect(rendered.container.querySelector("[data-palette-drag-preview]")).toBeNull();
    item.click();
    expect(onChoose).toHaveBeenCalledWith(items[0]);
  });

  it("exposes common parts below Recents with clear search and placement instruments", () => {
    const all = listPaletteAll();
    const input = all.find((item) => item.typeId === "C-INPUT")!;
    const not = all.find((item) => item.typeId === "C-NOT")!;
    rendered = renderSolid(() => (
      <AssetPalettePanel
        locale="en"
        query=""
        focusIndex={0}
        groups={[
          { id: "recents", label: "Recents", items: [not] },
          { id: "io", label: "I/O", items: [input] },
        ]}
        flatItems={[not, input]}
        collapsedGroups={{}}
        iconOnly={false}
        placeType="C-NOT"
        tool="place"
        activeMission={null}
        components={[]}
        onQueryChange={vi.fn()}
        onFocusChange={vi.fn()}
        onGroupCollapsedChange={vi.fn()}
        onChoose={vi.fn()}
      />
    ));

    const search = rendered.container.querySelector("[data-palette-search]") as HTMLInputElement;
    expect(rendered.container.querySelector(`label[for="${search.id}"]`)?.textContent).toContain(
      "Find a part",
    );
    expect(search.type).toBe("search");
    expect(search.getAttribute("aria-keyshortcuts")).toBe("/ P");

    const groups = [...rendered.container.querySelectorAll<HTMLElement>("[data-palette-group]")];
    expect(groups.map((group) => group.dataset.paletteGroupOpen)).toEqual(["true", "true"]);
    expect(rendered.container.querySelectorAll("[data-place-id]")).toHaveLength(2);

    const tile = rendered.container.querySelector('[data-place-id="C-NOT"]') as HTMLButtonElement;
    expect(tile.getAttribute("aria-pressed")).toBe("true");
    expect(tile.querySelector("svg")).not.toBeNull();
    expect(tile.textContent?.trim()).toBeTruthy();
    expect(rendered.container.querySelector("[data-palette-action]")?.textContent).toMatch(
      /place NOT once.*Shift-click/i,
    );
  });
});
