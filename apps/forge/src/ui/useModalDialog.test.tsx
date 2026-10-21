// @vitest-environment jsdom
import { act, useState } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeAll, beforeEach, expect, it, vi } from "vitest";
import { useModalDialog } from "./useModalDialog";

let host: HTMLDivElement, root: ReturnType<typeof createRoot>;
function Example() {
  const [open, setOpen] = useState(false);
  const modal = useModalDialog(open, () => setOpen(false));
  return <><button type="button" onClick={() => setOpen(true)}>Open</button><dialog ref={modal} tabIndex={-1}><input data-modal-autofocus aria-label="Search" /></dialog></>;
}
beforeAll(() => {
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", { configurable: true, value(this: HTMLDialogElement) { this.open = true; } });
  Object.defineProperty(HTMLDialogElement.prototype, "close", { configurable: true, value(this: HTMLDialogElement) { this.open = false; } });
});
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  host = document.createElement("div"); document.body.append(host); root = createRoot(host);
});
afterEach(async () => { await act(async () => root.unmount()); host.remove(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
it.each([false, true])("honors keyboard intent on a touch device without opening text input after a tap (%s)", (keyboard) => {
  act(() => root.render(<Example />));
  const opener = host.querySelector("button")!;
  opener.focus(); vi.spyOn(opener, "matches").mockImplementation((selector) => selector === ":focus-visible" && keyboard);
  act(() => opener.click());
  expect(document.activeElement).toBe(host.querySelector(keyboard ? "input" : "dialog"));
});
