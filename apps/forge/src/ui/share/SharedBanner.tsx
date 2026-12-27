import { useMemo } from "react";
import { puzzleCodeOf, puzzleNumberOf } from "../../game/puzzleOrder";
import { tx } from "../../i18n";
import { levelById } from "../../game/levels";
import { editor, engine, setView } from "../../state/editor";
import { useStore } from "../../state/store";
import { remixShared } from "../../state/shareSession";
import type { SharedView } from "../../state/share";
import { circuitTiming, formatPs } from "../../sim/timing";
import { circuitArea, formatArea } from "../../sim/area";
import { startLevel } from "../../state/startLevel";
import { I, Logo } from "../icons";
import { useT } from "../useT";
import { shareText, type ShareCopyKey } from "./shareCopy";
import "./share.css";

const KIND_LABEL: Record<SharedView["kind"], ShareCopyKey> = {
  circuit: "sharedCircuit",
  solution: "sharedSolution",
  challenge: "sharedChallenge",
};

/**
 * The top bar while a shared circuit is on screen: what it is, what it costs, and one way to make
 * it yours. "Shared circuit · Half adder · 2 gates · 18 ps · 1.4 µm²   [Home] [Remix]"
 */
export function SharedBanner({ view }: { view: SharedView }) {
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const mode = useStore(editor, (s) => s.view);
  const text = (key: ShareCopyKey, vars?: Record<string, string | number>) => shareText(locale, key, vars);
  const project = view.project;
  const main = project.circuits[project.main]!;
  const level = levelById(view.levelId);

  const stats = useMemo(() => {
    const gates = engine.stats().gates;
    const timing = circuitTiming(main, project);
    const area = circuitArea(main, project);
    return { gates, ps: timing.slowestPs, area };
    // engine is compiled for this exact project by the time the banner renders
  }, [main, project]);

  const facts: string[] = [];
  if (view.kind === "challenge" && view.goal) facts.push(text("rows", { n: view.goal.rows.length }));
  else {
    facts.push(stats.gates === 1 ? text("gate") : stats.gates ? text("gates", { n: stats.gates }) : text("parts", { n: main.parts.length }));
    if (stats.ps > 0) facts.push(formatPs(stats.ps));
    if (stats.area > 0) facts.push(formatArea(stats.area));
  }
  const title = level ? t("game.levelTitle", { n: puzzleCodeOf(level.id) || puzzleNumberOf(level.id), title: tx(level.title, locale) }) : project.name;
  const primary =
    view.kind === "solution" && level
      ? { label: text("tryPuzzle"), run: () => startLevel(level) }
      : view.kind === "challenge"
        ? { label: text("startChallenge"), run: () => void remixShared() }
        : { label: text("remix"), run: () => void remixShared() };
  const flat = mode === "2d";

  return (
    <header className="topbar cs-share-banner" data-kind={view.kind}>
      <button type="button" className="cs-share-brand" aria-label={text("home")} onClick={() => editor.set({ screen: "home" })}>
        <Logo />
      </button>
      <p className="cs-share-summary">
        <span className="cs-share-kind">
          <span className="cs-share-kind-label">{text(KIND_LABEL[view.kind])}</span>
          {view.kind === "solution" && view.solved && (
            <span className="cs-share-kind-verdict">
              <I.check size={12} aria-hidden /> {text("solvedByFriend")}
            </span>
          )}
        </span>
        <span className="cs-share-dot" aria-hidden>·</span>
        <strong className="cs-share-name" title={title}>{title}</strong>
        {view.kind === "solution" && (
          <span className="cs-share-verdict" data-solved={view.solved || undefined}>
            {view.solved ? <I.check size={14} aria-hidden /> : null}
            {view.solved ? text("solvedByFriend") : text("notSolved")}
          </span>
        )}
        {facts.map((fact) => (
          <span key={fact} className="cs-share-fact">
            <span className="cs-share-dot" aria-hidden>·</span>
            <span className="cs-share-mono">{fact}</span>
          </span>
        ))}
      </p>
      <div className="cs-share-actions">
        <button
          type="button"
          className="cs-share-view"
          aria-label={flat ? t("view.3d") : t("view.2d")}
          title={flat ? t("view.3d") : t("view.2d")}
          onClick={() => setView(flat ? "3d" : "2d")}
        >
          {flat ? <I.cube size={18} aria-hidden /> : <I.schematic size={18} aria-hidden />}
          <span>{flat ? "3D" : "2D"}</span>
        </button>
        <button type="button" className="btn cs-share-home" onClick={() => editor.set({ screen: "home" })}>
          <I.home size={16} aria-hidden />
          <span>{text("home")}</span>
        </button>
        <button type="button" className="btn primary cs-share-remix" onClick={primary.run}>
          {view.kind === "circuit" ? <I.copy size={16} aria-hidden /> : <I.arrowRight size={16} aria-hidden />}
          <span>{primary.label}</span>
        </button>
      </div>
    </header>
  );
}
