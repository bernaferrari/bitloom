// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildHalfAdder } from "../game/examples";
import { commit, editor, engine, loadProject, undo } from "../state/editor";
import { LiveTable } from "./LiveTable";

let host: HTMLDivElement, root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  editor.set({ locale: "en", running: false });
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("interactive truth table", () => {
  it("enumerates separately, applies both inputs, and follows live changes", () => {
    const project = buildHalfAdder();
    const [a, b] = project.circuits[project.main]!.parts.filter((p) => p.kind === "switch");
    loadProject(project);
    engine.setInput(a!.id, 1);
    const version = engine.getVersion(),
      history = editor.get().past;
    act(() => root.render(<LiveTable />));
    expect(engine.getVersion()).toBe(version);
    const rows = [...host.querySelectorAll("tbody tr")];
    expect(rows.map((row) => row.textContent)).toEqual(["0000", "0110", "1010", "1101"]);
    const active = () =>
      host.querySelector('button[aria-current="true"]')?.getAttribute("aria-label");
    expect(active()).toBe("A 1, B 0, Sum 1, Carry 0");
    act(() => rows[1]!.querySelector("button")!.click());
    expect([engine.getInput(a!.id), engine.getInput(b!.id)]).toEqual([0, 1]);
    expect(editor.get().past).toBe(history);
    act(() => engine.setInput(a!.id, 1));
    expect(active()).toBe("A 1, B 1, Sum 0, Carry 1");
  });

  it("previews without editing, invalidates on input changes, and applies in one undo step", () => {
    const project = buildHalfAdder();
    const parts = project.circuits[project.main]!.parts;
    for (const p of parts) if (p.kind === "xor") p.kind = "or";
    loadProject(project);
    act(() => root.render(<LiveTable />));
    const rows = host.querySelectorAll<HTMLButtonElement>("tbody tr button");
    const action = (name: string) =>
      [...host.querySelectorAll("button")].find((b) => b.textContent === name)!;
    act(() => rows[3]!.click());
    const version = engine.getVersion();
    expect(host.querySelector("details[data-gate-suggestion]")?.hasAttribute("open")).toBe(false);
    act(() => host.querySelector<HTMLElement>("[data-gate-suggestion] summary")!.click());
    act(() => action("Try Sum = 0").click());
    expect(action("Apply OR → XOR")).toBeDefined();
    expect(editor.get().project).toBe(project);
    expect(engine.getVersion()).toBe(version);
    act(() => rows[1]!.click());
    expect(action("Apply OR → XOR")).toBeUndefined();
    act(() => rows[3]!.click());
    expect(host.querySelector("details[data-gate-suggestion]")?.hasAttribute("open")).toBe(false);
    act(() => host.querySelector<HTMLElement>("[data-gate-suggestion] summary")!.click());
    act(() => action("Try Sum = 0").click());
    act(() => action("Apply OR → XOR").click());
    expect(host.querySelector("tr[data-current]")?.textContent).toBe("1101");
    act(() => undo());
    expect(host.querySelector("tr[data-current]")?.textContent).toBe("1111");
  });

  it("plays each test case once and lets the keyboard take over without an edit", () => {
    vi.useFakeTimers();
    loadProject(buildHalfAdder());
    const history = editor.get().past;
    act(() => root.render(<LiveTable />));
    const trace = host.querySelector<HTMLElement>('[role="slider"]')!;
    const play = host.querySelector<HTMLButtonElement>("[data-case-scope] button")!;
    act(() => play.click());
    for (const n of [2, 3, 4]) {
      act(() => vi.advanceTimersByTime(1050));
      expect(trace.getAttribute("aria-valuenow")).toBe(String(n));
    }
    expect(trace.getAttribute("aria-valuetext")).toBe("A 1, B 1, Sum 0, Carry 1");
    expect(play.textContent).toContain("Play all rows");
    act(() => play.click());
    act(() =>
      trace.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true })),
    );
    act(() => vi.advanceTimersByTime(5000));
    expect(trace.getAttribute("aria-valuenow")).toBe("2");
    expect(editor.get().past).toBe(history);
  });

  it("starts collapsed on small screens and follows the editor language", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    loadProject(buildHalfAdder());
    editor.set({ locale: "pt" });
    act(() => root.render(<LiveTable />));
    expect(host.querySelector("table")).toBeNull();
    act(() => host.querySelector("button")!.click());
    expect(host.querySelector("table")?.getAttribute("aria-label")).toBe("Tabela verdade");
    act(() => editor.set({ locale: "hi" }));
    expect(host.querySelector("tbody")?.title).toContain("स्विच");
  });

  it("recomputes when a gate changes and hides on a feedback loop", () => {
    const project = buildHalfAdder();
    loadProject(project);
    act(() => root.render(<LiveTable />));
    act(() =>
      commit((c) => ({
        ...c,
        parts: c.parts.map((part) => (part.kind === "xor" ? { ...part, kind: "or" } : part)),
      })),
    );
    expect(host.querySelector("tbody tr:last-child")?.textContent).toBe("1111");
    act(() =>
      commit((c) => ({
        ...c,
        wires: c.wires.map((wire) =>
          wire === c.wires[0] ? { ...wire, from: { part: wire.to.part, pin: "o" } } : wire,
        ),
      })),
    );
    expect(host.children).toHaveLength(0);
  });

  it.each(["clock", "reg", "button", "chip", "number"])("stays hidden with a %s", (kind) => {
    const project = buildHalfAdder();
    project.circuits[project.main]!.parts.push({
      id: "extra",
      kind,
      x: 0,
      y: 20,
      rot: 0,
      props: {},
    });
    loadProject(project);
    act(() => root.render(<LiveTable />));
    expect(host.children).toHaveLength(0);
  });
});
