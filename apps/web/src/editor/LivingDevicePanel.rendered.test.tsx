import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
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
