// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LOCALES } from "../i18n";
import type { Project } from "../model/types";
import { firstPixelText } from "../game/firstPixelCopy";
import { isFirstPixelProject } from "../game/firstPixel";
import { editor, emptyProject } from "../state/editor";
import { loadStored, saveProject } from "../state/storage";
import { Home } from "./Home";
import { homeText } from "./homeCopy";

vi.mock("./homeShowcase", () => ({ useHomeShowcase: () => ({ heroRef: null, ready: false }) }));
vi.mock("../view3d/LazyScene3D", () => ({ Scene3D: () => null }));

let root: Root;
let host: HTMLDivElement;
function project(id: string, updatedAt: number): Project {
  return {
    id,
    name: `${id} circuit`,
    updatedAt,
    main: "main",
    circuits: {
      main: {
        id: "main",
        name: "Main",
        notes: [],
        wires: [],
        parts: [{ id: `${id}-source`, kind: "switch", props: {}, rot: 0, x: 3, y: 4 }],
      },
    },
  };
}
function button(name: string) {
  const element = [...host.querySelectorAll<HTMLButtonElement>("button")].find(
    (node) => node.getAttribute("aria-label") === name || node.textContent?.trim() === name,
  );
  if (!element) throw new Error(`Missing button: ${name}`);
  return element;
}
function render() {
  act(() => root.render(<Home />));
}
beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("matchMedia", () => ({
    matches: true,
    addEventListener() {},
    removeEventListener() {},
  }));
  act(() => editor.set({ screen: "home", project: emptyProject(), locale: "en" }));
  localStorage.clear();
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  act(() => editor.set({ screen: "home" }));
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Home starts with actual work", () => {
  it.each(LOCALES)(
    "offers the latest real circuit and an explicit fresh start in $name",
    ({ id: locale }) => {
      const older = project("older", 1);
      const latest = project("latest", 2);
      saveProject(latest);
      saveProject(older);
      act(() => editor.set({ locale }));
      render();
      expect(button(homeText(locale, "resumeNamed", { name: latest.name }))).toBeDefined();
      expect(button(homeText(locale, "new"))).toBeDefined();
      expect(
        button(firstPixelText(locale, "build")),
      ).toBeDefined();
      const recent = host.querySelector(".cs-home-recents")!;
      const examples = host.querySelector('[data-home-section="examples"]')!;
      expect(
        recent.compareDocumentPosition(examples) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
      act(() => button(homeText(locale, "resumeNamed", { name: latest.name })).click());
      expect(editor.get().screen).toBe("editor");
      expect(editor.get().project).toEqual(loadStored(latest.id));
      expect(editor.get().project.circuits.main!.parts[0]!.id).toBe("latest-source");
    },
  );

  it("skips missing storage entries and promotes the next actual draft after deletion", () => {
    const older = project("older", 1),
      latest = project("latest", 2),
      missing = project("missing", 3);
    [older, latest, missing].forEach(saveProject);
    localStorage.removeItem(`forge:project:${missing.id}`);
    render();
    expect(button("Resume latest circuit")).toBeDefined();
    const remove = (name: string) => {
      act(() => button(`More for ${name}`).click());
      act(() => button("Delete").click());
      act(() => button(`Delete ${name}`).click());
    };
    act(() => button("More for latest circuit").click());
    act(() => button("Delete").click());
    act(() => button("Cancel").click());
    expect(button("Resume latest circuit")).toBeDefined();
    remove("latest circuit");
    expect(loadStored(latest.id)).toBeNull();
    expect(button("Resume older circuit")).toBeDefined();
    remove("older circuit");
    expect(host.querySelector(".cs-home-recents")).toBeNull();
    expect(button(firstPixelText("en", "build"))).toBeDefined();
  });

  it("leads with the first lesson and opens the light chaser without a task", () => {
    render();
    const chaser = button("Open Light chaser");
    const lesson = button(firstPixelText("en", "build"));
    expect(lesson.compareDocumentPosition(chaser) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(host.querySelector(".cs-home-primary")?.textContent).toContain("Build a computer");
    expect(button("New circuit")).toBeDefined();
    act(() => chaser.click());
    const { project, running } = editor.get();
    const circuit = project.circuits[project.main]!;
    expect(running).toBe(true);
    expect(circuit.parts.filter((part) => part.kind === "led")).toHaveLength(8);
    expect(circuit.notes).toEqual([]);
  });

  it("keeps first-pixel learning explicit for a fresh visitor", () => {
    render();
    expect(host.querySelector(".cs-home-recents")).toBeNull();
    act(() => button(firstPixelText("en", "build")).click());
    expect(isFirstPixelProject(editor.get().project)).toBe(true);
    expect(editor.get().project.circuits[editor.get().project.main]!.parts.length).toBeGreaterThan(
      0,
    );
  });

  it("keeps an intentionally cleared or notes-only draft reachable", () => {
    saveProject(emptyProject("Lab notes"));
    render();
    act(() => button("Resume Lab notes").click());
    expect(editor.get().project.name).toBe("Lab notes");
  });

  it("opens an empty independent circuit without changing the saved draft", () => {
    const saved = project("saved", 1);
    saveProject(saved);
    render();
    act(() => button("New circuit").click());
    expect(editor.get().screen).toBe("editor");
    expect(editor.get().project.id).not.toBe(saved.id);
    expect(editor.get().project.circuits[editor.get().project.main]!.parts).toEqual([]);
    expect(loadStored(saved.id)).toEqual(saved);
  });

  it("resumes a legacy draft through the existing storage repair", () => {
    const saved = project("legacy", 1);
    saveProject(saved);
    const { notes: _notes, ...legacyCircuit } = saved.circuits.main!;
    localStorage.setItem(`forge:project:${saved.id}`, JSON.stringify({ ...saved, circuits: { main: legacyCircuit } }));
    render();
    act(() => button("Resume legacy circuit").click());
    expect(editor.get().project.circuits.main!.notes).toEqual([]);
    expect(editor.get().project.circuits.main!.parts).toEqual(saved.circuits.main!.parts);
  });

  it("keeps continuing the learning route distinct from resuming a saved circuit", () => {
    saveProject(project("saved", 1));
    localStorage.setItem("forge:first-pixel-complete", "yes");
    render();
    expect(button("Resume saved circuit")).toBeDefined();
    const primary = host.querySelector<HTMLButtonElement>("[data-extra-lesson]")!;
    expect(primary.getAttribute("aria-label")).toMatch(/^Continue · Puzzle 01\.01 · /);
    act(() => primary.click());
    expect(editor.get().project.levelId).toBeTruthy();
    expect(editor.get().project.id).not.toBe("saved");
  });
});

describe("Home circuit actions", () => {
  it("renames and duplicates a saved circuit from its menu", () => {
    saveProject(project("mine", 1));
    render();
    act(() => button("More for mine circuit").click());
    act(() => button("Duplicate").click());
    expect(button("Resume mine circuit copy")).toBeDefined();
    act(() => button("More for mine circuit").click());
    act(() => button("Rename").click());
    const input = host.querySelector<HTMLInputElement>(".cs-home-rename")!;
    act(() => {
      input.value = "Adder";
      input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    });
    expect(loadStored("mine")!.name).toBe("Adder");
    act(() => button("Open Adder").click());
    expect(editor.get().project.name).toBe("Adder");
  });
});

it("describes examples by visible part count instead of misleading primitive gate counts", () => {
  render();
  const card = button("Open Hex counter");
  expect(card.querySelector(".cs-home-card-meta")?.textContent).toMatch(/\d+ parts/);
  expect(card.textContent).not.toContain("0 gates");
  expect(card.textContent).not.toContain("ps");
});
