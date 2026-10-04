import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { WaveformPanel } from "./WaveformPanel";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("WaveformPanel", () => {
  it("distinguishes unrecorded signals from unknown logic and preserves nonbinary values", () => {
    rendered = renderSolid(() => (
      <WaveformPanel
        locale="en"
        wave={[
          { t: 0, values: { state: "idle bus" } },
          { t: 5, values: { state: "10XZ0011", late: "X" } },
        ]}
        signals={[
          { node: "state", name: "STATE" },
          { node: "late", name: "LATE" },
        ]}
        onClear={vi.fn()}
        onExportVcd={vi.fn()}
      />
    ));
    expect(rendered.container.textContent).toContain("idle bus");
    expect(
      rendered.container.querySelector('[data-wave-value="—"]')?.getAttribute("aria-label"),
    ).toBe("LATE @ 0 = Not recorded in this sample");
    expect(rendered.container.querySelectorAll('[data-wave-value="X"]')).toHaveLength(1);
    expect(rendered.container.querySelector('[data-wave-value="10XZ0011"]')?.textContent).toBe(
      "10XZ0011",
    );
  });

  it("discloses the limited display window while keeping export available", () => {
    const onExportVcd = vi.fn();
    const signals = Array.from({ length: 12 }, (_, index) => ({
      node: `n${index}`,
      name: `Signal ${index}`,
    }));
    const wave = Array.from({ length: 30 }, (_, t) => ({
      t,
      values: Object.fromEntries(signals.map(({ node }) => [node, "1"])),
    }));
    rendered = renderSolid(() => (
      <WaveformPanel
        locale="en"
        wave={wave}
        signals={signals}
        onClear={vi.fn()}
        onExportVcd={onExportVcd}
      />
    ));
    expect(rendered.container.querySelector("[data-wave-summary]")?.textContent).toBe(
      "Showing 24 of 30 samples · 10 of 12 signals",
    );
    expect(rendered.container.querySelectorAll("tbody tr")).toHaveLength(10);
    expect(rendered.container.querySelectorAll('thead th[scope="col"]')).toHaveLength(25);
    const exportButton = rendered.container.querySelector("button") as HTMLButtonElement;
    expect(exportButton.disabled).toBe(false);
    exportButton.click();
    expect(onExportVcd).toHaveBeenCalledOnce();
  });

  it("teaches how to record signals and disables actions with no history", () => {
    const onClear = vi.fn();
    const onExportVcd = vi.fn();
    rendered = renderSolid(() => (
      <WaveformPanel
        locale="en"
        wave={[]}
        signals={[]}
        onClear={onClear}
        onExportVcd={onExportVcd}
      />
    ));
    expect(rendered.container.textContent).toContain(
      "Run or step the circuit to record signal history.",
    );
    for (const button of rendered.container.querySelectorAll("button")) {
      expect(button.disabled).toBe(true);
      button.click();
    }
    expect(onClear).not.toHaveBeenCalled();
    expect(onExportVcd).not.toHaveBeenCalled();
  });

  it("renders scalar and packed samples and exposes real commands", () => {
    const onClear = vi.fn();
    const onExportVcd = vi.fn();
    rendered = renderSolid(() => (
      <WaveformPanel
        locale="en"
        wave={[
          { t: 0, values: { ready: "0", data: "10100101" } },
          { t: 5, values: { ready: "1", data: "10100110" } },
        ]}
        signals={[
          { node: "ready", name: "READY" },
          { node: "data", name: "DATA[7:0]" },
        ]}
        onClear={onClear}
        onExportVcd={onExportVcd}
      />
    ));
    expect(rendered.container.textContent).toContain("0xA5");
    expect(rendered.container.textContent).toContain("0xA6");
    const buttons = rendered.container.querySelectorAll("button");
    (buttons[0] as HTMLButtonElement).click();
    (buttons[1] as HTMLButtonElement).click();
    expect(onExportVcd).toHaveBeenCalledOnce();
    expect(onClear).toHaveBeenCalledOnce();
  });
});
