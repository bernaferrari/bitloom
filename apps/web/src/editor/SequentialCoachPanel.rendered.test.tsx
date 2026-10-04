import { afterEach, describe, expect, it, vi } from "vitest";
import { createSignal } from "solid-js";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { SequentialCoachPanel } from "./SequentialCoachPanel";
import { sequentialScoreControls } from "./sequentialScoreControlsModel";
import { applyStepClockEdge } from "./studioFoundryActions";
import { JsEngine, netlistFromCircuit, type Logic } from "@signal-foundry/simulator-js";
import { scoreMachineCircuit } from "../lib/testing/scoreMachineCircuit";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("SequentialCoachPanel", () => {
  it("cannot resume a paused rising edge while real simulation preparation is pending", async () => {
    const circuit = scoreMachineCircuit("controls");
    const netlist = netlistFromCircuit(circuit.components, circuit.wires);
    const engine = new JsEngine(netlist);
    const id = (label: string) =>
      String(circuit.components.find((part) => part.label === label)!.id);
    const drives: Record<string, Logic> = { [id("CLK")]: "0", [id("EN")]: "1", [id("RESET")]: "0" };
    const [values, setValues] = createSignal<Record<string, string>>({});
    const simulate = () => {
      for (const [input, value] of Object.entries(drives)) engine.setInput(input, value);
      engine.settle();
      setValues(
        Object.fromEntries(
          ["Q0", "Q1", "Q2", "Q3"].map((label) => [
            label,
            engine.get(netlist.gates.find((gate) => gate.id === id(label))!.output),
          ]),
        ),
      );
    };
    simulate();
    drives[id("CLK")] = "1";
    simulate();
    drives[id("EN")] = "0";
    drives[id("CLK")] = "0";
    simulate();
    const [pending, setPending] = createSignal(false);
    const [controlDrives, setControlDrives] = createSignal({ ...drives });
    const preparation = Promise.withResolvers<void>();
    let stepping: Promise<void> | undefined;
    rendered = renderSolid(() => (
      <SequentialCoachPanel
        locale="en"
        visible
        level="ok"
        labelsRequired
        edges={[]}
        timing={null}
        values={values()}
        clockStepPending={pending()}
        scoreControls={sequentialScoreControls(
          "sf.score-controls",
          circuit.components,
          controlDrives(),
          (componentId) => {
            drives[componentId] = drives[componentId] === "1" ? "0" : "1";
            setControlDrives({ ...drives });
            simulate();
          },
        )}
        onOpenSupport={vi.fn()}
        onAddClock={vi.fn()}
        onDistributeClock={vi.fn()}
        onTick={vi.fn()}
        onStepEdge={() => {
          setPending(true);
          stepping = applyStepClockEdge({
            locale: "en",
            clockPhase: drives[id("CLK")]!,
            simRunning: true,
            setSimRunning: vi.fn(),
            runSim: async () => {
              await preparation.promise;
              simulate();
            },
            sample: values,
            setClockPhase: (phase) => {
              drives[id("CLK")] = phase === "1" ? "1" : "0";
            },
            edgeWave: () => [],
            setEdgeWave: vi.fn(),
            setStatus: vi.fn(),
          }).finally(() => setPending(false));
        }}
      />
    ));
    const count = rendered.container.querySelector("[data-sequential-output-decimal]")!;
    const enable = rendered.container.querySelector("[data-score-enable]") as HTMLButtonElement;
    (rendered.container.querySelector("[data-seq-edge-step]") as HTMLButtonElement).click();
    expect(count.textContent).toBe("1");
    expect(enable.disabled).toBe(true);
    enable.click();
    preparation.resolve();
    await stepping;
    expect(drives[id("CLK")]).toBe("1");
    expect(drives[id("EN")]).toBe("0");
    expect(count.textContent).toBe("1");
    expect(enable.disabled).toBe(false);
    enable.click();
    expect(drives[id("EN")]).toBe("1");
    expect(count.textContent).toBe("1");
  });

  it("blocks clock, enable, reset and trace changes while an edge is settling", () => {
    const toggle = vi.fn();
    const onStepEdge = vi.fn();
    const onTick = vi.fn();
    const [pending, setPending] = createSignal(true);
    const parts = [
      { id: "en", typeId: "C-INPUT", label: "EN" },
      { id: "reset", typeId: "C-INPUT", label: "RESET" },
    ];
    rendered = renderSolid(() => (
      <SequentialCoachPanel
        locale="en"
        visible
        level="ok"
        labelsRequired
        edges={[]}
        timing={null}
        {...{ clockStepPending: pending() }}
        scoreControls={sequentialScoreControls(
          "sf.score-controls",
          parts,
          { en: "0", reset: "0" },
          toggle,
        )}
        onOpenSupport={vi.fn()}
        onAddClock={vi.fn()}
        onDistributeClock={vi.fn()}
        onStepEdge={onStepEdge}
        onTick={onTick}
      />
    ));
    const selectors = [
      "[data-score-enable]",
      "[data-score-reset]",
      "[data-seq-edge-step]",
      "[data-edge-wave-data-tick]",
    ];
    expect(rendered.container.querySelector("[data-seq-coach]")?.getAttribute("aria-busy")).toBe(
      "true",
    );
    for (const selector of selectors) {
      const button = rendered.container.querySelector(selector) as HTMLButtonElement;
      expect(button.disabled).toBe(true);
      button.click();
    }
    expect(toggle).not.toHaveBeenCalled();
    expect(onStepEdge).not.toHaveBeenCalled();
    expect(onTick).not.toHaveBeenCalled();
    setPending(false);
    expect(rendered.container.querySelector("[data-seq-coach]")?.getAttribute("aria-busy")).toBe(
      "false",
    );
    for (const selector of selectors)
      expect((rendered.container.querySelector(selector) as HTMLButtonElement).disabled).toBe(
        false,
      );
    (rendered.container.querySelector("[data-score-enable]") as HTMLButtonElement).click();
    expect(toggle).toHaveBeenCalledWith("en");
  });

  it("shows live EN/reset states and forwards real input toggles without changing the clock", () => {
    const toggle = vi.fn();
    const onStepEdge = vi.fn();
    const [drives, setDrives] = createSignal<Record<string, string>>({ en: "0", reset: "0" });
    const parts = [
      { id: "en", typeId: "C-INPUT", label: "EN" },
      { id: "reset", typeId: "C-INPUT", label: "RESET" },
    ];
    rendered = renderSolid(() => (
      <SequentialCoachPanel
        locale="en"
        visible
        level="ok"
        labelsRequired
        edges={[]}
        timing={null}
        scoreControls={sequentialScoreControls("sf.score-controls", parts, drives(), (id) => {
          toggle(id);
          setDrives({ ...drives(), [id]: drives()[id] === "1" ? "0" : "1" });
        })}
        onOpenSupport={vi.fn()}
        onAddClock={vi.fn()}
        onDistributeClock={vi.fn()}
        onStepEdge={onStepEdge}
        onTick={vi.fn()}
      />
    ));
    const enable = rendered.container.querySelector("[data-score-enable]") as HTMLButtonElement;
    const reset = rendered.container.querySelector("[data-score-reset]") as HTMLButtonElement;
    expect(enable.textContent).toContain("Resume score");
    expect(enable.getAttribute("aria-pressed")).toBe("false");
    enable.click();
    expect(toggle).toHaveBeenLastCalledWith("en");
    expect(enable.textContent).toContain("Pause score");
    expect(enable.getAttribute("aria-pressed")).toBe("true");
    reset.click();
    expect(toggle).toHaveBeenLastCalledWith("reset");
    expect(reset.textContent).toContain("Release reset");
    expect(reset.getAttribute("aria-pressed")).toBe("true");
    expect(rendered.container.textContent).toContain("next rising clock edge");
    expect(onStepEdge).not.toHaveBeenCalled();
  });
  it("keeps missing control sockets disabled and explains the label requirement", () => {
    rendered = renderSolid(() => (
      <SequentialCoachPanel
        locale="pt-BR"
        visible
        level="ok"
        labelsRequired
        edges={[]}
        timing={null}
        scoreControls={sequentialScoreControls("sf.score-controls", [], {}, vi.fn())}
        onOpenSupport={vi.fn()}
        onAddClock={vi.fn()}
        onDistributeClock={vi.fn()}
        onStepEdge={vi.fn()}
        onTick={vi.fn()}
      />
    ));
    expect(
      (rendered.container.querySelector("[data-score-enable]") as HTMLButtonElement).disabled,
    ).toBe(true);
    expect(
      (rendered.container.querySelector("[data-score-reset]") as HTMLButtonElement).disabled,
    ).toBe(true);
    expect(rendered.container.textContent).toContain("EN e RESET");
    expect(rendered.container.textContent).toContain("Retomar pontuação");
  });
  it("renders timing evidence and routes edge controls", () => {
    const onStepEdge = vi.fn();
    const onTick = vi.fn();
    const onOpenSupport = vi.fn();
    const onAddClock = vi.fn();
    const onDistributeClock = vi.fn();
    rendered = renderSolid(() => (
      <SequentialCoachPanel
        locale="en"
        visible
        level={2}
        labelsRequired
        edges={["↑", "↓"]}
        timing={{
          blurb: "Q changes after the edge",
          chips: [{ id: "setup", label: "Setup", ok: true }],
        }}
        onOpenSupport={onOpenSupport}
        onAddClock={onAddClock}
        onDistributeClock={onDistributeClock}
        onStepEdge={onStepEdge}
        onTick={onTick}
      />
    ));
    expect(
      rendered.container
        .querySelector('[data-timing-chip="setup"]')
        ?.getAttribute("data-timing-chip-ok"),
    ).toBe("1");
    const setup = rendered.container.querySelector("[data-seq-setup]") as HTMLDetailsElement;
    expect(setup.open).toBe(false);
    const step = rendered.container.querySelector("[data-seq-edge-step]") as HTMLButtonElement;
    expect(step.textContent).toBe("Step clock");
    expect(step.closest("details")).toBeNull();
    expect(rendered.container.querySelector("[data-timing-blurb]")?.closest("details")).toBe(
      setup,
    );
    expect(rendered.container.querySelector("[data-seq-edge-tip]")?.closest("details")).toBe(
      setup,
    );
    const restart = rendered.container.querySelector(
      "[data-edge-wave-data-tick]",
    ) as HTMLButtonElement;
    expect(restart.textContent).toBe("Start new trace");
    expect(restart.title).toContain("without changing the clock");
    (setup.querySelector("summary") as HTMLElement).click();
    expect(setup.open).toBe(true);
    (setup.querySelector("[data-seq-add-clock]") as HTMLButtonElement).click();
    (setup.querySelector("[data-seq-clock-tree]") as HTMLButtonElement).click();
    expect(onAddClock).toHaveBeenCalledOnce();
    expect(onDistributeClock).toHaveBeenCalledOnce();
    (rendered.container.querySelector("[data-seq-edge-step]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-edge-wave-data-tick]") as HTMLButtonElement).click();
    (
      rendered.container.querySelector("[data-seq-edge-tip-support-faq]") as HTMLButtonElement
    ).click();
    expect(onStepEdge).toHaveBeenCalledOnce();
    expect(onTick).toHaveBeenCalledOnce();
    expect(onOpenSupport).toHaveBeenCalledWith("testStructure");
  });

  it("dismisses teaching help with Escape and restores visible focus while keeping live controls", () => {
    const onStepEdge = vi.fn();
    rendered = renderSolid(() => (
      <SequentialCoachPanel
        locale="en"
        visible
        level="ok"
        labelsRequired
        edges={["↑", "↓"]}
        timing={null}
        onOpenSupport={vi.fn()}
        onAddClock={vi.fn()}
        onDistributeClock={vi.fn()}
        onTick={vi.fn()}
        onStepEdge={onStepEdge}
      />
    ));
    const help = rendered.container.querySelector<HTMLDetailsElement>("[data-seq-setup]")!;
    help.open = true;
    const restart = help.querySelector<HTMLButtonElement>("[data-edge-wave-data-tick]")!;
    restart.focus();
    restart.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
    );
    expect(help.open).toBe(false);
    expect(document.activeElement).toBe(help.querySelector("summary"));
    const step = rendered.container.querySelector<HTMLButtonElement>("[data-seq-edge-step]")!;
    step.click();
    expect(onStepEdge).toHaveBeenCalledOnce();
    help.open = true;
    restart.focus();
    document.body.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    expect(help.open).toBe(false);
    expect(document.activeElement).toBe(help.querySelector("summary"));
  });
});
