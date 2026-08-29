import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { WaveformPanel } from "./WaveformPanel";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("WaveformPanel", () => {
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
