import { createMemo, createSignal } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { listPaletteAll, type ComponentDef } from "@signal-foundry/components";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { AssetPalettePanel } from "./AssetPalettePanel";
import { buildPaletteGroups, paletteMatchesQuery } from "./studioPaletteGroups";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});
const catalog = ["C-INPUT", "C-OUTPUT", "C-NOT", "C-BUS8-EQ"].map((id) =>
  listPaletteAll().find((item) => item.typeId === id)!,
);
const key = (target: HTMLElement, value: string) => {
  const event = new KeyboardEvent("keydown", { key: value, bubbles: true, cancelable: true });
  target.dispatchEvent(event);
  return event;
};
async function flush() {
  await Promise.resolve();
  await Promise.resolve();
}

function palette(initialQuery = "", items: readonly ComponentDef[] = catalog) {
  const [query, setQuery] = createSignal(initialQuery);
  const [focus, setFocus] = createSignal(0);
  const [recents, setRecents] = createSignal<string[]>([]);
  const [collapsed, setCollapsed] = createSignal<Record<string, boolean>>({ gates: true });
  const choose = vi.fn();
  const groups = createMemo(() =>
    buildPaletteGroups({
      locale: "en",
      catalog: items,
      filtered: items.filter((item) => paletteMatchesQuery(item, query(), "en")),
      recentTypeIds: recents(),
      query: query(),
      browseAll: true,
    }),
  );
  return {
    query,
    focus,
    collapsed,
    choose,
    setRecents,
    view: (
      <AssetPalettePanel
        locale="en"
        query={query()}
        focusIndex={focus()}
        groups={groups()}
        flatItems={groups().flatMap((group) => group.items)}
        collapsedGroups={collapsed()}
        iconOnly={false}
        placeType="C-NOT"
        tool="select"
        activeMission={null}
        components={[]}
        onQueryChange={(next) => {
          setQuery(next);
          setFocus(0);
        }}
        onFocusChange={setFocus}
        onGroupCollapsedChange={(id, closed) =>
          setCollapsed((previous) => ({ ...previous, [id]: closed }))
        }
        onChoose={choose}
      />
    ),
  };
}

describe("palette navigation and recovery", () => {
  it("starts at the first part and keeps keyboard choice on the same part when recents reorder", () => {
    let app!: ReturnType<typeof palette>;
    rendered = renderSolid(() => {
      app = palette();
      return app.view;
    });
    const search = rendered.container.querySelector<HTMLInputElement>("[data-palette-search]")!;
    search.focus();
    key(search, "ArrowDown");
    expect(
      rendered.container.querySelector('[data-place-id="C-INPUT"]')?.getAttribute("data-focused"),
    ).toBe("true");
    key(search, "ArrowDown");
    app.setRecents(["C-NOT"]);
    expect(app.focus()).toBe(2);
    expect(
      rendered.container.querySelector('[data-place-id="C-OUTPUT"]')?.getAttribute("data-focused"),
    ).toBe("true");
    key(search, "Enter");
    expect(app.choose).toHaveBeenCalledWith(catalog[1]);
    expect(document.activeElement).toBe(search);
  });

  it("moves actual tile focus across folded categories and isolates navigation from board keys", async () => {
    let app!: ReturnType<typeof palette>;
    const boardKeys = vi.fn();
    rendered = renderSolid(() => {
      app = palette("", catalog.slice(0, 3));
      return <div onKeyDown={boardKeys}>{app.view}</div>;
    });
    const input = rendered.container.querySelector<HTMLButtonElement>('[data-place-id="C-INPUT"]')!;
    input.focus();
    key(input, "End");
    await flush();
    const not = rendered.container.querySelector<HTMLButtonElement>('[data-place-id="C-NOT"]')!;
    expect(document.activeElement).toBe(not);
    expect(app.collapsed().gates).toBe(false);
    expect(rendered.container.querySelector("[data-palette-port-summary]")?.textContent).toBe(
      "1 input · 1 output · 1-bit",
    );
    const activation = key(not, "Enter");
    expect(activation.defaultPrevented).toBe(false);
    expect(boardKeys).not.toHaveBeenCalled();
    key(not, "Home");
    await flush();
    expect(document.activeElement).toBe(input);
    key(input, "ArrowDown");
    await flush();
    expect(document.activeElement).toBe(
      rendered.container.querySelector('[data-place-id="C-OUTPUT"]'),
    );
  });

  it("keeps search results visibly open with an honest heading and exposes mixed-width port context", () => {
    rendered = renderSolid(() => palette("equality", catalog).view);
    const result = rendered.container.querySelector('[data-palette-group="search"]')!;
    expect(result.querySelector("h3")?.textContent).toContain("Search results");
    expect(result.querySelector("button.cs-lib-head")).toBeNull();
    const tile = result.querySelector<HTMLButtonElement>('[data-place-id="C-BUS8-EQ"]')!;
    expect(tile.title).toContain("2 8-bit inputs · 1 1-bit output");
    const descriptionIds = tile.getAttribute("aria-describedby")!.split(" ");
    expect(descriptionIds.every((id) => !!document.getElementById(id))).toBe(true);
    expect(rendered.container.querySelector("[data-palette-port-summary]")?.textContent).toContain(
      "1 1-bit output",
    );
  });

  it("returns empty-state recovery to its own search input without changing another palette", () => {
    let first!: ReturnType<typeof palette>, second!: ReturnType<typeof palette>;
    rendered = renderSolid(() => {
      first = palette("missing first");
      second = palette("missing second");
      return (
        <>
          {first.view}
          {second.view}
        </>
      );
    });
    const panels = rendered.container.querySelectorAll<HTMLElement>("[data-asset-palette]");
    const searches = rendered.container.querySelectorAll<HTMLInputElement>("[data-palette-search]");
    expect(searches[0]!.id).not.toBe(searches[1]!.id);
    const recover = panels[1]!.querySelector<HTMLButtonElement>(".cs-insp-empty button")!;
    recover.focus();
    recover.click();
    expect(second.query()).toBe("");
    expect(first.query()).toBe("missing first");
    expect(document.activeElement).toBe(searches[1]);
    expect(searches[1]!.value).toBe("");
    expect(panels[1]!.querySelectorAll("[data-place-id]").length).toBeGreaterThan(0);
  });

  it("consumes Escape only while clearing search and preserves native text navigation", () => {
    let app!: ReturnType<typeof palette>;
    const boardKeys = vi.fn();
    rendered = renderSolid(() => {
      app = palette("input");
      return <div onKeyDown={boardKeys}>{app.view}</div>;
    });
    const search = rendered.container.querySelector<HTMLInputElement>("[data-palette-search]")!;
    search.focus();
    expect(key(search, "Home").defaultPrevented).toBe(false);
    boardKeys.mockClear();
    expect(key(search, "Escape").defaultPrevented).toBe(true);
    expect(boardKeys).not.toHaveBeenCalled();
    expect(app.query()).toBe("");
    expect(document.activeElement).toBe(search);
    expect(rendered.container.querySelector('[data-focused="true"]')).toBeNull();
  });
});
