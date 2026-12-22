import { EXAMPLES, type Example } from "../game/examples";
import { editor, emptyProject, loadProject, type EditorState } from "./editor";
import { listProjects, loadStored } from "./storage";
import {lanes,type Lanes} from "../model/vectorLanes";
import { computerExamples } from "../game/pixelComputer";
import { arrayExamples, coreCounts, type CoreCount } from "../game/coreArray";
import {designExamples} from "../game/architecture";
import {pipelineExamples} from "../game/pipelineCpu";
import { mipsExamples } from "../game/mips";
import { processors } from "../game/processor";
import { junctionExamples, type StateCount } from "../game/junction";
import {duoExamples} from "../game/duoPrograms";
import {openWorkspaceExample, workspaceExamples, openDuo,rvExamples,openRV,openRVGraphics,openDesign, starExamples, openStarCatch, isStarter, openComputer, openCoreArray, openStarter, openMips, openPipeline, openProcessor, openGraphics, graphicsExamples, openJunction } from "./starter";
import { WORKSHOP_ID, openWorkshop } from "../ui/Objectives";
import { startLevel } from "../ui/LevelPanel";
import { levelById } from "../game/levels";
import { isLevelLocked, mapFocus } from "../game/research";
import { shareView } from "./share";
import { openShared } from "./shareSession";

/*
 * Keeps the address bar in step with the current screen, so Back/Forward work and a
 * teacher can paste a link straight to a course topic, a map level or the CPU puzzles.
 * A share link is `#/s/<body>`: the whole circuit lives in the address (see share.ts). It stays in
 * the address while the shared board is on screen, so a reload or Back shows it again.
 * Older `#c=` links are read once by App and never routed.
 */

type RouteState = Pick<
  EditorState,
  "screen" | "courseTopic" | "programId" | "project" | "repairRun" | "machineMode" | "cartridge"
>;

export function routeFor(s: RouteState): string {
  const shared = shareView.get();
  if (shared.opening) return `#/s/${shared.opening}`;
  if (shared.view && s.screen === "editor" && s.project.id === shared.view.project.id)
    return `#/s/${shared.view.body}`;
  switch (s.screen) {
    case "machine":
      if (s.machineMode === "play" && s.cartridge) return "#/machine/play/" + s.cartridge;
      return s.machineMode === "code" || s.machineMode === "loops" || s.machineMode === "art" || s.machineMode === "play" || s.machineMode === "test"
        ? "#/machine/" + s.machineMode
        : "#/machine";
    case "repair":
      if (s.machineMode === "repair") return "#/machine/repair";
      return s.repairRun ? "#/repair/" + s.repairRun : "#/repair";
    case "home":
      return "#/";
    case "research":
      return "#/map";
    case "course":
      return `#/learn/${encodeURIComponent(s.courseTopic)}`;
    case "programs":
      if (s.machineMode === "programs")
        return "#/machine/programs" + (s.programId ? "/" + encodeURIComponent(s.programId) : "");
      return s.programId ? `#/cpu/${encodeURIComponent(s.programId)}` : "#/cpu";
    case "journey":
      return "#/progress";
    case "teach":
      return "#/teach";
    case "help":
      return "#/help";
    case "editor":
      if (s.machineMode === "level" && s.project.levelId) return "#/machine/" + s.project.levelId;
      if (s.project.levelId) return `#/level/${encodeURIComponent(s.project.levelId)}`;
      if (s.project.workshop) return "#/workshop";
      if (workspaceExamples.has(s.project)) return "#/example/" + workspaceExamples.get(s.project);
      if (starExamples.has(s.project)) return "#/catch";
      if(duoExamples.has(s.project))return "#/duo";
      if(rvExamples.has(s.project))return s.project.main==="computer"?"#/rvgpu/"+lanes(s.project):"#/"+rvExamples.get(s.project);
      if (computerExamples.has(s.project)) return lanes(s.project)===16?"#/computer":"#/computer/"+lanes(s.project);
      if (arrayExamples.has(s.project)) return "#/cores/" + arrayExamples.get(s.project);
      if(designExamples.has(s.project))return "#/"+designExamples.get(s.project);
      if(pipelineExamples.has(s.project))return "#/pipeline";
      if (mipsExamples.has(s.project))return "#/mips";
      if (processors.has(s.project)) return "#/processor";
      if (graphicsExamples.has(s.project)) return "#/graphics";
      if (junctionExamples.has(s.project)) {
        const j = junctionExamples.get(s.project)!;
        return "#/junction/" + j.count + (j.flat ? "/gates" : "");
      }
      return isStarter(s.project) ? "#/starter" : "#/build";
  }
}

export type Route =
  | { screen: "home" | "research" | "journey" | "teach" | "help" }
  | { screen: "example"; example: Example }
  | { screen: "course"; topic?: string }
  | { screen: "programs"; program?: string }
  | { screen: "level"; level: string }
  | { screen: "machine"; task?: string }
  | { screen: "repair"; run?: string }
  | { screen: "workshop" }
  | { screen: "build" | "duo" | "rvstack" | "rvdebug" | "riscv" | "design" | "hybrid" | "catch" | "starter" | "pipeline" | "mips" | "processor" | "graphics" }
  | { screen:"computer"|"rvgpu"; width:Lanes }
  | { screen: "cores"; count: CoreCount }
  | { screen: "junction"; count: StateCount; flat: boolean }
  | { screen: "shared"; body: string };

export function parseRoute(hash: string): Route | null {
  // Link bodies are base64url: no decoding, and anything else is not a link we made.
  const shared = hash.match(/^#\/s\/([A-Za-z0-9_-]*)$/);
  if (shared) return { screen: "shared", body: shared[1]! };
  const match = hash.match(/^#\/([a-z]*)(?:\/(.+))?$/);
  if (!match) return null;
  const [, head = "", rest] = match;
  if (head === "machine") return { screen: "machine", task: rest };
  if (head === "repair")
    return { screen: "repair", run: rest && /^[0-3][a-f]{1,64}$/.test(rest) ? rest : undefined };
  const arg = rest ? decodeURIComponent(rest) : undefined;
  switch (head) {
    case "":
      return { screen: "home" };
    case "example": {
      const example = EXAMPLES.find(item => item.id === arg);
      return example ? { screen: "example", example } : null;
    }
    case "map":
      return { screen: "research" };
    case "progress":
      return { screen: "journey" };
    case "teach":
      return { screen: "teach" };
    case "help":
      return { screen: "help" };
    case "learn":
      return { screen: "course", topic: arg };
    case "cpu":
      return { screen: "programs", program: arg };
    case "level":
      return arg ? { screen: "level", level: arg } : { screen: "research" };
    case "workshop":
      return { screen: "workshop" };
    case "cores": {
      const count = coreCounts.find(n => String(n) === (arg ?? "8"));
      return count ? { screen: "cores", count } : null;
    }
    case "junction": {
      const [size, mode] = (arg || "20").split("/");
      if (size !== "5" && size !== "10" && size !== "20") return null;
      return { screen: "junction", count: Number(size) as StateCount, flat: mode === "gates" };
    }
    case "hybrid":return {screen:"hybrid"};
    case "design": return {screen:"design"};
    case "catch": return {screen:"catch"};
    case "duo": return {screen:head};
    case "rvstack":
    case "rvdebug":
    case "riscv":return {screen:head};
    case "rvgpu":
    case "computer": {
      if(arg && !["16","64","256"].includes(arg))return null;
      return {screen:head,width:Number(arg??16) as Lanes};
    }
    case "pipeline":
    case "mips":
    case "processor":
    case "graphics":
    case "starter":
    case "build":
      return { screen: head };
    default:
      return null;
  }
}

function applyRoute(route: Route) {
  const s = editor.get();
  switch (route.screen) {
    case "example":
      openWorkspaceExample(route.example);
      return;
    case "machine": {
      if (route.task?.startsWith("play/"))
        editor.set({
          screen: "machine",
          machineMode: "play",
          cartridge: route.task.slice(5),
          placing: null,
        });
      else if (route.task === "programs" || route.task?.startsWith("programs/"))
        editor.set({
          screen: "programs",
          machineMode: "programs",
          programId: route.task.split("/")[1],
          placing: null,
        });
      else if (route.task === "repair")
        editor.set({
          screen: "repair",
          repairRun: undefined,
          machineMode: "repair",
          placing: null,
        });
      else if (route.task === "code" || route.task === "loops" || route.task === "art" || route.task === "play" || route.task === "test")
        editor.set({
          screen: "machine",
          machineMode: route.task,
          cartridge: undefined,
          placing: null,
        });
      else {
        const level = levelById(route.task);
        if (level) startLevel(level, true);
        else editor.set({ screen: "machine", machineMode: undefined, placing: null });
      }
      return;
    }
    case "repair":
      editor.set({ screen: "repair", repairRun: route.run, machineMode: undefined, placing: null });
      return;
    case "home":
    case "research":
    case "journey":
    case "teach":
    case "help":
      editor.set({ screen: route.screen, machineMode: undefined, placing: null });
      return;
    case "course":
      editor.set({ screen: "course", ...(route.topic ? { courseTopic: route.topic } : {}) });
      return;
    case "programs":
      editor.set({ screen: "programs", machineMode: undefined, programId: route.program });
      return;
    case "workshop": {
      if (s.project.workshop) editor.set({ screen: "editor" });
      else openWorkshop();
      return;
    }
    case "level": {
      if (s.project.levelId === route.level && s.machineMode !== "level") {
        editor.set({ screen: "editor" });
        return;
      }
      const level = levelById(route.level);
      if (!level) editor.set({ screen: "research" });
      else if (isLevelLocked(level.id)) {
        // A link straight to a locked puzzle opens the map on it, showing what unlocks it.
        mapFocus.set({ node: `lv-${level.id}`, locked: true });
        editor.set({ screen: "research", placing: null });
      } else startLevel(level);
      return;
    }
    case "shared":
      void openShared(route.body);
      return;
    case "cores":
      openCoreArray(route.count);
      return;
    case "hybrid":
    case "design":
      openDesign(route.screen);
      return;
    case "catch":
      openStarCatch();
      return;
    case "duo":openDuo();return;
    case "rvstack":
    case "rvdebug":
    case "riscv":openRV(route.screen);return;
    case "rvgpu":openRVGraphics(route.width);return;
    case "computer":
      openComputer(route.width);
      return;
    case "pipeline":
      openPipeline();
      return;
    case "mips":
      openMips();
      return;
    case "processor":
      openProcessor();
      return;
    case "graphics":
      openGraphics();
      return;
    case "junction":
      openJunction(route.count, route.flat);
      return;
    case "starter":
      if (isStarter(s.project)) editor.set({ screen: "editor" });
      else openStarter();
      return;
    case "build": {
      if (
        !isStarter(s.project) && !workspaceExamples.has(s.project) &&
        !s.project.levelId &&
        !s.project.workshop &&
        s.project.circuits[s.project.main]?.parts.length
      ) {
        editor.set({ screen: "editor" });
        return;
      }
      const recent = listProjects().find((meta) => !meta.levelId && meta.id !== WORKSHOP_ID);
      loadProject((recent && loadStored(recent.id)) || emptyProject());
    }
  }
}

let installed = false;

export function installRouting() {
  if (installed) return;
  installed = true;
  let applying = false;
  let lastScreen = editor.get().screen;

  const follow = () => {
    const route = parseRoute(location.hash);
    if (!route) return;
    applying = true;
    try {
      applyRoute(route);
    } finally {
      applying = false;
      lastScreen = editor.get().screen;
    }
    // A share link settles once it has opened (or failed, which lands on Home).
    if (route.screen === "shared") return;
    // A link to something that no longer exists lands somewhere real; show where.
    const settled = routeFor(editor.get());
    if (settled !== location.hash)
      history.replaceState(null, "", `${location.pathname}${location.search}${settled}`);
  };

  editor.subscribe(() => {
    const s = editor.get();
    if (applying) return;
    if (location.hash.startsWith("#c=")) return;
    const next = routeFor(s);
    if (next === location.hash || (next === "#/" && location.hash === "")) {
      lastScreen = s.screen;
      return;
    }
    const url = `${location.pathname}${location.search}${next}`;
    if (s.screen !== lastScreen) history.pushState(null, "", url);
    else history.replaceState(null, "", url);
    lastScreen = s.screen;
  });

  addEventListener("popstate", () => follow());
  if (location.hash && !location.hash.startsWith("#c=")) follow();
}
