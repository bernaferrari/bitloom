import { openPath } from "../campaign/navigation";
import { PATH_ID, isStage } from "../campaign/path";
import { EXAMPLES, type Example } from "../game/examples";
import { editor, emptyProject, loadProject, type EditorState } from "./editor";
import { hasDraft, listProjects, loadStored } from "./storage";
import { cancelLabLaunch, isLabRoute, labPath, openLabRoute, parseLabRoute, type LabRoute } from "./labRoutes";
import { openWorkspaceExample, workspaceExamples, isStarter, openStarter } from "./starter";
import { WORKSHOP_ID, openWorkshop } from "../ui/Objectives";
import { startLevel } from "./startLevel";
import { levelById } from "../game/levels";
import { isLevelLocked, mapFocus } from "../game/research";
import { shareView } from "./share";
import { cancelSharedOpen, openShared } from "./shareSession";

/*
 * Keeps the address bar in step with the current screen, so Back/Forward work and a
 * teacher can paste a link straight to a course topic, a map level or the CPU puzzles.
 * A share link is `#/s/<body>`: the whole circuit lives in the address (see share.ts). It stays in
 * the address while the shared board is on screen, so a reload or Back shows it again.
 * Older `#c=` links are read once by App and never routed.
 */

type RouteState = Pick<
  EditorState,
  "screen" | "campaignStage" | "courseTopic" | "programId" | "project" | "repairRun" | "machineMode" | "cartridge"
>;

export function routeFor(s: RouteState): string {
  const shared = shareView.get();
  if (shared.opening) return `#/s/${shared.opening}`;
  if (shared.view && s.screen === "editor" && s.project.id === shared.view.project.id)
    return `#/s/${shared.view.body}`;
  switch (s.screen) {
    case "campaign":
      return "#/path/" + (s.campaignStage ?? "not");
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
    case "library":
      return "#/library";
    case "editor":
      if (s.machineMode === "level" && s.project.levelId) return "#/machine/" + s.project.levelId;
      if (s.project.levelId) return `#/level/${encodeURIComponent(s.project.levelId)}`;
      if (s.project.workshop) return "#/workshop";
      if (hasDraft(s.project)) return "#/build";
      if (workspaceExamples.has(s.project)) return "#/example/" + workspaceExamples.get(s.project);
      return labPath(s.project) ?? (isStarter(s.project) ? "#/starter" : "#/build");
  }
}

export type Route = AppRoute | LabRoute;

type AppRoute =
  | { screen: "campaign"; stage?: string }
  | { screen: "home" | "research" | "journey" | "teach" | "help" | "library" }
  | { screen: "example"; example: Example }
  | { screen: "course"; topic?: string }
  | { screen: "programs"; program?: string }
  | { screen: "level"; level: string }
  | { screen: "machine"; task?: string }
  | { screen: "repair"; run?: string }
  | { screen: "workshop" }
  | { screen: "build" | "starter" }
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
  let arg: string | undefined;
  try {
    arg = rest ? decodeURIComponent(rest) : undefined;
  } catch {
    // A pasted URL can end partway through an encoded character.
    return null;
  }
  switch (head) {
    case "path": return arg && !isStage(arg) && arg !== "processor" && arg !== "forwarding" ? null : { screen: "campaign", stage: arg };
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
    case "library":
      return { screen: "library" };
    case "learn":
      return { screen: "course", topic: arg };
    case "cpu":
      return { screen: "programs", program: arg };
    case "level":
      return arg ? { screen: "level", level: arg } : { screen: "research" };
    case "workshop":
      return { screen: "workshop" };
    case "starter":
    case "build":
      return { screen: head };
    default:
      return parseLabRoute(head,arg);
  }
}

function applyRoute(route: AppRoute) {
  const s = editor.get();
  switch (route.screen) {
    case "campaign": return openPath(route.stage);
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
    case "library":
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
    case "starter":
      if (isStarter(s.project)) editor.set({ screen: "editor" });
      else openStarter();
      return;
    case "build": {
      if (
        s.project.id !== PATH_ID &&
        (hasDraft(s.project) || (!isStarter(s.project) && !workspaceExamples.has(s.project) && !labPath(s.project))) &&
        !s.project.levelId &&
        !s.project.workshop &&
        s.project.circuits[s.project.main]?.parts.length
      ) {
        editor.set({ screen: "editor" });
        return;
      }
      let previous: string | null = null;
      try { previous = sessionStorage.getItem("forge:active-board"); } catch { /* private browsing */ }
      const restored = previous && previous !== PATH_ID && previous !== WORKSHOP_ID && loadStored(previous);
      if (restored && !restored.levelId) {
        loadProject(restored);
        return;
      }
      const recent = listProjects().find((meta) => !meta.levelId && meta.id !== WORKSHOP_ID && meta.id !== PATH_ID);
      loadProject((recent && loadStored(recent.id)) || emptyProject());
    }
  }
}

let installed = false;

export function installRouting() {
  if (installed) return;
  installed = true;
  let applying = false;
  let activeBoard: string | undefined;
  let lastScreen = editor.get().screen;
  let lastStage = editor.get().campaignStage;

  let pending: { hash: string; route: string; project: EditorState["project"] } | undefined;

  const rememberBoard = (path: string) => {
    const project = editor.get().project;
    if (path !== "#/build" || activeBoard === project.id) return;
    activeBoard = project.id;
    try { sessionStorage.setItem("forge:active-board", activeBoard); } catch { /* private browsing */ }
  };
  const settle = () => {
    const settled = routeFor(editor.get());
    rememberBoard(settled);
    if (settled !== location.hash)
      history.replaceState(null, "", `${location.pathname}${location.search}${settled}`);
  };
  // Only suppress writes while applying a synchronous state transition. Loading a
  // lab must leave Back and ordinary screen navigation responsive.
  const apply = (action: () => void) => {
    applying = true;
    try {
      action();
    } finally {
      applying = false;
      lastScreen = editor.get().screen;
      lastStage = editor.get().campaignStage;
    }
  };
  const follow = () => {
    cancelLabLaunch();
    cancelSharedOpen();
    pending = undefined;
    const route = parseRoute(location.hash || "#/");
    if (!route) return;
    if (isLabRoute(route)) {
      const current = editor.get();
      const request = { hash: location.hash, route: routeFor(current), project: current.project };
      pending = request;
      void openLabRoute(route, apply).then(() => {
        if (pending !== request) return;
        pending = undefined;
        if (location.hash === request.hash) settle();
      });
      return;
    }
    apply(() => applyRoute(route));
    // A share link settles once it has opened (or failed, which lands on Home).
    if (route.screen !== "shared") settle();
  };

  editor.subscribe(() => {
    const s = editor.get();
    if (applying) return;
    // Let the lazy editor consume the invitation before replacing its fragment.
    if (location.hash.startsWith("#c=") || location.hash.startsWith("#liveInvite=")) return;
    const next = routeFor(s);
    if (pending && pending.hash === location.hash && pending.route === next && pending.project === s.project) return;
    pending = undefined;
    rememberBoard(next);
    if (next === location.hash || (next === "#/" && location.hash === "")) {
      lastScreen = s.screen;
      lastStage = s.campaignStage;
      return;
    }
    const url = `${location.pathname}${location.search}${next}`;
    if (s.screen !== lastScreen || (s.screen === "campaign" && lastStage !== s.campaignStage)) history.pushState(null, "", url);
    else history.replaceState(null, "", url);
    lastScreen = s.screen;
    lastStage = s.campaignStage;
  });

  addEventListener("popstate", () => follow());
  if (location.hash && !location.hash.startsWith("#c=")) follow();
}
