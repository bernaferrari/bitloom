import { createSignal } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import type { CommandItem } from "../lib/commandPalette";
import { CommandPalette } from "./CommandPalette";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

const commands: readonly CommandItem[] = [
  {
    id: "wire",
    label: "Wire tool",
    category: "tools",
    keywords: ["connect"],
    shortcut: ["W"],
    run: vi.fn(),
  },
  {
    id: "frame",
    label: "Frame selection",
    category: "view",
    keywords: ["zoom", "fit"],
    shortcut: ["F"],
    run: vi.fn(),
  },
  { id: "export", label: "Export Verilog", category: "export", keywords: ["hdl"], run: vi.fn() },
];

describe("CommandPalette", () => {
  it("fuzzy-searches categorized commands and runs the roving selection", async () => {
    const onClose = vi.fn();
    const [open] = createSignal(true);
    rendered = renderSolid(() => (
      <CommandPalette open={open()} locale="en" commands={commands} isMac onClose={onClose} />
    ));
    await Promise.resolve();
    const input = rendered.container.querySelector("input") as HTMLInputElement;
    expect(document.activeElement).toBe(input);
    expect(
      [...rendered.container.querySelectorAll("[role=group]")].map((node) =>
        node.getAttribute("aria-label"),
      ),
    ).toEqual(["Tools", "View", "Export"]);

    input.value = "frsel";
    input.dispatchEvent(new InputEvent("input", { bubbles: true }));
    expect(rendered.container.querySelectorAll("[role=option]")).toHaveLength(1);
    expect(rendered.container.querySelector("[role=option]")?.textContent).toContain(
      "Frame selection",
    );
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect(commands[1]?.run).toHaveBeenCalledOnce();
    expect(onClose).toHaveBeenCalledWith(true);
  });

  it("leaves focus restoration to commands with managed destinations", () => {
    const onClose = vi.fn();
    const managed: readonly CommandItem[] = [
      {
        id: "tree",
        label: "Open object tree",
        category: "view",
        focusPolicy: "managed",
        run: vi.fn(),
      },
    ];
    rendered = renderSolid(() => (
      <CommandPalette open locale="en" commands={managed} isMac={false} onClose={onClose} />
    ));
    const input = rendered.container.querySelector("input") as HTMLInputElement;
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect(onClose).toHaveBeenCalledWith(false);
  });

  it("wraps Arrow navigation and closes on Escape", () => {
    const onClose = vi.fn();
    rendered = renderSolid(() => (
      <CommandPalette open locale="en" commands={commands} isMac={false} onClose={onClose} />
    ));
    const dialog = rendered.container.querySelector("[role=dialog]") as HTMLElement;
    dialog.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
    expect(
      rendered.container.querySelector('[aria-selected="true"]')?.getAttribute("data-command-id"),
    ).toBe("export");
    dialog.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});
