import { editor, emptyProject, loadProject, type EditorState } from "./editor";
import { listProjects, loadStored } from "./storage";
import { WORKSHOP_ID, openWorkshop } from "../ui/Objectives";
import { startLevel } from "../ui/LevelPanel";
import { levelById } from "../game/levels";

/*
 * Keeps the address bar in step with the current screen, so Back/Forward work and a
 * teacher can paste a link straight to a course topic, a map level or the CPU puzzles.
 * Shared circuits keep their own `#c=` links; those are read once by App and never routed.
 */

type RouteState = Pick<EditorState, "screen" | "courseTopic" | "programId" | "project">;

export function routeFor(s: RouteState): string {
  switch (s.screen) {
    case "home":
      return "#/";
    case "research":
      return "#/map";
    case "course":
      return `#/learn/${encodeURIComponent(s.courseTopic)}`;
    case "programs":
      return s.programId ? `#/cpu/${encodeURIComponent(s.programId)}` : "#/cpu";
    case "journey":
      return "#/progress";
    case "editor":
      if (s.project.levelId) return `#/level/${encodeURIComponent(s.project.levelId)}`;
      if (s.project.workshop) return "#/workshop";
      return "#/build";
  }
}

export type Route =
  | { screen: "home" | "research" | "journey" }
  | { screen: "course"; topic?: string }
  | { screen: "programs"; program?: string }
  | { screen: "level"; level: string }
  | { screen: "workshop" }
  | { screen: "build" };

export function parseRoute(hash: string): Route | null {
  const match = hash.match(/^#\/([a-z]*)(?:\/(.+))?$/);
  if (!match) return null;
  const [, head = "", rest] = match;
  const arg = rest ? decodeURIComponent(rest) : undefined;
  switch (head) {
    case "":
      return { screen: "home" };
    case "map":
      return { screen: "research" };
    case "progress":
      return { screen: "journey" };
    case "learn":
      return { screen: "course", topic: arg };
    case "cpu":
      return { screen: "programs", program: arg };
    case "level":
      return arg ? { screen: "level", level: arg } : { screen: "research" };
    case "workshop":
      return { screen: "workshop" };
    case "build":
      return { screen: "build" };
    default:
      return null;
  }
}

function applyRoute(route: Route) {
  const s = editor.get();
  switch (route.screen) {
    case "home":
    case "research":
    case "journey":
      editor.set({ screen: route.screen, placing: null });
      return;
    case "course":
      editor.set({ screen: "course", ...(route.topic ? { courseTopic: route.topic } : {}) });
      return;
    case "programs":
      editor.set({ screen: "programs", programId: route.program });
      return;
    case "workshop": {
      if (s.project.workshop) editor.set({ screen: "editor" });
      else openWorkshop();
      return;
    }
    case "level": {
      if (s.project.levelId === route.level) {
        editor.set({ screen: "editor" });
        return;
      }
      const level = levelById(route.level);
      if (level) startLevel(level);
      else editor.set({ screen: "research" });
      return;
    }
    case "build": {
      if (!s.project.levelId && !s.project.workshop && s.project.circuits[s.project.main]?.parts.length) {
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
    // A link to something that no longer exists lands somewhere real; show where.
    const settled = routeFor(editor.get());
    if (settled !== location.hash) history.replaceState(null, "", `${location.pathname}${location.search}${settled}`);
  };

  editor.subscribe(() => {
    const s = editor.get();
    if (applying) return;
    if (/^#c=/.test(location.hash)) return;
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
  if (location.hash && !/^#c=/.test(location.hash)) follow();
}
