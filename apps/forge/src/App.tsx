import { ImportNotice } from "./interop/logisim/ImportNotice";
import { RevealCard } from "./ui/Reveal";
import { OrderComplete } from "./ui/OrderComplete";
import { Component, Suspense, lazy, useEffect, type ReactNode } from "react";

const Editor = lazy(() => import("./ui/Editor").then((m) => ({ default: m.Editor })));
const Research = lazy(() => import("./ui/Research").then((m) => ({ default: m.Research })));
const Course = lazy(() => import("./course/Course").then((m) => ({ default: m.Course })));
const Journey = lazy(() => import("./ui/Journey").then((m) => ({ default: m.Journey })));
const Programs = lazy(() => import("./cpu8/ProgramScreen").then((m) => ({ default: m.ProgramScreen })));
const Teach = lazy(() => import("./ui/teach/Teach").then((m) => ({ default: m.Teach })));
const Help = lazy(() => import("./ui/help/Help").then((m) => ({ default: m.Help })));
import { editor, loadProject } from "./state/editor";
import { useStore } from "./state/store";
import { readSharedCircuit } from "./state/storage";
import { receiveDemo } from "./state/circuitDemo";
import { installRouting } from "./state/route";
import { installChipVersions } from "./state/chipLoop";
import { Home } from "./ui/Home";
import { Toasts } from "./ui/Overlays";
import { notifyProgress } from "./ui/Objectives";
import { usePlayClock } from "./ui/playClock";
import { ShareNotice } from "./ui/share/ShareNotice";

export function App() {
  const screen = useStore(editor, (s) => s.screen);
  const locale = useStore(editor, (s) => s.locale);
  usePlayClock();

  useEffect(() => {
    document.documentElement.lang = locale === "pt" ? "pt-BR" : locale;
  }, [locale]);

  useEffect(() => {
    notifyProgress();
    installRouting();
    installChipVersions();
    if (new URLSearchParams(location.hash.slice(1)).has("liveInvite")) editor.set({ screen: "editor" });
    readSharedCircuit().then((shared) => {
      if (shared) {
        loadProject(shared.project);
        if (shared.demo) receiveDemo(shared.project, shared.demo);
        history.replaceState(null, "", location.pathname);
      }
    });
  }, []);

  return (
    <>
      <Boundary key={screen}>
        <Suspense fallback={<div className="crash">Loading…</div>}>{screen === "home" ? <Home /> : screen === "course" ? <Course /> : screen === "research" ? <Research /> : screen === "journey" ? <Journey /> : screen === "programs" ? <Programs /> : screen === "teach" ? <Teach /> : screen === "help" ? <Help /> : <Editor />}</Suspense>
      </Boundary>
      <Toasts />
      <RevealCard />
      <OrderComplete />
      <ShareNotice />
      <ImportNotice />
    </>
  );
}

class Boundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="crash">
        <div>
          <h2 className="forge-layout-color-var-text" >Something short-circuited.</h2>
          <p>Your work is saved on this device. {this.state.error.message}</p>
          <div className="forge-layout-display-flex forge-layout-gap-8px forge-layout-justify-content-center" >
            <button className="btn primary" onClick={() => this.setState({ error: null })}>
              Try again
            </button>
            <button className="btn" onClick={() => location.reload()}>
              Reload
            </button>
          </div>
        </div>
      </div>
    );
  }
}
