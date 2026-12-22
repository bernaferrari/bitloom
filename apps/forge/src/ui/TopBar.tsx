import {isDuo} from "../game/duoPrograms";
import {instanceLabel} from "../model/vectorLanes";
import {HistoryControl} from "./HistoryControl";
import {VectorRunner} from "./VectorRunner";
import { isPixelComputer } from "../game/pixelComputer";
import { isCoreArray } from "../game/coreArray";
import {isPipelineCpu} from "../game/pipelineCpu";
import { withDisplayPins } from "../interop/logisim/displayBus";
import { downloadCirc } from "../interop/logisim/download";
import type { CSSProperties, ReactNode } from "react";
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  clockCycles, timeline,
  editor,
  emptyProject,
  engine,
  loadProject,
  stepClock,
  openCircuit,
  requestFit,
  setView,
  undo,
  redo,
} from "../state/editor";
import { useStore } from "../state/store";
import { circuitTiming, formatHz, formatPs } from "../sim/timing";
import { circuitArea, formatArea } from "../sim/area";
import { downloadJson, flushPendingSave } from "../state/storage";
import type { ViewMode } from "../model/types";
import { tx, type Locale } from "../i18n";
import { isStarter, openStarter } from "../state/starter";
import { I } from "./icons";
import { LocalePicker } from "./LocalePicker";
import { ThemeChoices } from "./ThemePicker";
import { useT } from "./useT";
import { openPartPicker, viewport } from "../canvas/place";
import { SignalDetailChoices } from "./SignalToggle";
import { openCircuitNavigator } from "./CircuitNavigator";
import { MAX_ZOOM, MIN_ZOOM, zoomAt } from "../canvas/Canvas2D";
import { editorChromeCopy } from "./editorChromeCopy";
import { navigatorText } from "./circuitNavigatorCopy";
import { cancelPlacing } from "./game/placing";
import { PartsBar } from "./PartsBar";
import "./editorChrome.css";
import "./partsBar.css";
import { isMips } from "../game/mips";
import { isFirstPixelProject } from "../game/firstPixel";
import { startDemoRecording } from "../state/circuitDemo";
import { ShareButton } from "./share/SharePopover";
import { getVolume, setVolume, sfx } from "./sound";
import { openForgeFile } from "./share/ShareNotice";

const VIEWS: { id: ViewMode; icon: keyof typeof I; key: string }[] = [
  { id: "2d", icon: "schematic", key: "1" },
  { id: "iso", icon: "iso", key: "2" },
  { id: "3d", icon: "cube", key: "3" },
  { id: "pcb", icon: "board", key: "4" },
];

export function TopBar({
  focused, onFocusMode,
  panelsOpen,
  onTogglePanels,
  panelsId,
  onShowCircuitDetails,
  collaboration,
}: {
  panelsOpen: boolean;
  onTogglePanels: () => void;
  panelsId: string;
  onShowCircuitDetails?: () => void;
  collaboration?: ReactNode;
  focused?: boolean;
  onFocusMode?: () => void;
}) {
  const t = useT();
  const locale = useStore(editor, s => s.locale);
  const focusLabel = tx({en:"Focus mode",pt:"Modo foco",hi:"फ़ोकस मोड",fr:"Mode concentration","zh-TW":"專注模式","zh-CN":"专注模式"}, locale);
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const trail = useStore(editor, (s) => s.trail);
  const instances = useStore(editor, (s) => s.instanceTrail);
  const mips = (isMips(project) || isPipelineCpu(project) || isDuo(project) || isCoreArray(project) || isPixelComputer(project));
  const foldTrail = mips && trail.length > 3;
  const crumbName = (id: string, index: number) => {
    if (id === project.main) return mips && project.name === "Mini MIPS · 32-bit" ? project.circuits[id]?.name : project.name;
    const parent = trail[index - 1];
    const lane=isPixelComputer(project) && instanceLabel(instances.slice(0,index));
    if(lane) return lane;
    const label = parent && project.circuits[parent]?.parts.find(part => part.id === instances[index - 1])?.label;
    return label || project.circuits[id]?.name;
  };
  const fromCourse = useStore(editor, (s) => s.fromCourse);
  const [name, setName] = useState(project.name);
  const nameCancelled = useRef(false);
  useEffect(() => setName(project.name), [project.name]);
  const circuit = project.circuits[active]!;
  const learning = isFirstPixelProject(project) && active === project.main;

  return (
    <header className="topbar cs-editor-topbar">
      <button
        className="brand tip"
        data-tip={t("top.home")}
        aria-label={t("top.home")}
        onClick={() => editor.set({ screen: "home" })}
      >
        <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
          <rect width="32" height="32" rx="9" fill="var(--accent)" />
          <path d="M8 8v12a4 4 0 0 0 4 4h7M14 8v7a3 3 0 0 0 3 3h7" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <circle cx="23" cy="9" r="3" fill="currentColor" />
        </svg>
        <strong>Logigood</strong>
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
      <div className="crumbs" data-processor-trail={mips && trail.length ? "" : undefined}>
        <span aria-hidden>/</span>
        {trail.map((id, index) => foldTrail && index > 0 && index < trail.length - 1 ? (
          index === 1 && (
            <span key="ancestors" className="forge-layout-display-contents">
              <select
                data-ancestors=""
                aria-label="Open parent circuit"
                title="Open parent circuit"
                value=""
                onChange={(event) => openCircuit(event.target.value)}
              >
                <option value="" disabled>…</option>
                {trail.slice(1, -1).map((parent, i) => (
                  <option key={parent} value={parent}>{crumbName(parent, i + 1)}</option>
                ))}
              </select>
              <span className="sep">/</span>
            </span>
          )
        ) : (
          <span key={id} className="forge-layout-display-contents">
            <button className="crumb" title={crumbName(id, index)} aria-label={crumbName(id, index)} onClick={() => openCircuit(id)}>
              {mips && id === project.main ? (
                <>
                  <I.layers size={17} />
                  <span>{crumbName(id, index)}</span>
                </>
              ) : crumbName(id, index)}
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
            {crumbName(active, trail.length)}
          </span>
        )}
      </div>

      <div className="forge-right">
        <CanvasViewSwitch />
        {onFocusMode && <button type="button" className="icon-btn tip" data-focus-mode=""
          aria-pressed={focused} aria-label={focusLabel} aria-keyshortcuts="Meta+Backslash Control+Backslash"
          data-tip={focusLabel + " · ⌘/Ctrl + \\"} onClick={onFocusMode}>
          <I.panel size={18} />
        </button>}
        <SimControls />
        {collaboration}
        {!learning && <ShareButton />}
        <MoreMenu learning={learning} panelsOpen={panelsOpen} panelsId={panelsId} onTogglePanels={onTogglePanels} onShowCircuitDetails={onShowCircuitDetails} />
      </div>
    </header>
  );
}

/** The spatial view is a core editing choice, not an advanced preference. */
function CanvasViewSwitch() {
  const t = useT();
  const view = useStore(editor, state => state.view);
  return <div className="cs-canvas-view-switch" role="group" aria-label={t("gm.view")}>
    {VIEWS.filter(option => option.id !== "pcb").map(option => <button key={option.id} type="button"
      aria-label={t(`view.${option.id}`)} aria-pressed={view === option.id}
      title={`${t(`view.${option.id}`)} · ⌥${option.key}`} onClick={() => setView(option.id)}>
      {option.id === "2d" ? <I.schematic size={16}/> : option.id === "iso" ? <I.iso size={16}/> : <I.cube size={16}/>}
      {option.id === "iso" ? "2.5D" : option.id.toUpperCase()}
    </button>)}
  </div>;
}

const VIEW_LABEL: Record<ViewMode, (locale: Locale, t: (key: string) => string) => string> = {
  "2d": (locale) => editorChromeCopy(locale, "view2d"),
  iso: (_, t) => t("view.iso"),
  "3d": (_, t) => t("view.3d"),
  pcb: (locale) => editorChromeCopy(locale, "board"),
};

function openRecentProjects() {
  if (!flushPendingSave()) return;
  editor.set({ screen: "home" });
  requestAnimationFrame(() => {
    const heading = document.getElementById("home-recent-title") ?? document.getElementById("home-recent-empty-title");
    if (!heading) return;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: "center" });
  });
}

/** Everything that is not building or running lives behind one "More" button. */
function MoreMenu({ learning, panelsOpen, panelsId, onTogglePanels, onShowCircuitDetails }: {
  learning: boolean;
  panelsOpen: boolean;
  panelsId: string;
  onTogglePanels: () => void;
  onShowCircuitDetails?: () => void;
}) {
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const sound = useStore(editor, (s) => s.sound);
  const view = useStore(editor, (s) => s.view);
  const bottom = useStore(editor, (s) => s.bottom);
  const slowmo = useStore(editor, (s) => s.slowmo);
  const project = useStore(editor, (s) => s.project);
  const [open, setOpen] = useState(false);
  const [vectors,showVectors]=useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const id = useId();
  const text = (key: Parameters<typeof editorChromeCopy>[1]) => editorChromeCopy(locale, key);
  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };
  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLButtonElement>("[aria-pressed='true'], button")?.focus();
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", outside);
    return () => window.removeEventListener("pointerdown", outside);
  }, [open]);
  const run = (action: () => void) => () => {
    close();
    action();
  };
  const analysis = [
    { id: "waves", icon: "waves", key: "T" },
    { id: "table", icon: "table", key: "Y" },
    { id: "verilog", icon: "code", key: "E" },
  ] as const;
  return (
    <div
      ref={root}
      className="cs-more"
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget as Node)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (!open) return;
        event.stopPropagation();
        if (event.key === "Escape") {
          event.preventDefault();
          close();
        }
      }}
    >
      {vectors&&<VectorRunner project={project} close={()=>showVectors(false)}/>}
      <button
        ref={trigger}
        type="button"
        className="cs-more-trigger"
        aria-label={text("more")}
        aria-expanded={open}
        aria-controls={id}
        aria-haspopup="dialog"
        onClick={() => setOpen(!open)}
      >
        <I.more size={20} aria-hidden />
        <span>{text("more")}</span>
      </button>
      {open && (
        <section ref={panel} id={id} className="cs-more-panel cs-project-options-panel" role="dialog" aria-label={text("more")}>
          <div className="cs-more-col">
            {learning && (
              <button type="button" className="cs-chrome-option" aria-label={t("tool.add")} aria-expanded={panelsOpen} aria-controls={`${panelsId}-parts`} onClick={run(() => {
                if (editor.get().view === "2d") openPartPicker();
                else if (!panelsOpen) onTogglePanels();
              })}>
                <I.plus size={18} aria-hidden /><span>{t("tool.add")}</span><kbd>/</kbd>
              </button>
            )}
            <h3 className="cs-more-label">{t("gm.view")}</h3>
            <div className="cs-more-views" role="group" aria-label={t("gm.view")}>
              {VIEWS.map((v) => {
                const Icon = I[v.icon];
                const label = VIEW_LABEL[v.id](locale, t);
                return (
                  <button key={v.id} type="button" className="cs-more-view" aria-label={t(`view.${v.id}`)} aria-pressed={view === v.id} title={`${label}  ⌥${v.key}`} onClick={run(() => setView(v.id))}>
                    <Icon size={20} aria-hidden />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
            <SignalDetailChoices />
            <InfoViewChoices />
            <h3 className="cs-more-label">{text("analyze")}</h3>
            <CircuitCost />
            {analysis.map(({ id: tab, icon, key }) => {
              const Icon = I[icon];
              return (
                <button key={tab} type="button" className="cs-chrome-option" aria-pressed={bottom === tab} onClick={run(() => editor.set({ bottom: bottom === tab ? null : tab }))}>
                  <Icon size={18} aria-hidden /><span>{t(`bottom.${tab}`)}</span><kbd>{key}</kbd>
                </button>
              );
            })}
            <button type="button" className="cs-chrome-option" onClick={run(openCircuitNavigator)}>
              <I.layers size={18} aria-hidden /><span>{navigatorText(locale, "title")}</span>
            </button>
            {onShowCircuitDetails && (
              <button type="button" className="cs-chrome-option" onClick={run(onShowCircuitDetails)}>
                <I.panel size={18} aria-hidden /><span>{text("circuitDetails")}</span>
              </button>
            )}
            <button type="button" className="cs-chrome-option" aria-pressed={slowmo} title={text("slowHint")} onClick={() => editor.set({ slowmo: !slowmo, ...(!slowmo ? { running: false } : {}) })}>
              <I.snail size={18} aria-hidden /><span>{text("slow")}</span><kbd>M</kbd>
            </button>
            <p className="hint">{text("slowHint")}</p>
          </div>
          <div className="cs-more-col">
            <h3 className="cs-more-label">{text("file")}</h3>
            <button type="button" className="cs-chrome-option" onClick={run(openRecentProjects)} aria-describedby={`${id}-autosave`}>
              <I.home size={18} aria-hidden /><span>{text("recentProjects")}</span>
            </button>
            <p className="hint" id={`${id}-autosave`}>{text(isStarter(project) ? "temporaryStarter" : "localAutosave")}</p>
            <button type="button" className="cs-chrome-option" onClick={run(() => loadProject(emptyProject()))}>
              <I.filePlus size={18} aria-hidden /><span>{text("newCircuit")}</span>
            </button>
            <button type="button" className="cs-chrome-option" onClick={run(openStarter)}>
              <I.flask size={18} aria-hidden /><span>{tx({en:"Try the half adder",pt:"Testar o meio somador",hi:"हाफ़ ऐडर आज़माएँ",fr:"Essayer le demi-additionneur","zh-TW":"試用半加器","zh-CN":"试用半加器"},locale)}</span>
            </button>
            <button type="button" className="cs-chrome-option" onClick={run(openForgeFile)}>
              <I.folder size={18} aria-hidden /><span>{text("openFile")}</span>
            </button>
            <button type="button" className="cs-chrome-option" onClick={run(() => downloadJson(project))}>
              <I.download size={18} aria-hidden /><span>{text("download")}</span>
            </button>
            <button type="button" className="cs-chrome-option" onClick={run(()=>showVectors(true))}><I.flask size={18}/><span>Test vectors</span></button>
            <button type="button" className="cs-chrome-option" onClick={run(() => downloadCirc(isPixelComputer(project) ? withDisplayPins(project) : project))}>
              <I.download size={18} aria-hidden /><span>Export Logisim .circ{isPixelComputer(project) && " · display as pins"}</span>
            </button>
            <button type="button" className="cs-chrome-option" onClick={run(startDemoRecording)}>
              <I.play size={18} aria-hidden /><span>{text("recordDemo")}</span>
            </button>
            <h3 className="cs-more-label">{text("settings")}</h3>
            <button type="button" className="cs-chrome-option" role="switch" aria-checked={sound} aria-label={text("sound")} onClick={() => editor.set({ sound: !sound })}>
              {sound ? <I.sound size={18} aria-hidden /> : <I.mute size={18} aria-hidden />}<span>{text("sound")}</span><span className="cs-more-switch" aria-hidden />
            </button>
            {sound && <VolumeSlider label={text("volume")} />}
            <div className="cs-chrome-option cs-more-language">
              <I.globe size={18} aria-hidden /><span>{text("language")}</span>
              <LocalePicker />
            </div>
            <div className="cs-chrome-option cs-more-theme"><ThemeChoices row /></div>
            <button type="button" className="cs-chrome-option" onClick={run(() => editor.set({ shortcuts: true }))}>
              <I.keyboard size={18} aria-hidden /><span>{t("shortcuts.title")}</span><kbd>?</kbd>
            </button>
            <button type="button" className="cs-chrome-option" onClick={run(() => editor.set({ palette: true }))}>
              <I.search size={18} aria-hidden /><span>{text("commands")}</span><kbd>⌘K</kbd>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

/** One master volume, remembered across visits (src/ui/sound.ts). */
function VolumeSlider({ label }: { label: string }) {
  const [value, setValue] = useState(() => Math.round(getVolume() * 100));
  return (
    <label className="cs-chrome-option cs-more-volume">
      <span className="cs-more-volume-label">{label}</span>
      <input
        type="range"
        min={0}
        max={100}
        step={5}
        value={value}
        aria-label={label}
        onChange={(event) => {
          const next = Number(event.target.value);
          setValue(next);
          setVolume(next / 100);
        }}
        onPointerUp={() => sfx("click")}
        onKeyUp={() => sfx("click")}
      />
    </label>
  );
}

/** Cities: Skylines-style info views tint the board to answer one question at a glance. */
function InfoViewChoices() {
  const locale = useStore(editor, (s) => s.locale);
  const timing = useStore(editor, (s) => s.timingView);
  const id = useId();
  const text = (key: Parameters<typeof editorChromeCopy>[1]) => editorChromeCopy(locale, key);
  const choices = [
    { value: false, label: text("infoOff"), hint: undefined },
    { value: true, label: text("infoTiming"), hint: text("infoTimingHint") },
  ];
  return (
    <fieldset className="cs-signal-detail-choices cs-info-view" aria-label={text("infoView")}>
      <legend className="cs-learning-tool-label">{text("infoView")}</legend>
      <div className="cs-signal-detail-options">
        {choices.map((choice) => (
          <label key={String(choice.value)} className="cs-signal-detail-choice" title={choice.hint}>
            <input type="radio" name={`${id}-info`} aria-label={choice.label} checked={timing === choice.value} onChange={() => editor.set({ timingView: choice.value })} />
            <span><strong>{choice.label}</strong></span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const SPEEDS = [0.5, 1, 2, 5, 10, 32, 100, 250, 1000];

/** Everything that drives time sits together: run, step, speed, the cycle count and reset. */
function SimControls() {
  const t = useT();
  const running = useStore(editor, (s) => s.running);
  const slowmo = useStore(editor, (s) => s.slowmo);
  const speed = useStore(editor, (s) => s.speed);
  const locale = useStore(editor, (s) => s.locale);
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const busy = engine.busy;
  const hasClock = engine.hasClock();
  const runLabel = running ? t("sim.pause") : t("sim.run");
  const clockHelp = hasClock || slowmo ? undefined : editorChromeCopy(locale, "liveHint");
  const speedId = useId();

  return (
    <div className="sim-controls cs-sim-cluster" role="group" aria-label={t("sim.controls")} data-running={running || undefined} data-simulation-mode={slowmo ? "propagation" : hasClock ? "clock" : "live"}>
      {hasClock || slowmo ? (
        <button
          className={`icon-btn tip cs-sim-run${running ? " on" : ""}`}
          type="button"
          data-tip={`${runLabel}  ⇧Space`}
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
      ) : (
        <span className="cs-sim-live tip" data-tip={clockHelp} aria-description={clockHelp}>
          <span className="cs-sim-live-dot" aria-hidden />
          {editorChromeCopy(locale, "live")}
        </span>
      )}
      {hasClock && (
        <>
          <button
            className="icon-btn tip"
            type="button"
            data-tip={`${editorChromeCopy(locale, "stepHint")}  .`}
            aria-label={t("sim.step")}
            disabled={running}
            onClick={stepClock}
          >
            <I.step size={15} aria-hidden />
          </button>
          <select
            id={speedId}
            className="cs-sim-speed"
            aria-label={t("sim.speed")}
            title={editorChromeCopy(locale, "clockRateHint")}
            value={speed}
            onChange={(event) => editor.set({ speed: Number(event.target.value) })}
          >
            {SPEEDS.map((n) => (
              <option key={n} value={n}>
                {editorChromeCopy(locale, "speedOption", { n: String(n) })}
              </option>
            ))}
          </select>
          <HistoryControl label={editorChromeCopy(locale,"cycle",{n:String(clockCycles())})} />
        </>
      )}
      {!hasClock && timeline.length>1 && <HistoryControl label="History" />}
      {slowmo && (
        <>
          <button
            className="icon-btn tip cs-sim-next-gate"
            type="button"
            aria-label={editorChromeCopy(locale, "nextGate")}
            data-tip={editorChromeCopy(locale, "propagationHint")}
            disabled={!busy || running}
            onClick={() => engine.stepWave()}
          >
            <I.step size={15} aria-hidden />
            <span>{editorChromeCopy(locale, "nextGate")}</span>
          </button>
          <button
            className="icon-btn tip on"
            type="button"
            aria-label={editorChromeCopy(locale, "slow")}
            aria-pressed={true}
            data-tip={`${editorChromeCopy(locale, "slowHint")}  M`}
            onClick={() => editor.set({ slowmo: false })}
          >
            <I.snail size={16} aria-hidden />
          </button>
        </>
      )}
      <button
        className="icon-btn tip"
        type="button"
        aria-label={t("sim.reset")}
        data-tip={editorChromeCopy(locale, "resetHint")}
        onClick={() => engine.reset()}
      >
        <I.reset size={15} aria-hidden />
      </button>
    </div>
  );
}

/** Free build's bottom dock: two tools and history at the left, the parts bar, zoom at the right. */
function EditorDock({ onAdd }: { onAdd: () => void }) {
  const t = useT();
  const tool = useStore(editor, (s) => s.tool);
  const zoom = useStore(editor, (s) => s.camera.zoom);
  const locale = useStore(editor, (s) => s.locale);
  const canUndo = useStore(editor, (s) => s.past.length > 0);
  const canRedo = useStore(editor, (s) => s.future.length > 0);
  const showCritical = useStore(editor, (s) => s.showCritical);
  const zoomBy = (f: number) =>
    editor.set((s) => ({ camera: zoomAt(s.camera, viewport.w / 2, viewport.h / 2, f) }));
  const pick = (next: "select" | "hand" | "wire") => {
    cancelPlacing();
    editor.set({ tool: next });
  };
  return (
    <div className="toolbar cs-editor-dock">
      <div className="cs-dock-cluster cs-dock-tools" role="group" aria-label={editorChromeCopy(locale, "tools")}>
        <button type="button" className="icon-btn tip" data-tip={`${t("tool.select")}  V`} aria-label={t("tool.select")} aria-pressed={tool === "select"} onClick={() => pick("select")}>
          <I.select size={18} />
        </button>
        <button type="button" className="icon-btn tip" data-tip={`${t("tool.hand")}  H · Space`} aria-label={t("tool.hand")} aria-pressed={tool === "hand"} onClick={() => pick("hand")}>
          <I.hand size={18} />
        </button>
        <button type="button" className="icon-btn tip" data-tip={`${t("tool.wire")}  W`} aria-label={t("tool.wire")} aria-pressed={tool === "wire"} onClick={() => pick("wire")}>
          <I.wire size={18} />
        </button>
        <span className="cs-dock-divider" aria-hidden />
        <button type="button" className="icon-btn tip" aria-label={navigatorText(locale, "undo")} data-tip={`${navigatorText(locale, "undo")}  ⌘Z`} onClick={undo} disabled={!canUndo}>
          <I.undo size={18} />
        </button>
        <button type="button" className="icon-btn tip" aria-label={navigatorText(locale, "redo")} data-tip={`${navigatorText(locale, "redo")}  ⇧⌘Z`} onClick={redo} disabled={!canRedo}>
          <I.redo size={18} />
        </button>
      </div>
      <PartsBar onAllParts={onAdd} />
      <div className="cs-dock-right">
      {showCritical && <CircuitCost />}
      <div className="cs-dock-cluster cs-dock-zoom" role="group" aria-label={editorChromeCopy(locale, "zoom")}>
        <button type="button" className="icon-btn tip" data-tip={t("tool.zoomOut")} aria-label={t("tool.zoomOut")} onClick={() => zoomBy(1 / 1.25)} disabled={zoom <= MIN_ZOOM}>
          <I.minus size={17} />
        </button>
        <button type="button" className="cs-dock-zoom-value tip" data-tip={`${t("gm.fit")}  ⇧1`} aria-label={t("gm.fit")} onClick={requestFit}>
          {Math.round((zoom * 100) / 1.6)}%
        </button>
        <button type="button" className="icon-btn tip" data-tip={t("tool.zoomIn")} aria-label={t("tool.zoomIn")} onClick={() => zoomBy(1.25)} disabled={zoom >= MAX_ZOOM}>
          <I.plus size={17} />
        </button>
      </div>
      </div>
    </div>
  );
}

/** Estimates belong to analysis. Keep the readout on the canvas only while tracing the slowest path. */
function CircuitCost() {
  const locale = useStore(editor, (s) => s.locale);
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const showCritical = useStore(editor, (s) => s.showCritical);
  const stats = useMemo(() => {
    void project;
    void active;
    return engine.stats();
  }, [project, active]);
  const circuit = project.circuits[active];
  const timing = useMemo(() => (circuit ? circuitTiming(circuit, project) : null), [circuit, project]);
  const parts = circuit?.parts.length ?? 0;
  if (!parts) return null;
  const text = (key: Parameters<typeof editorChromeCopy>[1], vars?: Record<string, string>) => editorChromeCopy(locale, key, vars);
  const steps = stats.critical;
  const slowest = timing && timing.slowestPs > 0 ? formatPs(timing.slowestPs) : "";
  const speed = timing && timing.periodPs > 0 ? formatHz(timing.maxHz) : "";
  const area = circuit ? formatArea(circuitArea(circuit, project)) : "";
  const tip = `${text("statsTip", { gates: String(stats.gates), transistors: stats.transistors.toLocaleString(), steps: String(steps), t: slowest || "—", f: speed || "—" })} ${text("statsAreaTip", { a: area })}`;
  return (
    <button type="button" className="cs-dock-cost tip" data-tip={tip} aria-label={`${text("statsLabel")}: ${tip}`} aria-pressed={showCritical} onClick={() => editor.set({ showCritical: !showCritical })}>
      <span>{stats.gates === 1 ? text("statsGate") : stats.gates ? text("statsGates", { n: String(stats.gates) }) : text("statsParts", { n: String(parts) })}</span>
      {slowest && <><span className="cs-dock-cost-dot" aria-hidden />
      <span>{slowest}</span>
      <span className="cs-dock-cost-dot" aria-hidden />
      <span className="cs-dock-cost-speed">{text("statsSpeed", { f: speed })}</span></>}
      {stats.transistors > 0 && <><span className="cs-dock-cost-dot" aria-hidden />
      <span className="cs-dock-cost-die"><span className="cs-dock-die-icon" aria-hidden />{area}</span></>}
    </button>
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
  if (!game && !learning && view === "2d") return <EditorDock onAdd={onAdd} />;
  const zoomBy = (f: number) =>
    editor.set((s) => ({ camera: zoomAt(s.camera, viewport.w / 2, viewport.h / 2, f) }));
  return (
    <div
      className={`toolbar${game ? " gm-rail" : " cs-pro-toolbar"}`}
      role="group"
      aria-label={t("gm.commands")}
    >
      {<><button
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
      {view === "2d" && !learning && <button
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
            data-tip={`${navigatorText(locale, "undo")}  ⌘Z`}
            onClick={undo}
            disabled={!canUndo}
          >
            <I.undo size={17} />
            <span className="cs-history-label">{navigatorText(locale, "undo")}</span>
          </button>
          <button
            type="button"
            className="icon-btn tip"
            aria-label={navigatorText(locale, "redo")}
            data-tip={`${navigatorText(locale, "redo")}  ⇧⌘Z`}
            onClick={redo}
            disabled={!canRedo}
          >
            <I.redo size={17} />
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
