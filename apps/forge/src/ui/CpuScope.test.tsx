// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { cpuDemo } from "../game/cpuDemo";
import { CpuScope } from "./CpuScope";

it("reveals only sampled cycles and strobes OUTEN even when OUT writes zero", () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const host = document.createElement("div");
  const root = createRoot(host);
  const frames = cpuDemo({}, 32).frames;
  const step = vi.fn();
  const render = (index: number) =>
    act(() => root.render(<CpuScope frames={frames} index={index} step={step} locale="pt" />));
  const path = (name: string) => host.querySelector(`[data-trace="${name}"]`)?.getAttribute("d");
  try {
    render(0);
    expect(path("R0[5]")).toBe("M0 44H1");
    expect(path("OUTEN")).toBe("M0 176H1");
    render(7);
    expect(frames[7]?.output).toBe(0);
    expect(path("R0[7]")).toBe("M0 16H1V16H2V16H3V16H4V4H5V4H6V16H7V16H8");
    expect(path("OUTEN")).toBe("M0 176H1V164H2V176H3V164H4V176H5V164H6V176H7V164H8");
    const chart = host.querySelector('[role="slider"]')!;
    expect(chart.getAttribute("aria-label")).toBe("Analisador lógico");
    for (const key of ["ArrowLeft", "Home", "ArrowRight"]) {
      chart.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
    }
    expect(step.mock.calls).toEqual([[6], [0]]);
  } finally {
    act(() => root.unmount());
    vi.unstubAllGlobals();
  }
});
