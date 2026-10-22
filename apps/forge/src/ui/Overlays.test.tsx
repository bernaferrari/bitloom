// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { editor, emptyProject, loadProject } from "../state/editor";
import { ChipDialog, openChipDialog, Palette, Shortcuts } from "./Overlays";
import { rememberModalOpener } from "./useModalDialog";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let root: Root;
let container: HTMLDivElement;
let opener: HTMLButtonElement;

// JSDOM does not implement native dialog modality; focus and keyboard behavior below use the real hook.
beforeAll(() => {
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", {
    configurable: true,
    value(this: HTMLDialogElement) {
      this.open = true;
    },
  });
  Object.defineProperty(HTMLDialogElement.prototype, "close", {
    configurable: true,
    value(this: HTMLDialogElement) {
      this.open = false;
    },
  });
  Element.prototype.scrollIntoView = () => {};
});

beforeEach(() => {
  const project = emptyProject("My test circuit");
  project.circuits[project.main]!.parts = [
    { id: "input", kind: "switch", x: 0, y: 0, rot: 0, props: {}, label: "A" },
    { id: "output", kind: "led", x: 20, y: 0, rot: 0, props: {}, label: "Y" },
  ];
  loadProject(project, { fit: false });
  editor.set({ locale: "en", sound: false, palette: false, shortcuts: false });
  opener = document.createElement("button");
  opener.textContent = "Open tools";
  container = document.createElement("div");
  document.body.replaceChildren(opener, container);
  opener.focus();
  root = createRoot(container);
  act(() =>
    root.render(
      <>
        <ChipDialog />
        <Palette />
        <Shortcuts />
      </>,
    ),
  );
});

afterEach(async () => {
  await act(async () => {
    const dialog = container.querySelector("dialog");
    if (dialog) dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
    editor.set({ palette: false, shortcuts: false });
  });
  await act(async () => root.unmount());
});

const key = (target: Element, value: string, options: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent("keydown", {
    key: value,
    bubbles: true,
    cancelable: true,
    ...options,
  });
  act(() => target.dispatchEvent(event));
  return event;
};
const change = (input: HTMLInputElement, value: string) =>
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
const closeAndFlush = async (target: Element) => {
  await act(async () =>
    target.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
    ),
  );
};

describe("editor modal workflows", () => {
  it.each(["pro", "workshop", "level"])(
    "shows view shortcuts that match the %s editor controls",
    async (mode) => {
      act(() =>
        editor.set((s) => ({
          project: {
            ...s.project,
            ...(mode === "workshop"
              ? { workshop: true }
              : mode === "level"
                ? { levelId: "test-level" }
                : {}),
          },
          palette: true,
        })),
      );
      const viewHints = [...container.querySelectorAll("[role=option]")]
        .slice(0, 4)
        .map((option) => option.querySelector("kbd")!.textContent);
      expect(viewHints).toEqual(["⌥1", "⌥2", "⌥3", "⌥4"]);
      await closeAndFlush(container.querySelector("input")!);
      act(() => editor.set({ shortcuts: true }));
      const rows = [...container.querySelectorAll(".cs-shortcut-group dl > div")];
      const views = rows.find((row) => row.firstElementChild?.textContent?.includes("Schematic"))!;
      expect([...views.querySelectorAll("kbd")].map((item) => item.textContent)).toEqual(["⌥1", "⌥2", "⌥3", "⌥4"]);
      const pick = rows.find((row) => row.firstElementChild?.textContent === "Pick a part from the bar")!;
      expect([...pick.querySelectorAll("kbd")].map((item) => item.textContent)).toEqual(
        mode === "pro" ? ["1", "…", "9"] : ["1", "…", "0"],
      );
    },
  );

  it("returns to a durable menu trigger when its temporary command item has disappeared", async () => {
    const item = document.createElement("button");
    item.textContent = "Commands";
    document.body.append(item);
    item.focus();
    item.onclick = () => {
      rememberModalOpener(opener);
      item.remove();
      editor.set({ palette: true });
    };
    act(() => item.click());
    expect(item.isConnected).toBe(false);
    expect(document.activeElement).toBe(container.querySelector("input"));
    await closeAndFlush(container.querySelector("input")!);
    expect(document.activeElement).toBe(opener);
  });

  it("names the chip dialog, traps keyboard focus, and returns to the opener without editing", async () => {
    const before = editor.get().project;
    act(() => openChipDialog("save"));
    const dialog = container.querySelector("dialog")!;
    const input = dialog.querySelector("input")!;
    const label = dialog.querySelector("label")!;
    const create = dialog.querySelector<HTMLButtonElement>("button[type=submit]")!;
    expect(dialog.open).toBe(true);
    expect(
      document.getElementById(dialog.getAttribute("aria-labelledby")!)!.textContent,
    ).toBeTruthy();
    expect(label.htmlFor).toBe(input.id);
    expect(input.value).toBe("My test circuit");
    expect(document.activeElement).toBe(input);
    expect(key(input, "Tab", { shiftKey: true }).defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(create);
    expect(key(create, "Tab").defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(input);
    await closeAndFlush(input);
    expect(container.querySelector("dialog")).toBeNull();
    expect(document.activeElement).toBe(opener);
    expect(editor.get().project).toBe(before);
  });

  it("does not create a chip while confirming IME text, then creates it once through the form", async () => {
    act(() => openChipDialog("save"));
    const input = container.querySelector("input")!;
    change(input, "My reusable block");
    expect(key(input, "Enter", { isComposing: true }).defaultPrevented).toBe(true);
    expect(Object.values(editor.get().project.circuits).filter((c) => c.isChip)).toHaveLength(0);
    await act(async () =>
      container
        .querySelector("form")!
        .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })),
    );
    const chips = Object.values(editor.get().project.circuits).filter((c) => c.isChip);
    expect(chips).toHaveLength(1);
    expect(chips[0]!.name).toBe("My reusable block");
    expect(container.querySelector("dialog")).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it("explains an empty command search and clears it back into a keyboard usable list", () => {
    act(() => editor.set({ palette: true }));
    const input = container.querySelector<HTMLInputElement>("[role=combobox]")!;
    change(input, "zzzz-no-command-exists");
    key(input, "ArrowDown");
    expect(container.querySelectorAll("[role=option]")).toHaveLength(0);
    expect(input.hasAttribute("aria-activedescendant")).toBe(false);
    expect(container.querySelector("[role=status]")!.textContent).toContain("No commands found");
    act(() => container.querySelector<HTMLButtonElement>("[role=status] button")!.click());
    expect(input.value).toBe("");
    expect(container.querySelectorAll("[role=option]").length).toBeGreaterThan(0);
    expect(document.activeElement).toBe(input);
    expect(
      document
        .getElementById(input.getAttribute("aria-activedescendant")!)
        ?.getAttribute("aria-selected"),
    ).toBe("true");
  });

  it("ignores an IME Enter in the palette and runs one explicit command afterward", async () => {
    editor.set({ view: "iso" });
    act(() => editor.set({ palette: true }));
    const input = container.querySelector<HTMLInputElement>("[role=combobox]")!;
    change(input, "Schematic");
    key(input, "Enter", { isComposing: true });
    expect(editor.get().palette).toBe(true);
    expect(editor.get().view).toBe("iso");
    await act(async () =>
      input.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
      ),
    );
    expect(editor.get().palette).toBe(false);
    expect(editor.get().view).toBe("2d");
    expect(document.activeElement).toBe(opener);
  });

  it("keeps focus inside shortcut help and restores the original opener after a palette transition", async () => {
    act(() => editor.set({ palette: true }));
    const input = container.querySelector<HTMLInputElement>("[role=combobox]")!;
    change(input, "Keyboard shortcuts");
    key(input, "Enter");
    const dialog = container.querySelector("dialog")!;
    expect(editor.get().palette).toBe(false);
    expect(editor.get().shortcuts).toBe(true);
    const close = dialog.querySelector<HTMLButtonElement>("button")!;
    expect(close.getAttribute("aria-label")).toBe("Close");
    expect(document.activeElement).toBe(close);
    act(() => opener.focus());
    expect(document.activeElement).toBe(close);
    await closeAndFlush(close);
    expect(container.querySelector("dialog")).toBeNull();
    expect(document.activeElement).toBe(opener);
  });
});
