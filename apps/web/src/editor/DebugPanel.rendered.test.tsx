import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { DebugPanel } from "./DebugPanel";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("DebugPanel simulation diagnostic", () => {
  it("shows the active backend and its honest limitations", () => {
    rendered = renderSolid(() => (
      <DebugPanel
        open
        stats={null}
        probes={[]}
        watches={[]}
        wave={[]}
        explanation={null}
        simulationDiagnostic={{ backend: "wasm", execution: "main", limitations: ["explain"] }}
        onToggleWatch={vi.fn()}
        onToggleBreakpoint={vi.fn()}
        onInspect={vi.fn()}
        onClearWave={vi.fn()}
        onExportVcd={vi.fn()}
        onClose={vi.fn()}
      />
    ));

    expect(rendered.container.querySelector("[data-simulation-diagnostic]")?.textContent).toContain(
      "wasm",
    );
    expect(rendered.container.querySelector("[data-simulation-diagnostic]")?.textContent).toContain(
      "main",
    );
    expect(rendered.container.querySelector("[data-simulation-diagnostic]")?.textContent).toContain(
      "no explain",
    );
    expect(rendered.container.querySelector("[data-waveform-panel]")).not.toBeNull();
  });

  it("shows structural ERC diagnostics", () => {
    rendered = renderSolid(() => (
      <DebugPanel
        open
        stats={null}
        probes={[]}
        watches={[]}
        wave={[]}
        explanation={null}
        ercIssues={[{ code: "floating-input", severity: "error", objectId: "out", pinId: "a" }]}
        onToggleWatch={vi.fn()}
        onToggleBreakpoint={vi.fn()}
        onInspect={vi.fn()}
        onClearWave={vi.fn()}
        onExportVcd={vi.fn()}
        onClose={vi.fn()}
      />
    ));
    expect(rendered.container.querySelector("[data-erc-panel]")?.textContent).toContain(
      "floating-input",
    );
  });
});
