import { afterEach, expect, it, vi } from "vitest";
import { createSignal } from "solid-js";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { missionById } from "../lib/missions";
import { MissionPredLite } from "./MissionPredLite";
let rendered: RenderedSolid | undefined;
afterEach(() => rendered?.dispose());
it("starts with the stimulus and equal unselected choices, then saves the player's guess", () => {
  const [draft, setDraft] = createSignal<Record<string, "0" | "1">>({});
  const onLock = vi.fn();
  rendered = renderSolid(() => (
    <MissionPredLite
      locale="en"
      mission={missionById("sf.blink")!}
      predLocal={draft()}
      canLock={draft().Y !== undefined}
      locked={false}
      showLite
      showFull={false}
      showLocked={false}
      showFillHint
      onPredChange={setDraft}
      onLock={onLock}
    />
  ));
  const root = rendered.container;
  expect(root.querySelector("[data-pred-stimulus]")?.textContent).toContain("A=0");
  expect(root.querySelector("[data-pred-suggest]")).toBeNull();
  expect(root.querySelector("[data-pred-hint]")).toBeNull();
  const zero = root.querySelector<HTMLButtonElement>('button[aria-label="Y=0"]')!;
  const one = root.querySelector<HTMLButtonElement>('button[aria-label="Y=1"]')!;
  const lock = root.querySelector<HTMLButtonElement>("[data-pred-lock]")!;
  expect(zero.getAttribute("aria-pressed")).toBe("false");
  expect(one.getAttribute("aria-pressed")).toBe("false");
  expect(lock.disabled).toBe(true);
  expect(root.querySelector("details")?.open).toBe(false);
  zero.click();
  expect(zero.getAttribute("aria-pressed")).toBe("true");
  expect(one.getAttribute("aria-pressed")).toBe("false");
  lock.click();
  expect(onLock).toHaveBeenCalledWith({ Y: "0" });
});
