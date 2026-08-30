import { afterEach, describe, expect, it, vi } from "vitest";
import { createSignal } from "solid-js";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { AccessibleModal } from "./AccessibleModal";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("AccessibleModal", () => {
  it("contains focus, closes on Escape, inerts the background, and restores the opener", async () => {
    let background: HTMLDivElement | undefined;
    const onDismiss = vi.fn();
    rendered = renderSolid(() => {
      const [open, setOpen] = createSignal(false);
      return (
        <>
          <div ref={background}>
            <button type="button" data-opener onClick={() => setOpen(true)}>
              Open
            </button>
          </div>
          <AccessibleModal
            open={open()}
            label="First run"
            inertTarget={() => background}
            onDismiss={() => {
              onDismiss();
              setOpen(false);
            }}
          >
            <button type="button" data-first>
              First
            </button>
            <button type="button" data-last>
              Last
            </button>
          </AccessibleModal>
        </>
      );
    });

    const opener = rendered.container.querySelector("[data-opener]") as HTMLButtonElement;
    opener.focus();
    opener.click();
    await Promise.resolve();

    const dialog = document.querySelector("[data-accessible-modal]") as HTMLElement;
    const first = document.querySelector("[data-first]") as HTMLButtonElement;
    const last = document.querySelector("[data-last]") as HTMLButtonElement;
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(background?.inert).toBe(true);
    expect(background?.getAttribute("aria-hidden")).toBe("true");
    expect(document.activeElement).toBe(first);

    last.focus();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
    expect(document.activeElement).toBe(first);
    first.focus();
    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Tab", shiftKey: true, bubbles: true }),
    );
    expect(document.activeElement).toBe(last);

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await Promise.resolve();
    await Promise.resolve();

    expect(onDismiss).toHaveBeenCalledOnce();
    expect(document.querySelector("[data-accessible-modal]")).toBeNull();
    expect(background?.inert).toBe(false);
    expect(background?.hasAttribute("aria-hidden")).toBe(false);
    expect(document.activeElement).toBe(opener);
  });
});
