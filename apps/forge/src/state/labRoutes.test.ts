// @vitest-environment jsdom
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { editor, emptyProject, commit } from "./editor";
import { isLabRoute, openLabRoute } from "./labRoutes";
import { installRouting, parseRoute, routeFor } from "./route";
import { openMips, openPipeline } from "./starter";
import { flushPendingSave, listProjects } from "./storage";
import { pipelineDrafts } from "../ui/machineDrafts";

function visit(hash: string) {
  history.replaceState(null, "", "/" + hash);
  dispatchEvent(new PopStateEvent("popstate"));
}

beforeAll(() => {
  history.replaceState(null, "", "/#/");
  installRouting();
});
beforeEach(() => {
  editor.set({ screen: "home", project: emptyProject("New board"), locale: "en", sound: false });
  visit("#/");
});
afterEach(() => {
  flushPendingSave();
  sessionStorage.clear();
  localStorage.clear();
});

describe("lazy lab routes", () => {
  it.each([
    "catch",
    "duo",
    "rvstack",
    "rvdebug",
    "riscv",
    "rvgpu/64",
    "computer/256",
    "cores/8",
    "design",
    "hybrid",
    "pipeline",
    "datapath",
    "mips",
    "processor",
    "graphics",
    "junction/10/gates",
  ])("recognizes %s", (segment) => {
    const route = parseRoute("#/" + segment);
    expect(route && isLabRoute(route)).toBe(true);
  });
  it.each([
    "mips/unknown",
    "computer/128",
    "cores/3",
    "junction/10/gate",
    "junction/5/gates/foo",
    "rvgpu/2",
  ])("rejects malformed %s", (segment) => {
    expect(parseRoute("#/" + segment)).toBeNull();
  });
  it.each(["#/mips", "#/junction/5/gates", "#/pipeline", "#/rvdebug"])(
    "opens %s at its canonical URL and promotes only the first edit",
    async (hash) => {
      const route = parseRoute(hash);
      if (!route || !isLabRoute(route)) throw Error("No lab");
      expect(await openLabRoute(route)).toBe(true);
      expect(routeFor(editor.get())).toBe(hash);
      expect(location.hash).toBe(hash);
      flushPendingSave();
      expect(listProjects()).toEqual([]);
      commit((c) => ({ ...c, name: "Modified" }));
      expect(location.hash).toBe("#/build");
      const id = editor.get().project.id;
      flushPendingSave();
      expect(listProjects().map((meta) => meta.id)).toEqual([id]);
      visit(hash);
      await vi.waitFor(() => expect(editor.get().project.id).not.toBe(id), { timeout: 30000 });
      expect(location.hash).toBe(hash);
      visit("#/build");
      expect(editor.get().project.id).toBe(id);
      expect(location.hash).toBe("#/build");
    },
  );

  it("keeps an unassembled source draft at build even if another example was requested", async () => {
    expect(await openPipeline()).toBe(true);
    const original = editor.get().project;
    const later = openMips();
    pipelineDrafts.set(original, "unfinished assembly");
    expect(await later).toBe(false);
    expect(editor.get().project).toBe(original);
    expect(location.hash).toBe("#/build");
    visit("#/");
    visit("#/build");
    expect(editor.get().project).toBe(original);
    expect(pipelineDrafts.get(original)).toBe("unfinished assembly");
  });

  it("ignores stale chunks after Back and honors the latest menu command", async () => {
    const original = editor.get().project;
    visit("#/pipeline");
    editor.set({ running: false });
    expect(location.hash).toBe("#/pipeline");
    visit("#/teach");
    await vi.dynamicImportSettled();
    expect(location.hash).toBe("#/teach");
    expect(editor.get().screen).toBe("teach");
    expect(editor.get().project).toBe(original);
    const first = openPipeline();
    const second = openMips();
    expect(await first).toBe(false);
    expect(await second).toBe(true);
    expect(location.hash).toBe("#/mips");
  });

  it("settles a direct link to its canonical default and never rewrites live invitations", async () => {
    visit("#/junction");
    await vi.waitFor(() => expect(location.hash).toBe("#/junction/20"), { timeout: 30000 });
    visit("#liveInvite=ticket");
    editor.set({ screen: "editor" });
    expect(location.hash).toBe("#liveInvite=ticket");
  });
});
