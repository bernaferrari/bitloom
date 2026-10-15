// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { blueprintFor } from "../game/blueprints";
import { readFactory, resetFactory } from "../game/factory";
import { ORDERS, readHub, writeHub } from "../game/hub";
import { editor, loadProject } from "../state/editor";
import { saveProgress } from "../state/storage";
import {
  HubPanel,
  buildBlueprint,
  checkCurrentProductionLine,
  currentOrder,
  hubLanes,
  productionCheckStore,
  syncHubParts,
} from "./Hub";
import { completeStore } from "./OrderComplete";
import { OrderHud } from "./game/OrderHud";

let root: Root | null;
let host: HTMLDivElement;

function setupOrder(id: "copy" | "add4") {
  const index = ORDERS.findIndex((order) => order.id === id);
  writeHub({ completed: ORDERS.slice(0, index).map((order) => order.id), delivered: {}, total: 0 });
  saveProgress(id === "copy" ? "wire" : "adder4", {
    best: 0,
    solvedAt: 1,
    main: "main",
    circuits: {},
  });
  loadProject(
    {
      id: "workshop-test",
      name: "Workshop",
      workshop: true,
      main: "main",
      circuits: { main: { id: "main", name: "Workshop", parts: [], wires: [], notes: [] } },
      updatedAt: 0,
    },
    { fit: false },
  );
  editor.set({ running: true, sound: false, locale: "en" });
  const order = currentOrder()!;
  expect(order.id).toBe(id);
  const lanes = hubLanes();
  syncHubParts(order, lanes);
  const blueprint = blueprintFor(order, editor.get().project, new Set(["add"]))!;
  buildBlueprint(order, lanes, blueprint, [0]);
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
  act(() =>
    root!.render(
      <>
        <OrderHud dockOpen={false} onToggleDock={() => {}} />
        <div hidden>
          <HubPanel />
        </div>
      </>,
    ),
  );
  return order;
}

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.useFakeTimers();
  localStorage.clear();
  resetFactory();
  writeHub({ completed: [], delivered: {}, total: 0 });
  productionCheckStore.set({ request: null, busy: false });
  completeStore.set({ current: null });
  root = null;
});

afterEach(() => {
  if (root) act(() => root!.unmount());
  host?.remove();
  editor.set({ running: false });
  completeStore.set({ current: null });
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("Workshop progress controls", () => {
  it("makes reference comparisons opt-in and preserves personal records without rating the design", () => {
    localStorage.setItem(
      "forge:hub:records",
      JSON.stringify({ add4: { gatesPerLane: 99, critical: 9, lanes: 1, at: 1 } }),
    );
    setupOrder("add4");
    act(() => vi.advanceTimersByTime(2200));

    const design = host.querySelector(".hub-design")!;
    expect(design.textContent).toContain("Your design");
    expect(design.textContent).toContain("Best: 99 gates/lane · 9 delays");
    expect(design.querySelector(".good, .meh")).toBeNull();
    const reference = design.querySelector("details")!;
    expect(reference.open).toBe(false);
    expect(reference.querySelector("summary")!.textContent).toBe("Explore design choices");
    expect(reference.textContent).toContain("One reference design");
    expect(reference.textContent).toContain("Your design already works.");
    expect(reference.textContent).not.toMatch(/★|Perfect|par |beat|worse/i);
  });

  it("counts the running ordinary line below its optional target and keeps challenge copy neutral", () => {
    const order = setupOrder("add4");
    act(() => vi.advanceTimersByTime(2200));
    expect(readHub().delivered.add4).toBeGreaterThan(0);
    expect(readHub().delivered.add4).toBeLessThan(order.amount);
    expect(readHub().completed).not.toContain("add4");
    expect(host.textContent).toContain("Correct deliveries count at any speed.");
    expect(host.textContent).toContain("Explore 6 items/s in a copy.");
    expect(host.textContent).not.toContain("Too slow");
    expect(host.textContent).not.toContain("{n}");
  });

  it("lets the compact shared command complete the concept before the stock quota without fabricating deliveries", () => {
    setupOrder("copy");
    expect(readHub().total).toBe(0);
    const check = host.querySelector<HTMLButtonElement>(".cs-order-check")!;
    expect(check).not.toBeNull();
    expect(check.disabled).toBe(false);
    expect(check.getAttribute("aria-label")).toBe("Check production line");
    act(() => check.click());
    expect(productionCheckStore.get().busy).toBe(true);
    act(() => vi.advanceTimersByTime(1));
    expect(readHub().completed).toContain("copy");
    expect(readHub().delivered.copy ?? 0).toBe(0);
    expect(readHub().total).toBe(0);
    expect(readFactory().lines.copy).toBeGreaterThan(0);
    expect(completeStore.get().current).toMatchObject({ orderId: "copy", workingLanes: [0] });
    expect(completeStore.get().current!.project!.circuits.main!.wires).toHaveLength(1);
    expect(productionCheckStore.get().busy).toBe(false);
  });

  it("cancels a queued check when its source is edited before validation", () => {
    setupOrder("copy");
    act(() => {
      checkCurrentProductionLine();
    });
    act(() => {
      const state = editor.get();
      editor.set({
        project: {
          ...state.project,
          circuits: {
            ...state.project.circuits,
            main: { ...state.project.circuits.main!, wires: [] },
          },
        },
      });
    });
    act(() => vi.advanceTimersByTime(1));
    expect(readHub().completed).not.toContain("copy");
    expect(completeStore.get().current).toBeNull();
    expect(productionCheckStore.get().busy).toBe(false);
  });
});
