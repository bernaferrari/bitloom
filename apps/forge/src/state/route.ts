import { editor, emptyProject, loadProject, type EditorState } from "./editor";
import { listProjects, loadStored } from "./storage";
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

type RouteState = Pick<EditorState, "screen" | "courseTopic" | "programId" | "project">;

export function routeFor(s: RouteState): string {
  const shared = shareView.get();
  if (shared.opening) return `#/s/${shared.opening}`;
  if (shared.view && s.screen === "editor" && s.project.id === shared.view.project.id) return `#/s/${shared.view.body}`;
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
    case "teach":
      return "#/teach";
    case "help":
      return "#/help";
    case "editor":
      if (s.project.levelId) return `#/level/${encodeURIComponent(s.project.levelId)}`;
      if (s.project.workshop) return "#/workshop";
      return "#/build";
  }
}

export type Route =
  | { screen: "home" | "research" | "journey" | "teach" | "help" }
  | { screen: "course"; topic?: string }
  | { screen: "programs"; program?: string }
  | { screen: "level"; level: string }
  | { screen: "workshop" }
  | { screen: "build" }
  | { screen: "shared"; body: string };

export function parseRoute(hash: string): Route | null {
  // Link bodies are base64url: no decoding, and anything else is not a link we made.
  const shared = hash.match(/^#\/s\/([A-Za-z0-9_-]*)$/);
  if (shared) return { screen: "shared", body: shared[1]! };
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
    case "teach":
    case "help":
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
    // A share link settles once it has opened (or failed, which lands on Home).
    if (route.screen === "shared") return;
    // A link to something that no longer exists lands somewhere real; show where.
    const settled = routeFor(editor.get());
    if (settled !== location.hash) history.replaceState(null, "", `${location.pathname}${location.search}${settled}`);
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
