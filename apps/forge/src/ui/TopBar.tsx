import type { CSSProperties } from "react";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import {
  editor,
  engine,
  openCircuit,
  requestFit,
  setView,
  toast,
  undo,
  redo,
} from "../state/editor";
import { useStore } from "../state/store";
import { downloadJson, shareLink } from "../state/storage";
import type { ViewMode } from "../model/types";
import { I, Logo } from "./icons";
import { LocalePicker } from "./LocalePicker";
import { useT } from "./useT";
import { openPartPicker, viewport } from "../canvas/place";
import { SignalToggle, SignalDetailChoices } from "./SignalToggle";
import { openCircuitNavigator } from "./CircuitNavigator";
import { MAX_ZOOM, MIN_ZOOM, zoomAt } from "../canvas/Canvas2D";
import { editorChromeCopy } from "./editorChromeCopy";
import { navigatorText } from "./circuitNavigatorCopy";
import { cancelPlacing } from "./game/placing";
import { ChromeDisclosure } from "./ChromeDisclosure";
import "./editorChrome.css";
import { isFirstPixelProject } from "../game/firstPixel";
import { startDemoRecording } from "../state/circuitDemo";

const VIEWS: { id: ViewMode; icon: keyof typeof I; key: string }[] = [
  { id: "2d", icon: "schematic", key: "1" },
  { id: "iso", icon: "iso", key: "2" },
  { id: "3d", icon: "cube", key: "3" },
  { id: "pcb", icon: "board", key: "4" },
];

export function TopBar({
  panelsOpen,
  onTogglePanels,
  panelsId,
  onShowCircuitDetails,
}: {
  panelsOpen: boolean;
  onTogglePanels: () => void;
  panelsId: string;
  onShowCircuitDetails?: () => void;
}) {
  const t = useT();
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const trail = useStore(editor, (s) => s.trail);
  const view = useStore(editor, (s) => s.view);
  const fromCourse = useStore(editor, (s) => s.fromCourse);
  const locale = useStore(editor, (s) => s.locale);
  const [name, setName] = useState(project.name);
  const nameCancelled = useRef(false);
  useEffect(() => setName(project.name), [project.name]);
  const circuit = project.circuits[active]!;
  const learning = isFirstPixelProject(project) && active === project.main;
  const viewLabel = view === "2d" ? "2D" : view === "iso" ? "2.5D" : view === "pcb" ? editorChromeCopy(locale, "board") : "3D";

  return (
    <header className="topbar cs-editor-topbar">
      <button
        className="brand tip"
        data-tip={t("top.home")}
        aria-label={t("top.home")}
        onClick={() => editor.set({ screen: "home" })}
      >
        <Logo />
      </button>
      {fromCourse && (
        <button
          className="btn sm back-course"
          aria-label={t("top.course")}
          onClick={() => editor.set({ screen: "course", fromCourse: false })}
        >
          <I.arrowLeft size={13} /> <span className="lbl">{t("top.course")}</span>
        </button>
      )}
      <div className="crumbs">
        {trail.map((id) => (
          <span key={id} className="forge-layout-display-contents">
            <button className="crumb" onClick={() => openCircuit(id)}>
              {id === project.main ? project.name : project.circuits[id]?.name}
            </button>
            <span className="sep">/</span>
          </span>
        ))}
        {active === project.main ? (
          <input
            className="crumb-input"
            aria-label={t("top.projectName")}
            value={name}
            onFocus={() => {
              nameCancelled.current = false;
            }}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229) return;
              if (e.key === "Escape") {
                nameCancelled.current = true;
                setName(project.name);
                e.currentTarget.blur();
              } else if (e.key === "Enter") e.currentTarget.blur();
            }}
            onBlur={() => {
              if (nameCancelled.current) return;
              if (editor.get().project.id !== project.id) return;
              const nextName = name.trim() || project.name;
              setName(nextName);
              if (nextName === project.name) return;
              editor.set((s) => ({
                project: {
                  ...s.project,
                  name: nextName,
                  updatedAt: Date.now(),
                },
              }));
            }}
          />
        ) : (
          <span className="crumb current">
            <span
              className={`chip-dot forge-layout-margin-right-6px${circuit.color != null ? " forge-layout-background" : ""}`}
              style={{ "--forge-layout-background": circuit.color } as CSSProperties}
            />
            {circuit.name}
          </span>
        )}
      </div>

      <div className="center cs-editor-view-controls">
        <ChromeDisclosure label={t("gm.view")} triggerClassName="cs-view-trigger"
          triggerLabel={`${t("gm.view")} ${viewLabel}`}
          trigger={<span>{t("gm.view")} <strong>{viewLabel}</strong></span>}>
          {(close) => <>
            <div className="cs-view-choices" role="group" aria-label={t("gm.view")}>
              {VIEWS.map((v) => {
                const Icon = I[v.icon];
                return <button key={v.id} type="button" className="cs-chrome-option" aria-label={t(`view.${v.id}`)} aria-pressed={view === v.id}
                  onClick={() => { setView(v.id); close(); }}>
                  <Icon size={17} aria-hidden /><span>{t(`view.${v.id}`)}</span><kbd>{v.key}</kbd>{view === v.id && <I.check size={15} aria-hidden />}
                </button>;
              })}
            </div>
            <button className="cs-chrome-option cs-pro-panels-toggle" type="button"
              aria-label={t("left.parts")} aria-expanded={panelsOpen}
              aria-controls={`${panelsId}-parts`} onClick={() => { onTogglePanels(); close(); }}>
              <I.panel size={17} aria-hidden /><span>{t("left.parts")}</span>{panelsOpen && <I.check size={15} aria-hidden />}
            </button>
          </>}
        </ChromeDisclosure>
        {learning ? <ChromeDisclosure label={editorChromeCopy(locale, "tools")} triggerClassName="cs-learning-tools" trigger={<span>{editorChromeCopy(locale, "tools")}</span>}>
          {(close) => <>
            <button type="button" className="cs-chrome-option" aria-label={t("tool.add")} onClick={() => {
              close();
              if (view === "2d") openPartPicker();
              else if (!panelsOpen) onTogglePanels();
            }}><I.plus size={17} aria-hidden /><span>{t("tool.add")}</span><kbd>/</kbd></button>
            <div className="cs-chrome-divider" />
            <SignalDetailChoices />
            <div className="cs-chrome-divider" />
            <AnalysisActions close={close} onShowCircuitDetails={onShowCircuitDetails} />
          </>}
        </ChromeDisclosure> : <><SignalToggle /><AnalyzeOptions onShowCircuitDetails={onShowCircuitDetails} /></>}
      </div>

      <div className="forge-right">
        <SimControls />
        <ProjectOptions />
      </div>
    </header>
  );
}

function AnalyzeOptions({ onShowCircuitDetails }: { onShowCircuitDetails?: () => void }) {
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const slowmo = useStore(editor, (s) => s.slowmo);
  const label = editorChromeCopy(locale, "analyze");
  return <ChromeDisclosure label={label} triggerClassName="cs-analyze-trigger"
    triggerDescription={slowmo ? t("sim.slowmo") : undefined}
    trigger={<span className="cs-analysis-label" data-slowmo={slowmo || undefined}>{slowmo && <I.snail size={16} aria-hidden />}<span>{label}</span></span>}>
    {(close) => <AnalysisActions close={close} onShowCircuitDetails={onShowCircuitDetails} />}
  </ChromeDisclosure>;
}

function AnalysisActions({ close, onShowCircuitDetails }: { close: () => void; onShowCircuitDetails?: () => void }) {
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const bottom = useStore(editor, (s) => s.bottom);
  const slowmo = useStore(editor, (s) => s.slowmo);
  const hasClock = useSyncExternalStore(engine.subscribe, () => engine.hasClock());
  return <>
      {([{ id: "waves", icon: "waves" }, { id: "table", icon: "table" }, { id: "verilog", icon: "code" }] as const).map(({ id, icon }) => {
        const Icon = I[icon];
        return <button key={id} type="button" className="cs-chrome-option" aria-pressed={bottom === id}
          onClick={() => { editor.set({ bottom: id }); close(); }}><Icon size={17} aria-hidden /><span>{t(`bottom.${id}`)}</span>{bottom === id && <I.check size={15} aria-hidden />}</button>;
      })}
      <button type="button" className="cs-chrome-option" onClick={() => { close(); openCircuitNavigator(); }}>
        <I.layers size={17} aria-hidden /><span>{navigatorText(locale, "title")}</span>
      </button>
      {onShowCircuitDetails && <button type="button" className="cs-chrome-option" onClick={() => { close(); onShowCircuitDetails(); }}>
        <I.panel size={17} aria-hidden /><span>{editorChromeCopy(locale, "circuitDetails")}</span>
      </button>}
      <div className="cs-chrome-divider" />
      <button type="button" className="cs-chrome-option" aria-label={t("sim.step")} disabled={!hasClock} title={hasClock ? t("sim.step") : t("sim.needsClock")}
        onClick={() => engine.tick()}><I.step size={17} aria-hidden /><span>{t("sim.step")}</span><kbd>.</kbd></button>
      <button type="button" className="cs-chrome-option" aria-label={t("sim.slowmo")} aria-pressed={slowmo}
        onClick={() => editor.set({ slowmo: !slowmo, ...(!slowmo ? { running: false } : {}) })}><I.snail size={17} aria-hidden /><span>{editorChromeCopy(locale, "slow")}</span>{slowmo && <I.check size={15} aria-hidden />}</button>
    </>;
}

const SPEEDS = [0.5, 1, 2, 5, 10, 30, 32, 100, 250, 1000];

/** A disclosure of secondary project controls, using native controls rather than menu-item semantics. */
function ProjectOptions() {
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const sound = useStore(editor, (s) => s.sound);
  const speed = useStore(editor, (s) => s.speed);
  const project = useStore(editor, (s) => s.project);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const id = useId();
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const hasClock = engine.hasClock();
  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };
  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLButtonElement>("button")?.focus();
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", outside);
    return () => window.removeEventListener("pointerdown", outside);
  }, [open]);
  const share = async () => {
    close();
    const url = await shareLink(project);
    try {
      await navigator.clipboard.writeText(url);
      toast(t("toast.shareCopied"), "ok");
    } catch {
      prompt("Share link", url);
    }
  };
  return (
    <div
      ref={root}
      className="cs-project-options"
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget as Node))
          setOpen(false);
      }}
      onKeyDown={(event) => {
        if (!open) return;
        event.stopPropagation();
        if (event.key === "Escape" && open) {
          event.preventDefault();
          close();
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        className="btn cs-project-options-trigger"
        aria-label={editorChromeCopy(locale, "options")}
        aria-expanded={open}
        aria-controls={id}
        aria-haspopup="dialog"
        title={editorChromeCopy(locale, "options")}
        onClick={() => setOpen(!open)}
      >
        <I.more size={18} />
        <span>{editorChromeCopy(locale, "project")}</span>
      </button>
      {open && (
        <section
          ref={panel}
          id={id}
          className="cs-project-options-panel"
          role="dialog"
          aria-label={editorChromeCopy(locale, "options")}
        >
          <div className="cs-project-options-heading">
            <strong>{editorChromeCopy(locale, "options")}</strong>
            <button type="button" className="icon-btn" aria-label={t("gm.close")} onClick={close}>
              <I.x size={16} />
            </button>
          </div>
          <button
            type="button"
            className="cs-project-option"
            onClick={() => {
              downloadJson(project);
              close();
            }}
          >
            <I.download size={17} />
            {t("top.export")}
          </button>
          <button type="button" className="cs-project-option" onClick={share}>
            <I.share size={17} />
            {t("top.share")}
          </button>
          <button type="button" className="cs-project-option" onClick={() => { close(); startDemoRecording(); }}>
            <I.play size={17} />
            {locale === "pt" ? "Gravar demonstração…" : "Record a demo…"}
          </button>
          <div className="cs-project-options-section">
            <button
              type="button"
              className="cs-project-option"
              aria-label={sound ? t("gm.soundOn") : t("gm.soundOff")}
              aria-pressed={sound}
              onClick={() => editor.set({ sound: !sound })}
            >
              {sound ? <I.sound size={17} /> : <I.mute size={17} />}
              {sound ? t("gm.soundOn") : t("gm.soundOff")}
            </button>
            <div className="cs-project-option cs-project-language">
              <span>{editorChromeCopy(locale, "language")}</span>
              <LocalePicker />
            </div>
          </div>
          <div className="cs-project-options-section" role="group" aria-label={t("sim.controls")}>
            <label className="cs-project-option" htmlFor={`${id}-speed`}>
              <span>{t("sim.speed")}</span>
              <select
                id={`${id}-speed`}
                value={speed}
                disabled={!hasClock}
                title={hasClock ? t("sim.speed") : t("sim.needsClock")}
                onChange={(event) => editor.set({ speed: Number(event.target.value) })}
              >
                {SPEEDS.map((s) => (
                  <option key={s} value={s}>
                    {s} Hz
                  </option>
                ))}
              </select>
            </label>
            <div className="cs-project-option">
              <span>{t("sim.clockTicks")}</span>
              <output title={t("sim.clockTicks")}>{Math.floor(engine.ticks / 2)}</output>
            </div>
            <button type="button" className="cs-project-option" onClick={() => engine.reset()}>
              <I.reset size={17} />
              {t("sim.reset")}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

function SimControls() {
  const t = useT();
  const running = useStore(editor, (s) => s.running);
  const slowmo = useStore(editor, (s) => s.slowmo);
  const busy = useSyncExternalStore(engine.subscribe, () => engine.busy);
  const hasClock = useSyncExternalStore(engine.subscribe, () => engine.hasClock());
  const locale = useStore(editor, (s) => s.locale);
  const runLabel = running ? t("sim.pause") : t("sim.run");
  const clockHelp = hasClock || slowmo ? undefined : t("sim.needsClock");
  return (
    <div
      className="sim-controls"
      role="group"
      aria-label={t("sim.controls")}
      aria-description={clockHelp}
      title={clockHelp}
    >
      {hasClock || slowmo ? (
        <>
          <button
            className={`icon-btn tip${running ? " on" : ""}`}
            type="button"
            data-tip={clockHelp ?? `${runLabel}  ⇧Space`}
            aria-label={runLabel}
            onClick={() => editor.set({ running: !running })}
            disabled={!hasClock && !slowmo}
          >
            {running ? <I.pause size={15} aria-hidden /> : <I.play size={15} aria-hidden />}
            <span className="cs-clock-label">
              <span aria-hidden>{t("sim.run")}</span>
              <span aria-hidden>{t("sim.pause")}</span>
              <span>{runLabel}</span>
            </span>
          </button>
        </>
      ) : (
        <span
          className="cs-sim-live"
          title={editorChromeCopy(locale, "liveHint")}
          aria-description={editorChromeCopy(locale, "liveHint")}
        >
          <I.check size={13} />
          {editorChromeCopy(locale, "live")}
        </span>
      )}
      {slowmo && <button className="icon-btn tip" type="button" aria-label={editorChromeCopy(locale, "nextGate")}
        title={editorChromeCopy(locale, "propagationHint")} disabled={!busy || running} onClick={() => engine.stepWave()}>
        <I.step size={15} aria-hidden /><span>{editorChromeCopy(locale, "nextGate")}</span>
      </button>}
    </div>
  );
}

/** The canvas tool strip. `game` is the Workshop's slim vertical rail (zoom lives on the wheel / pinch there). */
export function Toolbar({ game = false, onAdd = openPartPicker }: { game?: boolean; onAdd?: () => void }) {
  const t = useT();
  const tool = useStore(editor, (s) => s.tool);
  const zoom = useStore(editor, (s) => s.camera.zoom);
  const view = useStore(editor, (s) => s.view);
  const bottom = useStore(editor, (s) => s.bottom);
  const locale = useStore(editor, (s) => s.locale);
  const canUndo = useStore(editor, (s) => s.past.length > 0);
  const canRedo = useStore(editor, (s) => s.future.length > 0);
  const firstWire = useStore(editor, (s) => s.project.levelId === "wire");
  const learning = useStore(editor, (s) => isFirstPixelProject(s.project) && s.active === s.project.main);
  if (view === "pcb" || (game && view !== "2d")) return null;
  const zoomBy = (f: number) =>
    editor.set((s) => ({ camera: zoomAt(s.camera, viewport.w / 2, viewport.h / 2, f) }));
  return (
    <div
      className={`toolbar${game ? " gm-rail" : " cs-pro-toolbar"}`}
      role="group"
      aria-label={t("gm.commands")}
    >
      {view === "2d" && <><button
        className={`icon-btn tip${tool === "select" ? " on" : ""}`}
        data-tip={`${t("tool.select")}  V`}
        aria-label={t("tool.select")}
        aria-pressed={tool === "select"}
        onClick={() => {
          if (!game) cancelPlacing();
          editor.set({ tool: "select" });
        }}
      >
        <I.select size={17} />
        {!game && <span className="cs-tool-label">{t("tool.select")}</span>}
      </button>
      {!learning && <button
        className={`icon-btn tip${tool === "hand" ? " on" : ""}`}
        data-tip={`${t("tool.hand")}  H`}
        aria-label={t("tool.hand")}
        aria-pressed={tool === "hand"}
        onClick={() => {
          if (!game) cancelPlacing();
          editor.set({ tool: "hand" });
        }}
      >
        <I.hand size={17} />
        {!game && <span className="cs-tool-label">{t("tool.hand")}</span>}
      </button>}
      <button
        className={`icon-btn tip cs-wire-tool${tool === "wire" ? " on" : ""}`}
        data-tip={`${t("tool.wire")}  W`}
        aria-label={t("tool.wire")}
        aria-pressed={tool === "wire"}
        onClick={() => {
          if (!game) cancelPlacing();
          editor.set({ tool: "wire" });
        }}
      >
        <I.wire size={17} />
        {!game && <span className="cs-tool-label">{t("tool.wire")}</span>}
      </button></>}
      {!firstWire && !learning && (
        <>
          {view === "2d" && <div className="divider" />}
          <button
            className={`icon-btn tip${game ? "" : " cs-add-tool"}`}
            data-tip={`${t("tool.add")}  /`}
            aria-label={t("tool.add")}
            onClick={onAdd}
          >
            <I.plus size={18} />
            {!game && <span>{t("tool.add")}</span>}
          </button>
          {game && (
            <button
              className="icon-btn tip"
              data-tip={`${t("bottom.waves")}  T`}
              aria-label={t("bottom.waves")}
              aria-pressed={bottom === "waves"}
              onClick={() => editor.set({ bottom: bottom === "waves" ? null : "waves" })}
            >
              <I.waves size={17} />
            </button>
          )}
        </>
      )}
      {!game && (
        <>
          <div className="divider" />
          <button
            type="button"
            className="icon-btn tip"
            aria-label={navigatorText(locale, "undo")}
            data-tip={navigatorText(locale, "undo")}
            onClick={undo}
            disabled={!canUndo}
          >
            <I.reset size={17} />
            <span className="cs-history-label">{navigatorText(locale, "undo")}</span>
          </button>
          <button
            type="button"
            className="icon-btn tip cs-editor-redo"
            aria-label={navigatorText(locale, "redo")}
            data-tip={navigatorText(locale, "redo")}
            onClick={redo}
            disabled={!canRedo}
          >
            <I.reset size={17} />
            <span className="cs-history-label">{navigatorText(locale, "redo")}</span>
          </button>
        </>
      )}
      {game || (learning && view === "2d") ? (
        <button
          className="icon-btn tip"
          data-tip={`${t("gm.fit")}  ⇧1`}
          aria-label={t("gm.fit")}
          onClick={requestFit}
        >
          <I.fit size={17} />
        </button>
      ) : view === "2d" ? (
        <ZoomControls zoom={zoom} zoomBy={zoomBy} />
      ) : null}
    </div>
  );
}

function ZoomControls({ zoom, zoomBy }: { zoom: number; zoomBy: (f: number) => void }) {
  const t = useT();
  return (
    <>
      <div className="divider" />
      <button
        className="icon-btn tip"
        data-tip={t("tool.zoomOut")}
        aria-label={t("tool.zoomOut")}
        onClick={() => zoomBy(1 / 1.25)}
        disabled={zoom <= MIN_ZOOM}
      >
        <I.minus size={16} />
      </button>
      <button
        className="forge-zoom tip"
        data-tip={`${t("gm.fit")}  ⇧1`}
        aria-label={t("gm.fit")}
        onClick={requestFit}
      >
        {Math.round((zoom * 100) / 1.6)}%
      </button>
      <button
        className="icon-btn tip"
        data-tip={t("tool.zoomIn")}
        aria-label={t("tool.zoomIn")}
        onClick={() => zoomBy(1.25)}
        disabled={zoom >= MAX_ZOOM}
      >
        <I.plus size={16} />
      </button>
    </>
  );
}
