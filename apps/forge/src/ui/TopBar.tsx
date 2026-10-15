import type { CSSProperties } from "react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { editor, engine, openCircuit, requestFit, setView, toast } from "../state/editor";
import { useStore } from "../state/store";
import { downloadJson, shareLink } from "../state/storage";
import type { ViewMode } from "../model/types";
import { I, Logo } from "./icons";
import { LocalePicker } from "./LocalePicker";
import { useT } from "./useT";
import { G } from "../model/types";
import { viewport } from "../canvas/place";
import { SignalToggle } from "./SignalToggle";
import { CircuitNavigatorButton } from "./CircuitNavigator";
import { MAX_ZOOM, MIN_ZOOM, zoomAt } from "../canvas/Canvas2D";

const VIEWS: { id: ViewMode; icon: keyof typeof I; key: string }[] = [
  { id: "2d", icon: "schematic", key: "1" },
  { id: "iso", icon: "iso", key: "2" },
  { id: "3d", icon: "cube", key: "3" },
  { id: "pcb", icon: "board", key: "4" },
];

export function TopBar({ panelsOpen, onTogglePanels, panelsId }: { panelsOpen: boolean; onTogglePanels: () => void; panelsId: string }) {
  const t = useT();
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const trail = useStore(editor, (s) => s.trail);
  const view = useStore(editor, (s) => s.view);
  const sound = useStore(editor, (s) => s.sound);
  const fromCourse = useStore(editor, (s) => s.fromCourse);
  const [name, setName] = useState(project.name);
  const nameCancelled = useRef(false);
  useEffect(() => setName(project.name), [project.name]);
  const circuit = project.circuits[active]!;

  const share = async () => {
    const url = await shareLink(project);
    try {
      await navigator.clipboard.writeText(url);
      toast(t("toast.shareCopied"), "ok");
    } catch {
      prompt("Share link", url);
    }
  };

  return (
    <header className="topbar">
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

      <div className="center">
        <div className="seg" role="group" aria-label={t("gm.view")}>
          {VIEWS.map((v) => {
            const Icon = I[v.icon];
            return (
              <button
                key={v.id}
                className={`tip${view === v.id ? " on" : ""}`}
                data-tip={`${t(`view.${v.id}`)}  ${v.key}`}
                aria-label={t(`view.${v.id}`)}
                aria-pressed={view === v.id}
                onClick={() => setView(v.id)}
              >
                <Icon size={15} /> <span className="lbl">{t(`view.${v.id}`)}</span>
              </button>
            );
          })}
          <SignalToggle />
          <CircuitNavigatorButton />
        </div>
      </div>

      <div className="forge-right">
        <button className="icon-btn tip cs-pro-panels-toggle" type="button" aria-label={t(panelsOpen ? "panels.hide" : "panels.show")} data-tip={t(panelsOpen ? "panels.hide" : "panels.show")} aria-expanded={panelsOpen} aria-controls={`${panelsId}-parts ${panelsId}-properties`} onClick={onTogglePanels}><I.panel size={18} /></button>
        <SimControls />
        <button
          className="icon-btn tip"
          data-tip={sound ? t("gm.soundOn") : t("gm.soundOff")}
          aria-label={sound ? t("gm.soundOn") : t("gm.soundOff")}
          aria-pressed={sound}
          onClick={() => editor.set({ sound: !sound })}
        >
          {sound ? <I.sound /> : <I.mute />}
        </button>
        <LocalePicker compact />
        <button
          className="icon-btn tip"
          data-tip={t("top.export")}
          aria-label={t("top.export")}
          onClick={() => downloadJson(project)}
        >
          <I.download />
        </button>
        <button className="btn primary sm" aria-label={t("top.share")} onClick={share}>
          <I.share size={14} /> <span className="lbl">{t("top.share")}</span>
        </button>
      </div>
    </header>
  );
}

const SPEEDS = [0.5, 1, 2, 5, 10, 30, 100, 250, 1000];

function SimControls() {
  const t = useT();
  const running = useStore(editor, (s) => s.running);
  const speed = useStore(editor, (s) => s.speed);
  const slowmo = useStore(editor, (s) => s.slowmo);
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const hasClock = engine.hasClock();
  const runLabel = running ? t("sim.pause") : t("sim.run");
  const clockHelp = hasClock ? undefined : t("sim.needsClock");
  return (
    <div
      className="sim-controls"
      role="group"
      aria-label={t("sim.controls")}
      aria-description={clockHelp}
      title={clockHelp}
    >
      <button
        className={`icon-btn tip ${running ? "" : "play"}`}
        data-tip={clockHelp ?? `${runLabel}  ⇧Space`}
        aria-label={runLabel}
        onClick={() => editor.set({ running: !running })}
        disabled={!hasClock}
      >
        {running ? <I.pause size={14} /> : <I.play size={14} />}
      </button>
      <button
        className="icon-btn tip"
        data-tip={clockHelp ?? `${t("sim.step")}  .`}
        aria-label={t("sim.step")}
        onClick={() => engine.tick()}
        disabled={!hasClock}
      >
        <I.step size={14} />
      </button>
      <button
        className={`icon-btn tip${slowmo ? " on" : ""}`}
        data-tip={`${t("sim.slowmo")}  M`}
        aria-label={t("sim.slowmo")}
        aria-pressed={slowmo}
        onClick={() => editor.set({ slowmo: !slowmo })}
      >
        <I.snail size={15} />
      </button>
      <button
        className="icon-btn tip"
        data-tip={t("sim.reset")}
        aria-label={t("sim.reset")}
        onClick={() => engine.reset()}
      >
        <I.reset size={14} />
      </button>
      <select
        value={speed}
        onChange={(e) => editor.set({ speed: Number(e.target.value) })}
        aria-label={t("sim.speed")}
        title={clockHelp ?? t("sim.speed")}
        disabled={!hasClock}
        onKeyDown={(e) => e.stopPropagation()}
      >
        {SPEEDS.map((s) => (
          <option key={s} value={s}>
            {s} Hz
          </option>
        ))}
      </select>
      <span className="tick-count" title={t("sim.clockTicks")}>
        {Math.floor(engine.ticks / 2)}
      </span>
    </div>
  );
}

/** The canvas tool strip. `game` is the Workshop's slim vertical rail (zoom lives on the wheel / pinch there). */
export function Toolbar({ game = false }: { game?: boolean }) {
  const t = useT();
  const tool = useStore(editor, (s) => s.tool);
  const zoom = useStore(editor, (s) => s.camera.zoom);
  const view = useStore(editor, (s) => s.view);
  const bottom = useStore(editor, (s) => s.bottom);
  const firstWire = useStore(editor, (s) => s.project.levelId === "wire");
  if (view !== "2d") return null;
  const zoomBy = (f: number) =>
    editor.set((s) => ({ camera: zoomAt(s.camera, viewport.w / 2, viewport.h / 2, f) }));
  const addAtCenter = () => {
    const cam = editor.get().camera;
    editor.set({
      quickAdd: {
        sx: viewport.w / 2 - 150,
        sy: viewport.h / 2 - 160,
        wx: (cam.x + viewport.w / 2 / cam.zoom) / G,
        wy: (cam.y + viewport.h / 2 / cam.zoom) / G,
      },
    });
  };
  return (
    <div className={`toolbar${game ? " gm-rail" : ""}`} role="group" aria-label={t("gm.commands")}>
      <button
        className={`icon-btn tip${tool === "select" ? " on" : ""}`}
        data-tip={`${t("tool.select")}  V`}
        aria-label={t("tool.select")}
        aria-pressed={tool === "select"}
        onClick={() => editor.set({ tool: "select" })}
      >
        <I.select size={17} />
      </button>
      <button
        className={`icon-btn tip${tool === "hand" ? " on" : ""}`}
        data-tip={`${t("tool.hand")}  H`}
        aria-label={t("tool.hand")}
        aria-pressed={tool === "hand"}
        onClick={() => editor.set({ tool: "hand" })}
      >
        <I.hand size={17} />
      </button>
      <button
        className={`icon-btn tip${tool === "wire" ? " on" : ""}`}
        data-tip={`${t("tool.wire")}  W`}
        aria-label={t("tool.wire")}
        aria-pressed={tool === "wire"}
        onClick={() => editor.set({ tool: "wire" })}
      >
        <I.wire size={17} />
      </button>
      {!firstWire && <><div className="divider" />
      <button
        className="icon-btn tip"
        data-tip={`${t("tool.add")}  /`}
        aria-label={t("tool.add")}
        onClick={addAtCenter}
      >
        <I.plus size={18} />
      </button>
      <button
        className="icon-btn tip"
        data-tip={`${t("bottom.waves")}  T`}
        aria-label={t("bottom.waves")}
        aria-pressed={bottom === "waves"}
        onClick={() => editor.set({ bottom: bottom === "waves" ? null : "waves" })}
      >
        <I.waves size={17} />
      </button></>}
      {game ? (
        <button
          className="icon-btn tip"
          data-tip={`${t("gm.fit")}  ⇧1`}
          aria-label={t("gm.fit")}
          onClick={requestFit}
        >
          <I.fit size={17} />
        </button>
      ) : (
        <ZoomControls zoom={zoom} zoomBy={zoomBy} />
      )}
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
