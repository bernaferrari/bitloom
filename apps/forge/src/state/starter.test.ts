// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { activeCircuit, commit, editor, emptyProject, engine } from "./editor";
import { parseRoute, routeFor } from "./route";
import { EXAMPLES } from "../game/examples";
import { isStarter, openStarter, openWorkspaceExample, startFirstVisit } from "./starter";
import { flushPendingSave, listProjects, saveProject } from "./storage";

beforeEach(() => {
  localStorage.clear();
  history.replaceState(null, "", "/");
  editor.set({ screen: "home", locale: "en", project: emptyProject() });
});
afterEach(() => {
  flushPendingSave();
  localStorage.clear();
});

describe("first visit", () => {
  it("opens a live circuit for new visitors and returns console players to the game", () => {
    startFirstVisit();
    expect(location.hash).toBe("#/starter");
    expect(editor.get().screen).toBe("editor");
    expect(isStarter(editor.get().project)).toBe(true);
    history.replaceState(null, "", "/");
    editor.set({ screen: "home" });
    localStorage.setItem("forge:progress", JSON.stringify({ wire: { solvedAt: 100 } }));
    localStorage.setItem("logigood:machine:v1", JSON.stringify({ fixed: true, last: "wire" }));
    startFirstVisit();
    expect(editor.get().screen).toBe("machine");
  });

  it("opens a working half adder without filling Recents with untouched copies", () => {
    history.replaceState(null, "", "/#/starter");
    openStarter();
    expect(parseRoute(location.hash)).toEqual({ screen: "starter" });
    expect(routeFor(editor.get())).toBe(location.hash);
    expect(editor.get()).toMatchObject({ screen: "editor", view: "2d" });
    const { parts, notes } = activeCircuit();
    expect(notes).toHaveLength(0);
    expect(parts.every((part) => !part.locked)).toBe(true);
    const id = (label: string) => parts.find((part) => part.label === label)!.id;
    const output = (label: string) => engine.value(engine.netAt(id(label), "i", "in"), 1);
    expect(output("Sum")).toMatchObject({ v: 1, u: 0 });
    expect(output("Carry")).toMatchObject({ v: 0, u: 0 });
    for (const a of [0, 1]) {
      for (const b of [0, 1]) {
        engine.setInput(id("A"), a);
        engine.setInput(id("B"), b);
        expect(output("Sum")).toMatchObject({ v: a ^ b, u: 0 });
        expect(output("Carry")).toMatchObject({ v: a & b, u: 0 });
      }
    }
    expect(isStarter(editor.get().project)).toBe(true);
    flushPendingSave();
    expect(listProjects()).toEqual([]);
    commit((circuit) => ({ ...circuit, name: "My own circuit" }));
    expect(isStarter(editor.get().project)).toBe(false);
    expect(routeFor(editor.get())).toBe("#/build");
    flushPendingSave();
    expect(listProjects()).toHaveLength(1);
    const saved = editor.get().project;
    editor.set({ locale: "pt" });
    openStarter();
    expect(editor.get().project.id).not.toBe(saved.id);
    expect(editor.get().project.name).toBe("Meio somador");
    expect(activeCircuit().parts.map((p) => p.label)).toEqual(
      expect.arrayContaining(["Soma", "Vai-um"]),
    );
    flushPendingSave();
    expect(listProjects().map((p) => p.id)).toEqual([saved.id]);
  });

  it.each(["#/", "#/build", "#/s/abc", "#c=abc", "#liveInvite=abc", "#/level/wire"])(
    "respects %s",
    (hash) => {
      history.replaceState(null, "", `/${hash}`);
      startFirstVisit();
      expect(location.hash).toBe(hash);
      expect(editor.get().screen).toBe("home");
    },
  );

  it("leaves existing projects and campaign progress on the home screen", () => {
    saveProject(emptyProject());
    startFirstVisit();
    expect(editor.get().screen).toBe("home");
    localStorage.clear();
    localStorage.setItem("forge:progress", JSON.stringify({ wire: { solvedAt: 100 } }));
    startFirstVisit();
    expect(editor.get().screen).toBe("home");
  });
});

describe("editable example links", () => {
  it.each(EXAMPLES)("opens $id at its own speed and keeps the first edit", (example) => {
    const hash = "#/example/" + example.id;
    expect(parseRoute(hash)).toEqual({ screen: "example", example });
    openWorkspaceExample(example);
    expect(routeFor(editor.get())).toBe(hash);
    expect(editor.get()).toMatchObject({ screen: "editor", running: true, speed: example.speed });
    const lesson = example.build();
    expect(activeCircuit().notes.map((note) => note.text)).toEqual(
      lesson.circuits[lesson.main]!.notes.slice(0, -1).map((note) => note.text),
    );
    flushPendingSave();
    expect(listProjects()).toEqual([]);
    commit((circuit) => ({ ...circuit, name: "New design" }));
    expect(routeFor(editor.get())).toBe("#/build");
    flushPendingSave();
    expect(listProjects()).toHaveLength(1);
    expect(lesson.circuits[lesson.main]!.name).not.toBe("New design");
  });

  it("keeps hardware labels and leaves lesson templates intact", () => {
    const gpu = EXAMPLES.find((example) => example.id === "gpu")!;
    openWorkspaceExample(gpu);
    const lesson = gpu.build();
    const labels = activeCircuit().notes.map((note) => note.text);
    expect(labels).toContain("1 · Scan positions");
    expect(lesson.circuits[lesson.main]!.notes).toHaveLength(labels.length + 1);
    expect(parseRoute("#/example/unknown")).toBeNull();
  });
});
