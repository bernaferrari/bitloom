// @vitest-environment jsdom
import { act, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { isCommandKey, useNameField } from "./freshField";
import { useModalDialog } from "./useModalDialog";

let host: HTMLDivElement, root: ReturnType<typeof createRoot>;
const commits: string[] = [];
const boardKeys: string[] = [];

function NameField({ grab }: { grab: boolean }) {
  const field = useNameField("Sum + Carry", (name) => commits.push(name));
  const { grab: take } = field;
  useEffect(() => {
    if (grab) take();
  }, [grab, take]);
  return <input ref={field.ref} defaultValue="Sum + Carry" aria-label="Chip name" {...field.props} />;
}

function Sheet() {
  const [open, setOpen] = useState(false);
  const modal = useModalDialog(open, () => setOpen(false));
  return (
    <>
      <input aria-label="Name" />
      <button type="button" onClick={() => setOpen(true)}>Shortcuts</button>
      <dialog ref={modal} tabIndex={-1}>
        <button type="button" data-modal-autofocus onClick={() => setOpen(false)}>Close</button>
      </dialog>
    </>
  );
}

const key = (target: Element, init: KeyboardEventInit) => {
  const event = new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init });
  act(() => {
    target.dispatchEvent(event);
  });
  return event;
};
const field = () => host.querySelector<HTMLInputElement>("input")!;
const record = (e: KeyboardEvent) => {
  if (e.target === document.body) boardKeys.push(`${e.metaKey ? "⌘" : ""}${e.key}`);
};

beforeAll(() => {
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", { configurable: true, value(this: HTMLDialogElement) { this.open = true; } });
  Object.defineProperty(HTMLDialogElement.prototype, "close", { configurable: true, value(this: HTMLDialogElement) { this.open = false; } });
});
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  commits.length = 0;
  boardKeys.length = 0;
  window.addEventListener("keydown", record);
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(async () => {
  window.removeEventListener("keydown", record);
  await act(async () => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});

describe("a chip name field that took the keyboard after ⌘G", () => {
  it("tells command keys from text", () => {
    const k = (key: string, mod = {}) => isCommandKey({ key, metaKey: false, ctrlKey: false, isComposing: false, ...mod });
    expect(k("a")).toBe(false);
    expect(k("4")).toBe(false);
    expect(k(" ")).toBe(false);
    expect(k("Backspace")).toBe(false);
    expect(k("?")).toBe(true);
    expect(k("Escape")).toBe(true);
    expect(k("F2")).toBe(true);
    expect(k("z", { metaKey: true })).toBe(true);
    expect(k("Meta", { metaKey: true })).toBe(false);
    expect(k("?", { isComposing: true })).toBe(false);
  });

  it("hands an untouched field's first shortcut to the board, and lets go of the keyboard", () => {
    act(() => root.render(<NameField grab />));
    expect(document.activeElement).toBe(field());
    const event = key(field(), { key: "?" });
    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).not.toBe(field());
    expect(field().value).toBe("Sum + Carry");
    expect(boardKeys).toEqual(["?"]);
    expect(commits).toEqual([]);
  });

  it("forwards ⌘Z the same way, so undo after ⌘G undoes the chip", () => {
    act(() => root.render(<NameField grab />));
    key(field(), { key: "z", metaKey: true });
    expect(boardKeys).toEqual(["⌘z"]);
    expect(document.activeElement).not.toBe(field());
  });

  it("keeps typed text as a name: Enter commits and lets go, then shortcuts reach the board", () => {
    act(() => root.render(<NameField grab />));
    act(() => {
      field().value = "Full adder";
      field().dispatchEvent(new Event("input", { bubbles: true }));
    });
    // Once typed in, ? is just a character.
    const question = key(field(), { key: "?" });
    expect(question.defaultPrevented).toBe(false);
    expect(boardKeys).toEqual([]);
    key(field(), { key: "Enter" });
    expect(document.activeElement).not.toBe(field());
    expect(commits).toEqual(["Full adder"]);
  });

  it("Esc puts the original name back and lets go without renaming", () => {
    act(() => root.render(<NameField grab />));
    act(() => {
      field().value = "Oops";
      field().dispatchEvent(new Event("input", { bubbles: true }));
    });
    key(field(), { key: "Escape" });
    expect(field().value).toBe("Sum + Carry");
    expect(document.activeElement).not.toBe(field());
    expect(commits).toEqual([]);
    expect(boardKeys).toEqual([]);
  });

  it("a press on the board lets go of the field", () => {
    act(() => root.render(<NameField grab />));
    act(() => {
      document.body.dispatchEvent(new Event("pointerdown", { bubbles: true }));
    });
    expect(document.activeElement).not.toBe(field());
  });
});

describe("closing a dialog", () => {
  it("never hands the keyboard back to a text field that did not open it", async () => {
    act(() => root.render(<Sheet />));
    const name = host.querySelector<HTMLInputElement>("input")!;
    name.focus();
    // Safari keeps focus in the field when a button is clicked.
    act(() => host.querySelector<HTMLButtonElement>("button")!.click());
    expect(host.querySelector("dialog")!.open).toBe(true);
    act(() => host.querySelector<HTMLButtonElement>("dialog button")!.click());
    await act(async () => {
      await Promise.resolve();
    });
    expect(document.activeElement).not.toBe(name);
  });

  it("still returns the keyboard to the button that opened it", async () => {
    act(() => root.render(<Sheet />));
    const opener = host.querySelectorAll<HTMLButtonElement>("button")[0]!;
    opener.focus();
    act(() => opener.click());
    act(() => host.querySelector<HTMLButtonElement>("dialog button")!.click());
    await act(async () => {
      await Promise.resolve();
    });
    expect(document.activeElement).toBe(opener);
  });
});
