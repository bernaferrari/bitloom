import { Designs } from "./Designs";
import {openMachine,machineTitle} from "../../state/consoleSession";
import type { CSSProperties } from "react";
import { puzzleCodeOf, puzzleNumberOf } from "../../game/puzzleOrder";
import { parText } from "./parText";
import { specText } from "./specCopy";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { ViewMode } from "../../model/types";
import { editor, engine, exitChip, openCircuit, requestFit, setView, toast, undo } from "../../state/editor";
import { signalView, setSignalDetail } from "../../state/signalView";
import { useStore } from "../../state/store";
import { downloadJson, shareLink } from "../../state/storage";
import { ShareButton } from "../share/SharePopover";
import { FactoryCard } from "../Factory";
import { I } from "../icons";
import { ThemeChoices } from "../ThemePicker";
import { LocalePicker } from "../LocalePicker";
import { useT } from "../useT";
import { tx } from "../../i18n";
import { levelById } from "../../game/levels";
import { rememberModalOpener } from "../useModalDialog";
import { useWorkshopLocked } from "../Hub";
import { openCircuitNavigator } from "../CircuitNavigator";
import { signalDetailCopy } from "../signalDetailCopy";
import "./gameClear.css";

const VIEWS: { id: ViewMode; icon: keyof typeof I }[] = [
  { id: "2d", icon: "schematic" },
  { id: "iso", icon: "iso" },
  { id: "3d", icon: "cube" },
  { id: "pcb", icon: "board" },
];

/**
 * The game's top bar (levels and the Workshop): one way back on the left with the level name,
 * and on the right only Undo, Fit, Run/Pause when it matters, and one "More" menu for everything else.
 */
export function WorkshopTopBar() {
  const t = useT();
  const project = useStore(editor, (s) => s.project);
  const locale = useStore(editor, (s) => s.locale);
  const level = levelById(project.levelId);
  const active = useStore(editor, (s) => s.active);
  const trail = useStore(editor, (s) => s.trail);
  const view = useStore(editor, (s) => s.view);
  const sound = useStore(editor, (s) => s.sound);
  const slowmo = useStore(editor, (s) => s.slowmo);
  const bottom = useStore(editor, (s) => s.bottom);
  const running = useStore(editor, (s) => s.running);
  const canUndo = useStore(editor, (s) => s.past.length > 0);
  const values = useStore(signalView, (s) => (s.enabled ? s.detail : "hidden"));
  const [pop, setPop] = useState<null | "factory" | "menu">(null);
  const root = useRef<HTMLDivElement>(null);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  useSyncExternalStore(engine.subscribe, engine.getVersion);

  useEffect(() => {
    if (!pop) return;
    const close = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setPop(null);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setPop(null);
      menuTrigger.current?.focus();
    };
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", esc);
    };
  }, [pop]);

  const toggle = (p: NonNullable<typeof pop>) => setPop((cur) => (cur === p ? null : p));
  const openModal = (kind: "palette" | "shortcuts") => {
    rememberModalOpener(menuTrigger.current);
    editor.set(kind === "palette" ? { palette: true } : { shortcuts: true });
    setPop(null);
  };
  const inChip = active !== project.main;
  const circuit = project.circuits[active]!;
  // Levels with a truth table settle by themselves; only clocked levels and the Workshop need Run.
  // A Workshop that has not opened yet has nothing to undo, frame or run: only More stays.
  const locked = useWorkshopLocked() && !level;
  const showRun = !locked && (!level || !level.fn);
  const levelNo = puzzleNumberOf(level?.id);
  const levelName = level ? tx(level.title, locale) : "";
  const machine = useStore(editor, s => s.machineMode === "level");
  const code = puzzleCodeOf(level?.id);
  const par = level ? parText(level, t, machine) : null;

  const share = async () => {
    const url = await shareLink(project);
    try {
      await navigator.clipboard.writeText(url);
      toast(t("toast.shareCopied"), "ok");
    } catch {
      prompt("Share link", url);
    }
  };
  const goBack = () => machine ? openMachine() : editor.set(level ? { screen: "research", placing: null } : { screen: "home", placing: null });
  const backLabel = machine ? machineTitle[locale] : level ? t("game.puzzleMap") : t("top.home");
  const valueChoices = [
    { id: "hidden", label: signalDetailCopy(locale, "hidden") },
    { id: "contextual", label: signalDetailCopy(locale, "contextual") },
    { id: "all", label: signalDetailCopy(locale, "all") },
  ] as const;

  return (
    <header className="cs-game-bar">
      <div className="gm-top gm-top-left">
        <button className="cs-game-back" type="button" aria-label={backLabel} onClick={goBack}>
          <I.arrowLeft size={18} aria-hidden />
          <span className="cs-game-back-label">{backLabel}</span>
        </button>
        <span className="cs-game-bar-rule" aria-hidden />
        {inChip ? (
          <nav className="cs-game-crumbs" aria-label={t("game.circuit")}>
            <button type="button" className="cs-game-crumb" onClick={exitChip}>
              {level ? t("game.level", { n: levelNo }) : t("research.workshop")}
            </button>
            {trail.slice(1, -1).map((id) => (
              <button type="button" key={id} className="cs-game-crumb" onClick={() => openCircuit(id)}>
                {project.circuits[id]?.name}
              </button>
            ))}
            <span className="cs-game-title">
              <span
                className={`cs-game-chip-dot${circuit.color != null ? " forge-layout-background" : ""}`}
                style={{ "--forge-layout-background": circuit.color } as CSSProperties}
              />
              {circuit.name}
            </span>
          </nav>
        ) : (
          <h1 className="cs-game-title" aria-label={level ? t("game.levelTitle", { n: code || levelNo, title: levelName }) : undefined}>
            {level ? (
              <>
                {code && <code className="cs-game-code" aria-hidden>{code}</code>}
                <span className="cs-game-title-text" aria-hidden>{levelName}</span>
              </>
            ) : (
              t("research.workshop")
            )}
          </h1>
        )}
      </div>

      <div className="gm-top gm-top-right" ref={root}>
        {par && !inChip && (
          <code className="cs-game-par">
            {specText(locale, "par")} {par}
          </code>
        )}
        {/* A puzzle shares as a solution link: the friend who opens it sees the same puzzle checked again. */}
        {machine && level && !inChip && <button type="button" data-view-toggle="" aria-label={view==="3d"?t("view.2d"):t("view.3d")} onClick={()=>setView(view==="3d"?"2d":"3d")}>
          {view==="3d"?<I.schematic size={17}/>:<I.cube size={17}/>}<span>{view==="3d"?"2D":"3D"}</span>
        </button>}
        {machine && level && !inChip && !project.sandbox && <Designs level={level} locale={locale} project={project} />}
        {level && !inChip && <ShareButton />}
        {!locked && <>
        <button
          type="button"
          className="cs-game-icon tip"
          data-tip={`${t("game.undo")}  ⌘Z`}
          aria-label={t("game.undo")}
          disabled={!canUndo}
          onClick={undo}
        >
          <I.undo size={18} aria-hidden />
        </button>
        <button type="button" className="cs-game-icon tip" data-tip={`${t("gm.fit")}  ⇧1`} aria-label={t("gm.fit")} onClick={requestFit}>
          <I.fit size={18} aria-hidden />
        </button>
        </>}
        {showRun && (
          <button
            type="button"
            className={`cs-game-run${running ? " running" : ""}`}
            aria-label={running ? t("sim.pause") : t("sim.run")}
            onClick={() => editor.set({ running: !running })}
          >
            {running ? <I.pause size={15} aria-hidden /> : <I.play size={15} aria-hidden />}
            <span className="cs-game-run-label">{running ? t("sim.pause") : t("sim.run")}</span>
          </button>
        )}
        <button
          ref={menuTrigger}
          type="button"
          className={`cs-game-icon tip${pop === "menu" ? " on" : ""}`}
          data-tip={t("game.more")}
          aria-label={t("game.more")}
          aria-expanded={pop === "menu"}
          aria-haspopup="true"
          onClick={() => toggle("menu")}
        >
          <I.more size={18} aria-hidden />
        </button>

        {pop === "factory" && (
          <div className="cs-game-pop cs-game-pop-factory">
            <FactoryCard compact />
          </div>
        )}
        {pop === "menu" && (
          <div className="cs-game-pop cs-game-menu" role="group" aria-label={t("game.more")}>
            <p className="cs-game-menu-head">{t("gm.view")}</p>
            <div className="cs-game-menu-seg" role="group" aria-label={t("gm.view")}>
              {VIEWS.map((v) => {
                const Icon = I[v.icon];
                return (
                  <button
                    type="button"
                    key={v.id}
                    className={view === v.id ? "on" : ""}
                    aria-pressed={view === v.id}
                    onClick={() => setView(v.id)}
                  >
                    <Icon size={16} aria-hidden />
                    <span>{t(`view.${v.id}`)}</span>
                  </button>
                );
              })}
            </div>
            <p className="cs-game-menu-head">{t("game.values")}</p>
            <div className="cs-game-menu-seg" role="group" aria-label={t("game.values")}>
              {valueChoices.map((choice) => (
                <button
                  type="button"
                  key={choice.id}
                  className={values === choice.id ? "on" : ""}
                  aria-pressed={values === choice.id}
                  onClick={() => setSignalDetail(choice.id)}
                >
                  <span>{choice.label}</span>
                </button>
              ))}
            </div>
            <hr />
            <MenuItem icon="snail" label={t("gm.slowmo")} kbd="M" pressed={slowmo} onClick={() => editor.set((s) => ({ slowmo: !s.slowmo }))} />
            <MenuItem icon="waves" label={t("game.timing")} kbd="T" pressed={bottom === "waves"} onClick={() => (editor.set({ bottom: bottom === "waves" ? null : "waves" }), setPop(null))} />
            <MenuItem icon="layers" label={t("game.chips")} onClick={() => (openCircuitNavigator(), setPop(null))} />
            <MenuItem icon="reset" label={t("sim.reset")} onClick={() => (engine.reset(), setPop(null))} />
            {!level && <MenuItem icon="factory" label={t("fac.title")} onClick={() => setPop("factory")} />}
            {!level && <MenuItem icon="map" label={t("game.puzzleMap")} onClick={() => editor.set({ screen: "research", placing: null })} />}
            <hr />
            <MenuItem icon={sound ? "sound" : "mute"} label={sound ? t("gm.soundOn") : t("gm.soundOff")} pressed={sound} onClick={() => editor.set({ sound: !sound })} />
            <div className="cs-game-menu-locale">
              <I.globe size={16} aria-hidden />
              <span>{t("game.language")}</span>
              <LocalePicker compact />
            </div>
            <div className="cs-game-menu-theme"><ThemeChoices row /></div>
            <MenuItem icon="keyboard" label={t("shortcuts.title")} kbd="?" onClick={() => openModal("shortcuts")} />
            <MenuItem icon="search" label={t("gm.commands")} kbd="⌘K" onClick={() => openModal("palette")} />
            <hr />
            <MenuItem icon="download" label={t("top.export")} onClick={() => (downloadJson(project), setPop(null))} />
            {!level && <MenuItem icon="share" label={t("top.share")} onClick={() => (share(), setPop(null))} />}
          </div>
        )}
      </div>
    </header>
  );
}

function MenuItem({ icon, label, kbd, pressed, onClick }: { icon: keyof typeof I; label: string; kbd?: string; pressed?: boolean; onClick: () => void }) {
  const Icon = I[icon];
  return (
    <button type="button" className={`cs-game-menu-item${pressed ? " on" : ""}`} aria-pressed={pressed} onClick={onClick}>
      <Icon size={16} aria-hidden />
      <span>{label}</span>
      {pressed !== undefined && <I.check size={14} aria-hidden className={`cs-game-menu-check${pressed ? " on" : ""}`} />}
      {kbd && <kbd>{kbd}</kbd>}
    </button>
  );
}
