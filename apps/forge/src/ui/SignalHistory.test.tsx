// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { editor, engine, loadProject } from "../state/editor";
import type { Part, Project } from "../model/types";
import { SignalHistory } from "./SignalHistory";

const host = document.createElement("div");
let root: ReturnType<typeof createRoot>;
afterEach(() => { act(() => root.unmount()); host.remove(); engine.explanation.stop(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
function mountHistory() {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true); document.body.append(host); root = createRoot(host);
  const gate: Part = { id: "gate", kind: "not", x: 10, y: 0, rot: 0, props: {} };
  const project: Project = { id: "history-ui", name: "History", main: "main", updatedAt: 0, circuits: {
    main: { id: "main", name: "Main", notes: [], parts: [{ id: "input", kind: "switch", x: 0, y: 0, rot: 0, props: {} }, gate],
      wires: [{ id: "wire", from: { part: "input", pin: "o" }, to: { part: "gate", pin: "i0" } }] },
  } };
  loadProject(project, { fit: false }); engine.reset(); engine.setInput("input", 0); editor.set({ locale: "en" });
  act(() => root.render(<SignalHistory part={gate} />));
  return { gate, project };
}
it("starts at the captured result, follows an actual input cause and keeps live state unchanged", () => {
  mountHistory();
  const details = host.querySelector("details")!;
  act(() => { details.open = true; details.dispatchEvent(new Event("toggle")); });
  expect(engine.explanation.enabled).toBe(true);
  const explain = () => [...host.querySelectorAll("button")].find((button) => /Explain latest change|Capture latest/.test(button.textContent!))!;
  expect(explain().disabled).toBe(true);
  act(() => engine.setInput("input", 1));
  expect(explain().disabled).toBe(false);
  const before = editor.get();
  act(() => explain().click());
  expect(host.textContent).toContain("Captured explanation");
  const capture = () => host.querySelector("[data-captured-evaluation]")!;
  expect(capture().getAttribute("data-captured-evaluation")).toBe("gate");
  expect(capture().textContent).toContain("1 → 0");
  const follow = () => host.querySelector<HTMLButtonElement>('button[aria-label="Follow input A"]')!;
  expect(follow()).not.toBeNull();
  act(() => follow().click());
  expect(capture().getAttribute("data-captured-evaluation")).toBe("input");
  expect(document.activeElement).toBe(host.querySelector("h5"));
  act(() => [...host.querySelectorAll("button")].find((button) => button.textContent === "Back to result")!.click());
  expect(capture().getAttribute("data-captured-evaluation")).toBe("gate");
  act(() => engine.setInput("input", 0));
  expect(capture().textContent).toContain("1 → 0");
  expect(engine.value(engine.netAt("gate", "o", "out"), 1).v).toBe(1);
  expect(editor.get().project).toBe(before.project);
  expect(editor.get().past).toBe(before.past);
  act(() => { engine.explanation.clear(); engine.notify(); });
  act(() => follow().click());
  expect(capture().getAttribute("data-captured-evaluation")).toBe("input");
  expect(engine.getInput("input")).toBe(0);
});

it("does no per-tick history searches while collapsed and retains the frozen result on reopening", () => {
  mountHistory();
  const search = vi.spyOn(engine.explanation, "latestWithin");
  engine.explanation.start();
  act(() => engine.setInput("input", 1));
  expect(search).not.toHaveBeenCalled();
  const details = host.querySelector("details")!;
  act(() => { details.open = true; details.dispatchEvent(new Event("toggle")); });
  act(() => [...host.querySelectorAll("button")].find((button) => button.textContent === "Explain latest change")!.click());
  expect(host.querySelector("[data-captured-evaluation]")?.getAttribute("data-captured-evaluation")).toBe("gate");
  act(() => { details.open = false; details.dispatchEvent(new Event("toggle")); });
  search.mockClear();
  act(() => { for (let i = 0; i < 12; i++) engine.setInput("input", i % 2); });
  expect(search).not.toHaveBeenCalled();
  act(() => { details.open = true; details.dispatchEvent(new Event("toggle")); });
  expect(host.querySelector("[data-captured-evaluation]")?.textContent).toContain("1 → 0");
});

it("disables finding a captured component after another project reuses its IDs", () => {
  const { project } = mountHistory();
  const details = host.querySelector("details")!;
  act(() => { details.open = true; details.dispatchEvent(new Event("toggle")); });
  act(() => engine.setInput("input", 1));
  act(() => [...host.querySelectorAll("button")].find((button) => button.textContent === "Explain latest change")!.click());
  act(() => loadProject({ ...structuredClone(project), id: "other-project" }, { fit: false }));
  const locate = [...host.querySelectorAll("button")].find((button) => button.textContent === "Find this component")!;
  expect(locate.disabled).toBe(true);
  expect(locate.title).toContain("unavailable");
  const before = editor.get();
  act(() => locate.click());
  expect(editor.get()).toBe(before);
});

it("keeps a stopped recording and frozen capture when recording details are toggled", () => {
  mountHistory();
  const details = host.querySelector("details")!;
  act(() => { details.open = true; details.dispatchEvent(new Event("toggle")); });
  act(() => engine.setInput("input", 1));
  act(() => [...host.querySelectorAll("button")].find((button) => button.textContent === "Explain latest change")!.click());
  act(() => [...host.querySelectorAll("button")].find((button) => button.textContent === "Stop recording")!.click());
  const recorded = engine.explanation.events.map((event) => event.id);
  const capture = host.querySelector("[data-captured-evaluation]")!.textContent;
  const metadata = host.querySelector<HTMLDetailsElement>(".cs-signal-history-metadata")!;
  act(() => { metadata.open = true; metadata.dispatchEvent(new Event("toggle")); });
  expect(engine.explanation.enabled).toBe(false);
  expect(engine.explanation.events.map((event) => event.id)).toEqual(recorded);
  expect(host.querySelector("[data-captured-evaluation]")!.textContent).toBe(capture);
});

it("scrubs captured causes without changing live inputs or moving focus off the slider", () => {
  mountHistory();
  const details = host.querySelector("details")!;
  act(() => { details.open = true; details.dispatchEvent(new Event("toggle")); });
  act(() => engine.setInput("input", 1));
  act(() => [...host.querySelectorAll("button")].find(button => button.textContent === "Explain latest change")!.click());
  const slider = host.querySelector<HTMLInputElement>('input[type="range"]')!;
  expect(Number(slider.max)).toBeGreaterThan(0);
  const before = editor.get();
  slider.focus();
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(slider, "0");
    slider.dispatchEvent(new Event("input", { bubbles: true }));
    slider.dispatchEvent(new Event("change", { bubbles: true }));
  });
  expect(host.querySelector("[data-captured-evaluation]")!.getAttribute("data-captured-evaluation")).toBe("input");
  expect(document.activeElement).toBe(slider);
  expect(editor.get()).toBe(before);
});
