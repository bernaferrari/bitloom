import { afterEach, describe, expect, it, vi } from "vitest";
import { createSignal } from "solid-js";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { DebugPanel, type DebugPanelProps } from "./DebugPanel";
import { DebugErcList } from "./DebugErcList";
import type { ErcIssue } from "./diagnostics/erc";

let rendered: RenderedSolid | undefined;
let trigger: HTMLButtonElement | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
  trigger?.remove();
  trigger = undefined;
});

function panelProps(): DebugPanelProps {
  return {
    open: true,
    stats: null,
    probes: [],
    watches: [],
    wave: [],
    explanation: null,
    onToggleWatch: vi.fn(),
    onToggleBreakpoint: vi.fn(),
    onInspect: vi.fn(),
    onClearWave: vi.fn(),
    onExportVcd: vi.fn(),
    onClose: vi.fn(),
  };
}

describe("DebugPanel simulation diagnostic", () => {
  it("shows a useful first-run state and keeps watch and breakpoint state accessible", () => {
    const props = panelProps();
    const [probes, setProbes] = createSignal(props.probes);
    const [watches, setWatches] = createSignal<string[]>([]);
    const [breakpoints, setBreakpoints] = createSignal<string[]>([]);
    rendered = renderSolid(() => (
      <DebugPanel
        {...props}
        probes={probes()}
        watches={watches()}
        breakpoints={breakpoints()}
        onToggleWatch={(node) => setWatches(watches().includes(node) ? [] : [node])}
        onToggleBreakpoint={(node) => setBreakpoints(breakpoints().includes(node) ? [] : [node])}
      />
    ));
    expect(rendered.container.querySelector("[data-debug-signals-empty]")?.textContent).toContain(
      "Run or step",
    );
    setProbes([{ node: "data", name: "DATA[7:0]", val: "10XZ0011" }]);
    expect(rendered.container.querySelector("[data-debug-signals-empty]")).toBeNull();
    const watch = rendered.container.querySelector(
      '[data-debug-watch="data"]',
    ) as HTMLButtonElement;
    const breakpoint = rendered.container.querySelector(
      '[data-debug-breakpoint="data"]',
    ) as HTMLButtonElement;
    expect(watch.getAttribute("aria-label")).toContain("DATA[7:0]");
    expect(watch.getAttribute("aria-pressed")).toBe("false");
    watch.click();
    expect(watch.getAttribute("aria-pressed")).toBe("true");
    expect(watch.getAttribute("aria-label")).toContain("Stop watching");
    watch.click();
    expect(watch.getAttribute("aria-pressed")).toBe("false");
    expect(breakpoint.getAttribute("aria-label")).toContain("DATA[7:0]");
    breakpoint.click();
    expect(breakpoint.getAttribute("aria-pressed")).toBe("true");
    expect(breakpoint.getAttribute("aria-label")).toContain("Remove signal breakpoint");
  });

  it("allows locating diagnostics beyond the initial eight", () => {
    const issues: ErcIssue[] = Array.from({ length: 9 }, (_, index) => ({
      code: "floating-input",
      severity: "error",
      objectId: `output-${index}`,
      pinId: "a",
    }));
    const onLocateIssue = vi.fn();
    rendered = renderSolid(() => (
      <DebugErcList locale="en" issues={issues} onLocateIssue={onLocateIssue} />
    ));
    expect(rendered.container.querySelectorAll("li")).toHaveLength(8);
    const expand = rendered.container.querySelector("[data-erc-expand]") as HTMLButtonElement;
    expect(expand.textContent).toBe("Show all 9 diagnostics");
    expand.click();
    expect(expand.getAttribute("aria-expanded")).toBe("true");
    expect(rendered.container.querySelectorAll("li")).toHaveLength(9);
    const lastLocate = rendered.container.querySelector(
      'button[aria-label*="output-8.a"]',
    ) as HTMLButtonElement;
    lastLocate.click();
    expect(onLocateIssue).toHaveBeenCalledWith(issues[8]);
    expand.click();
    expect(rendered.container.querySelectorAll("li")).toHaveLength(8);
  });

  it("closes with Escape from a panel control and returns focus to its trigger", () => {
    trigger = document.createElement("button");
    trigger.textContent = "Open debugger";
    document.body.append(trigger);
    trigger.focus();
    const [open, setOpen] = createSignal(true);
    const onClose = vi.fn(() => setOpen(false));
    rendered = renderSolid(() => <DebugPanel {...panelProps()} open={open()} onClose={onClose} />);
    const close = rendered.container.querySelector("button") as HTMLButtonElement;
    close.focus();
    close.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
    );
    expect(onClose).toHaveBeenCalledOnce();
    expect(rendered.container.querySelector('[aria-labelledby="debug-panel-title"]')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it("explains unavailable tracing and keeps engine details in a disclosure", () => {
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
    const details = rendered.container.querySelector<HTMLDetailsElement>(
      "[data-simulation-diagnostic]",
    )!;
    expect(details.open).toBe(false);
    expect(details.querySelector("summary")?.textContent).toBe("Simulation details");
    expect(
      rendered.container.querySelector("[data-explanation-unavailable]")?.textContent,
    ).toContain("Values and waveforms remain available");
    details.querySelector("summary")!.click();
    expect(details.open).toBe(true);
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
