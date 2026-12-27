import { AppBoundary } from "./ui/AppBoundary";
import { ImportNotice } from "./interop/logisim/ImportNotice";
import { RevealCard } from "./ui/Reveal";
import { OrderComplete } from "./ui/OrderComplete";
import { Suspense, lazy, useEffect } from "react";

const ComputerPath = lazy(() => import("./campaign/ComputerPath"));
const Machine = lazy(() => import("./ui/Machine"));
const Repair = lazy(() => import("./ui/Repair"));
const Editor = lazy(() => import("./ui/Editor").then((m) => ({ default: m.Editor })));
const Research = lazy(() => import("./ui/Research").then((m) => ({ default: m.Research })));
const Course = lazy(() => import("./course/Course").then((m) => ({ default: m.Course })));
const Journey = lazy(() => import("./ui/Journey").then((m) => ({ default: m.Journey })));
const Programs = lazy(() => import("./cpu8/ProgramScreen").then((m) => ({ default: m.ProgramScreen })));
const Teach = lazy(() => import("./ui/teach/Teach").then((m) => ({ default: m.Teach })));
const Library = lazy(() => import("./ui/Library").then((m) => ({ default: m.Library })));
const Help = lazy(() => import("./ui/help/Help").then((m) => ({ default: m.Help })));
import { editor, loadProject } from "./state/editor";
import { useStore } from "./state/store";
import { readSharedCircuit } from "./state/storage";
import { receiveDemo } from "./state/circuitDemo";
import { installRouting } from "./state/route";
import { installChipVersions } from "./state/chipLoop";
import { installAchievements } from "./ui/game/achievementWatch";
const Home = lazy(() => import("./ui/Home").then(m => ({default: m.Home})));
import { Toasts } from "./ui/Overlays";
import { notifyProgress } from "./ui/Objectives";
import { usePlayClock } from "./ui/playClock";
import { ShareNotice } from "./ui/share/ShareNotice";

// Resolve direct links before mounting a screen. These app-lifetime subscriptions
// must run once even when React replays effects in development.
export function initializeApp() {
  notifyProgress();
  installRouting();
  installChipVersions();
  installAchievements();
  if (new URLSearchParams(location.hash.slice(1)).has("liveInvite")) editor.set({ screen: "editor" });
  readSharedCircuit().then((shared) => {
    if (shared) {
      loadProject(shared.project);
      if (shared.demo) receiveDemo(shared.project, shared.demo);
      history.replaceState(null, "", location.pathname);
    }
  });
}

const screens = {
  campaign: ComputerPath,
  machine: Machine,
  repair: Repair,
  home: Home,
  course: Course,
  research: Research,
  journey: Journey,
  programs: Programs,
  teach: Teach,
  help: Help,
  library: Library,
  editor: Editor,
};

export function App() {
  const screen = useStore(editor, (s) => s.screen);
  const locale = useStore(editor, (s) => s.locale);
  const Screen = screens[screen];
  usePlayClock();

  useEffect(() => {
    document.documentElement.lang = locale === "pt" ? "pt-BR" : locale;
  }, [locale]);

  return (
    <>
      <AppBoundary key={screen}>
        <Suspense fallback={<div className="crash">Loading…</div>}>
          <Screen />
        </Suspense>
      </AppBoundary>
      <Toasts />
      <RevealCard />
      <OrderComplete />
      <ShareNotice />
      <ImportNotice />
    </>
  );
}
