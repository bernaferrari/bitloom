import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { createSignal } from "solid-js";
import { demandProfile } from "../lib/demandDial";
import { evaluateDemandEconomy } from "../lib/demandEconomy";
import {
  LivingDevicePanel,
  type DeviceDemandModel,
  type LivingDeviceModel,
} from "./LivingDevicePanel";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

const demand: DeviceDemandModel = {
  level: 2,
  tier: "matrix",
  resolution: 8,
  refreshHz: 60,
  colorBits: 1,
};
const device: LivingDeviceModel = {
  grid: 2,
  cells: [
    { lit: true, emitterId: "led-1" },
    { lit: false, emitterId: null },
  ],
  emitterCount: 1,
  socketsNeeded: 4,
  capacityOk: false,
  bottleneck: "emitters",
  capacity: 2,
  capacityNeed: 4,
  flowing: false,
  measuredPixelHz: 120,
};

describe("LivingDevicePanel", () => {
  it("keeps an explicit workload Run available while the mission display is running", () => {
    const [variant, setVariant] = createSignal<"full" | "mission">("mission");
    const onRunSimulation = vi.fn();
    rendered = renderSolid(() => (
      <LivingDevicePanel
        locale="en"
        variant={variant()}
        demandLevel={2}
        demand={demand}
        device={device}
        simulationRunning
        demandSatisfied={false}
        guide={null}
        onRunSimulation={onRunSimulation}
        onEaseDemand={vi.fn()}
        onRaiseDemand={vi.fn()}
        onOpenSupport={vi.fn()}
      />
    ));
    const run = rendered.container.querySelector<HTMLButtonElement>("[data-living-run]")!;
    expect(run.textContent).toBe("Run simulation");
    expect(run.hasAttribute("data-living-sim-off")).toBe(false);
    expect(onRunSimulation).not.toHaveBeenCalled();
    run.click();
    expect(onRunSimulation).toHaveBeenCalledOnce();
    setVariant("full");
    expect(rendered.container.querySelector("[data-living-run]")).toBeNull();
  });

  it("shows the Play machine and explains missing, dark and unknown pixels", () => {
    rendered = renderSolid(() => (
      <LivingDevicePanel
        locale="en"
        variant="mission"
        demandLevel={1}
        demand={demandProfile(1)}
        device={{
          ...device,
          socketsNeeded: 4,
          cells: [
            { lit: true, emitterId: "a", value: "1" },
            { lit: false, emitterId: "b", value: "0" },
            { lit: false, emitterId: "c", value: "X" },
            { lit: false, emitterId: null },
          ],
        }}
        simulationRunning={false}
        demandSatisfied={false}
        guide={null}
        onRunSimulation={vi.fn()}
        onEaseDemand={vi.fn()}
        onRaiseDemand={vi.fn()}
        onOpenSupport={vi.fn()}
      />
    ));
    const matrix = rendered.container.querySelector("[data-living-matrix]");
    expect(matrix?.getAttribute("aria-label")).toContain("1 lit, 1 dark, 1 missing, 1 unknown");
    expect(matrix?.querySelector('[data-unknown="1"]')?.textContent).toBe("?");
    expect(rendered.container.textContent).toContain("Your display");
    expect(rendered.container.textContent).toContain("Paused");
  });

  it("updates the explanation when a shorter signal path meets the frame budget", async () => {
    const profile = demandProfile(5);
    const evidence = (latencyPs: number) =>
      evaluateDemandEconomy(profile, {
        accepted: 64,
        offered: 64,
        acceptedTransactions: Array.from({ length: 64 }, (_, i) => ({
          causalId: `p${i}`,
          latencyPs,
        })),
      });
    const [economy, setEconomy] = createSignal(evidence(600));
    rendered = renderSolid(() => (
      <LivingDevicePanel
        locale="en"
        variant="mission"
        demandLevel={5}
        demand={profile}
        device={{ ...device, economy: economy() }}
        simulationRunning
        demandSatisfied={economy().state === "flowing"}
        guide={null}
        onRunSimulation={vi.fn()}
        onEaseDemand={vi.fn()}
        onRaiseDemand={vi.fn()}
        onOpenSupport={vi.fn()}
      />
    ));
    expect(rendered.container.querySelector("[data-display-feedback]")?.textContent).toContain(
      "64 pixels missed the 250 ps budget",
    );
    setEconomy(evidence(200));
    await Promise.resolve();
    expect(rendered.container.querySelector("[data-display-feedback]")?.textContent).toContain(
      "Frame delivered",
    );
    expect(rendered.container.querySelector("[data-demand-order]")?.textContent).toContain("64/64");
  });
  it("routes simulation, demand, and support controls", () => {
    const onRunSimulation = vi.fn();
    const onRaiseDemand = vi.fn();
    const onOpenSupport = vi.fn();
    rendered = renderSolid(() => (
      <LivingDevicePanel
        locale="en"
        demandLevel={2}
        demand={demand}
        device={device}
        simulationRunning={false}
        demandSatisfied={false}
        guide={null}
        onRunSimulation={onRunSimulation}
        onEaseDemand={vi.fn()}
        onRaiseDemand={onRaiseDemand}
        onOpenSupport={onOpenSupport}
      />
    ));

    expect(rendered.container.querySelectorAll("[data-living-cell]")).toHaveLength(2);
    (rendered.container.querySelector("[data-living-run]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-demand-raise]") as HTMLButtonElement).click();
    (
      rendered.container.querySelector("[data-living-device-support-faq]") as HTMLButtonElement
    ).click();
    expect(onRunSimulation).toHaveBeenCalledOnce();
    expect(onRaiseDemand).toHaveBeenCalledOnce();
    expect(onOpenSupport).toHaveBeenCalledWith("factory");
  });

  it("shows the max-demand guide and disables further demand", () => {
    rendered = renderSolid(() => (
      <LivingDevicePanel
        locale="en"
        demandLevel={5}
        demand={{ ...demand, level: 5, tier: "computer" }}
        device={{ ...device, flowing: true, bottleneck: "none" }}
        simulationRunning
        demandSatisfied
        guide={{ kind: "capacity", goal: "Package a chip", blurb: "Reuse the design" }}
        onRunSimulation={vi.fn()}
        onEaseDemand={vi.fn()}
        onRaiseDemand={vi.fn()}
        onOpenSupport={vi.fn()}
      />
    ));
    expect(
      (rendered.container.querySelector("[data-demand-raise]") as HTMLButtonElement).disabled,
    ).toBe(true);
    expect(rendered.container.querySelector("[data-demand-max-tip]")).not.toBeNull();
    expect(rendered.container.querySelector("[data-living-guide]")?.textContent).toContain(
      "Package a chip",
    );
  });
});
