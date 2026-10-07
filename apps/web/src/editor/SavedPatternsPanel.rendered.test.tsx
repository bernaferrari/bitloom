import { createCircuitDoc, placeComponent, snapshotCircuit } from "@signal-foundry/collab";
import { createSignal } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  listBlueprints,
  readBlueprintLibrary,
  saveBlueprint,
  type Blueprint,
} from "../lib/blueprints";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { SavedPatternsPanel, type SavedPatternsPorts } from "./SavedPatternsPanel";
import { AssetPalettePanel } from "./AssetPalettePanel";
import { createStudioBlueprintModuleActions } from "./studioBlueprintModuleActions";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
  vi.restoreAllMocks();
  localStorage.clear();
});

const pattern = (id: string, name: string): Blueprint => ({
  id,
  name,
  createdAt: "2026-10-06",
  components: [{ typeId: "C-NOT", x: 0, y: 0, rotation: 0 }],
  wires: [],
});
const ports = (over: Partial<SavedPatternsPorts> = {}): SavedPatternsPorts => ({
  patterns: [],
  onChoose: vi.fn(),
  onRename: vi.fn(() => true),
  onRefresh: readBlueprintLibrary,
  ...over,
});
function search() {
  return rendered!.container.querySelector<HTMLInputElement>("[data-saved-pattern-search]")!;
}
function input(element: HTMLInputElement, value: string) {
  element.value = value;
  element.dispatchEvent(new Event("input", { bubbles: true }));
}
function key(element: HTMLElement, value: string) {
  element.dispatchEvent(
    new KeyboardEvent("keydown", { key: value, bubbles: true, cancelable: true }),
  );
}

describe("Saved patterns", () => {
  it.each(["en", "pt-BR"] as const)(
    "teaches how to create a persistent pattern in %s",
    (locale) => {
      rendered = renderSolid(() => <SavedPatternsPanel locale={locale} {...ports()} />);
      expect(rendered.container.querySelector("[data-pattern-empty]")?.textContent).toContain(
        locale === "en" ? "More → Save blueprint" : "Mais → Salvar blueprint",
      );
      expect(search().getAttribute("type")).toBe("search");
      expect(rendered.container.textContent).toContain("Esc");
    },
  );

  it("searches names without mutating patterns, explains no matches, and returns focus on clear", () => {
    const patterns = [pattern("adder", "Full adder"), pattern("clock", "Clock divider")];
    const choose = vi.fn();
    rendered = renderSolid(() => (
      <SavedPatternsPanel locale="en" {...ports({ patterns, onChoose: choose })} />
    ));
    input(search(), " ADDER ");
    expect(rendered.container.querySelectorAll("[data-saved-pattern]")).toHaveLength(1);
    expect(rendered.container.textContent).toContain("1 part · 0 wires");
    input(search(), "missing");
    expect(rendered.container.textContent).toContain("No matching patterns");
    const clear = [...rendered.container.querySelectorAll<HTMLButtonElement>("button")].find(
      (button) => button.textContent?.trim() === "Clear search",
    )!;
    clear.click();
    expect(document.activeElement).toBe(search());
    expect(rendered.container.querySelectorAll("[data-saved-pattern]")).toHaveLength(2);
    expect(patterns.map((entry) => entry.name)).toEqual(["Full adder", "Clock divider"]);
    expect(choose).not.toHaveBeenCalled();
  });

  it("supports arrow/Home/End navigation and Enter from search without stealing composing input", () => {
    const patterns = [pattern("a", "Adder"), pattern("b", "Divider"), pattern("c", "Counter")];
    const choose = vi.fn();
    rendered = renderSolid(() => (
      <SavedPatternsPanel locale="en" {...ports({ patterns, onChoose: choose })} />
    ));
    key(search(), "ArrowDown");
    const buttons = [
      ...rendered.container.querySelectorAll<HTMLButtonElement>("[data-saved-pattern]"),
    ];
    expect(document.activeElement).toBe(buttons[0]);
    key(buttons[0]!, "End");
    expect(document.activeElement).toBe(buttons[2]);
    key(buttons[2]!, "ArrowUp");
    expect(document.activeElement).toBe(buttons[1]);
    key(buttons[1]!, "Home");
    expect(document.activeElement).toBe(buttons[0]);
    search().dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true, isComposing: true }),
    );
    expect(choose).not.toHaveBeenCalled();
    input(search(), "divider");
    key(search(), "Enter");
    expect(choose).toHaveBeenCalledExactlyOnceWith(patterns[1]);
  });

  it("keeps a failed rename open, preserves its draft, then saves with native form submission", async () => {
    const initial = pattern("a", "Adder");
    const [patterns, setPatterns] = createSignal([initial]);
    const rename = vi
      .fn<(id: string, name: string) => boolean>()
      .mockReturnValueOnce(false)
      .mockImplementation((id, name) => {
        setPatterns([{ ...initial, id, name: name.trim() }]);
        return true;
      });
    rendered = renderSolid(() => (
      <SavedPatternsPanel locale="en" {...ports({ patterns: patterns(), onRename: rename })} />
    ));
    rendered.container.querySelector<HTMLButtonElement>("[data-rename-pattern]")!.click();
    await Promise.resolve();
    const name = rendered.container.querySelector<HTMLInputElement>("[data-pattern-name]")!;
    expect(document.activeElement).toBe(name);
    input(name, " Arithmetic ");
    let form = rendered.container.querySelector("form")!;
    form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    expect(rendered.container.querySelector('[role="alert"]')?.textContent).toContain(
      "could not be saved",
    );
    expect(name.value).toBe(" Arithmetic ");
    form = rendered.container.querySelector("form")!;
    form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    await Promise.resolve();
    expect(rendered.container.querySelector("form")).toBeNull();
    expect(rendered.container.textContent).toContain("Arithmetic");
    expect(document.activeElement).toBe(rendered.container.querySelector("[data-rename-pattern]"));
  });

  it("cancels a name edit with Escape without calling rename or placement", async () => {
    const rename = vi.fn(() => true);
    const choose = vi.fn();
    rendered = renderSolid(() => (
      <SavedPatternsPanel
        locale="en"
        {...ports({ patterns: [pattern("a", "Adder")], onRename: rename, onChoose: choose })}
      />
    ));
    const button = rendered.container.querySelector<HTMLButtonElement>("[data-rename-pattern]")!;
    button.click();
    await Promise.resolve();
    const name = rendered.container.querySelector<HTMLInputElement>("[data-pattern-name]")!;
    input(name, "Unsaved name");
    key(name, "Escape");
    await Promise.resolve();
    expect(rendered.container.querySelector("form")).toBeNull();
    expect(document.activeElement).toBe(button);
    expect(rename).not.toHaveBeenCalled();
    expect(choose).not.toHaveBeenCalled();
  });

  it("returns focus to search when a successful rename no longer matches the current filter", async () => {
    const initial = pattern("a", "Adder");
    const [patterns, setPatterns] = createSignal([initial]);
    const rename = vi.fn((id: string, name: string) => {
      setPatterns([{ ...initial, id, name }]);
      return true;
    });
    rendered = renderSolid(() => (
      <SavedPatternsPanel locale="en" {...ports({ patterns: patterns(), onRename: rename })} />
    ));
    input(search(), "Adder");
    rendered.container.querySelector<HTMLButtonElement>("[data-rename-pattern]")!.click();
    await Promise.resolve();
    const name = rendered.container.querySelector<HTMLInputElement>("[data-pattern-name]")!;
    input(name, "Counter");
    rendered.container
      .querySelector("form")!
      .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    await Promise.resolve();
    expect(rendered.container.querySelector("[data-saved-pattern]")).toBeNull();
    expect(rendered.container.textContent).toContain("No matching patterns");
    expect(search().value).toBe("Adder");
    expect(document.activeElement).toBe(search());
    expect(rename).toHaveBeenCalledExactlyOnceWith("a", "Counter");
  });

  it("shows good patterns beside a damaged-record notice and retries denied storage", () => {
    const good = pattern("good", "Good");
    saveBlueprint(good);
    const read = vi.spyOn(localStorage, "getItem").mockImplementation(() => {
      throw new Error("denied");
    });
    rendered = renderSolid(() => (
      <SavedPatternsPanel locale="en" {...ports({ patterns: [good] })} />
    ));
    expect(
      rendered.container.querySelector("[data-pattern-storage-notice]")?.textContent,
    ).toContain("Allow storage");
    expect(rendered.container.querySelector("[data-saved-pattern]")).not.toBeNull();
    read.mockRestore();
    localStorage.setItem("circuit-studio.blueprints.v1", JSON.stringify([null, good]));
    [...rendered.container.querySelectorAll<HTMLButtonElement>("button")]
      .find((button) => button.textContent?.trim() === "Retry")!
      .click();
    expect(
      rendered.container.querySelector("[data-pattern-storage-notice]")?.textContent,
    ).toContain("One damaged pattern");
    expect(rendered.container.querySelector("[data-saved-pattern]")).not.toBeNull();
  });

  it("exposes a real saved pattern after fresh hydration, arms it through the Parts library, and renames it durably without editing the circuit", async () => {
    const binding = createCircuitDoc("saved-library" as never, "Main");
    const id = placeComponent(binding, "C-NOT", { x: 30, y: 40 }, { label: "Invert" });
    const before = snapshotCircuit(binding);
    let selected = [id];
    const [patterns, setPatterns] = createSignal<Blueprint[]>([]);
    const [armed, setArmed] = createSignal<Blueprint | null>(null);
    const onArm = vi.fn();
    const dispatch = vi.fn();
    const actions = createStudioBlueprintModuleActions({
      binding: () => binding,
      canMutate: () => true,
      selectedIds: () => selected,
      circuitLibrary: () => ({}),
      blueprints: patterns,
      setBlueprints: setPatterns,
      setSelectedIds: () => {},
      setBlueprintStamp: setArmed,
      blueprintStamp: armed,
      setTool: () => {},
      setStatus: () => {},
      locale: () => "en",
      track: () => {},
      dispatchDocumentCommand: dispatch,
      refresh: () => {},
      runSim: () => {},
      onArm,
    });
    try {
      actions.saveBlueprint();
      const saved = listBlueprints()[0]!;
      setPatterns([]);
      setArmed(null);
      selected = [];
      actions.refreshLibrary();
      rendered = renderSolid(() => (
        <AssetPalettePanel
          locale="en"
          query=""
          browseAll={false}
          onBrowseAllChange={() => {}}
          focusIndex={0}
          groups={[]}
          flatItems={[]}
          collapsedGroups={{}}
          iconOnly={false}
          placeType="C-NOT"
          tool="select"
          activeMission={null}
          components={[]}
          onQueryChange={() => {}}
          onFocusChange={() => {}}
          onGroupCollapsedChange={() => {}}
          onChoose={() => {}}
          savedPatterns={{
            patterns: patterns(),
            armedId: armed()?.id,
            onChoose: actions.armBlueprint,
            onRename: actions.renameBlueprint,
            onRefresh: actions.refreshLibrary,
          }}
        />
      ));
      rendered.container.querySelector<HTMLButtonElement>("[data-saved-patterns-mode]")!.click();
      const choose = rendered.container.querySelector<HTMLButtonElement>("[data-saved-pattern]")!;
      expect(choose.getAttribute("aria-pressed")).toBe("false");
      choose.click();
      expect(armed()).toEqual(saved);
      expect(choose.getAttribute("aria-pressed")).toBe("true");
      expect(onArm).toHaveBeenCalledTimes(2);
      expect(actions.renameBlueprint(saved.id, "Reusable inverter")).toBe(true);
      expect(listBlueprints()[0]?.name).toBe("Reusable inverter");
      expect(armed()?.name).toBe("Reusable inverter");
      expect(snapshotCircuit(binding)).toEqual(before);
      expect(dispatch).not.toHaveBeenCalled();
      rendered.dispose();
      rendered = undefined;
    } finally {
      binding.doc.destroy();
    }
  });

  it("explains read-only placement and does not arm Enter from search", () => {
    const choose = vi.fn();
    rendered = renderSolid(() => (
      <SavedPatternsPanel
        locale="en"
        {...ports({ patterns: [pattern("a", "Adder")], readOnly: true, onChoose: choose })}
      />
    ));
    expect(rendered.container.textContent).toContain("Open an editable circuit");
    expect(
      rendered.container.querySelector<HTMLButtonElement>("[data-saved-pattern]")?.disabled,
    ).toBe(true);
    key(search(), "Enter");
    expect(choose).not.toHaveBeenCalled();
  });
});
