import { useEffect, useState, useSyncExternalStore } from "react";
import { editor, engine, openCircuit, requestFit, setView, toast } from "../state/editor";
import { useStore } from "../state/store";
import { downloadJson, shareLink } from "../state/storage";
import type { ViewMode } from "../model/types";
import { I, Logo } from "./icons";
import { LocalePicker } from "./LocalePicker";
import { useT } from "./useT";
import { G } from "../model/types";
import { viewport } from "../canvas/place";
import { MAX_ZOOM, MIN_ZOOM, zoomAt } from "../canvas/Canvas2D";

const VIEWS: { id: ViewMode; icon: keyof typeof I; key: string }[] = [
  { id: "2d", icon: "schematic", key: "1" },
  { id: "iso", icon: "iso", key: "2" },
  { id: "3d", icon: "cube", key: "3" },
  { id: "pcb", icon: "board", key: "4" },
];

export function TopBar() {
  const t = useT();
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const trail = useStore(editor, (s) => s.trail);
  const view = useStore(editor, (s) => s.view);
  const sound = useStore(editor, (s) => s.sound);
  const fromCourse = useStore(editor, (s) => s.fromCourse);
  const [name, setName] = useState(project.name);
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
      <button className="brand tip" data-tip={t("top.home")} onClick={() => editor.set({ screen: "home" })}>
        <Logo />
      </button>
      {fromCourse && (
        <button className="btn sm back-course" onClick={() => editor.set({ screen: "course", fromCourse: false })}>
          <I.arrowLeft size={13} /> {t("top.course")}
        </button>
      )}
      <div className="crumbs">
        {trail.map((id) => (
          <span key={id} style={{ display: "contents" }}>
            <button className="crumb" onClick={() => openCircuit(id)}>
              {id === project.main ? project.name : project.circuits[id]?.name}
            </button>
            <span className="sep">/</span>
          </span>
        ))}
        {active === project.main ? (
          <input
            className="crumb-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === "Enter") (e.target as HTMLInputElement).blur();
            }}
            onBlur={() => editor.set((s) => ({ project: { ...s.project, name: name.trim() || s.project.name, updatedAt: Date.now() } }))}
          />
        ) : (
          <span className="crumb current">
            <span className="chip-dot" style={{ background: circuit.color, marginRight: 6 }} />
            {circuit.name}
          </span>
        )}
      </div>

      <div className="center">
        <div className="seg">
          {VIEWS.map((v) => {
            const Icon = I[v.icon];
            return (
              <button key={v.id} className={`tip${view === v.id ? " on" : ""}`} data-tip={`${t(`view.${v.id}`)}  ${v.key}`} onClick={() => setView(v.id)}>
                <Icon size={15} /> <span className="lbl">{t(`view.${v.id}`)}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="right">
        <SimControls />
        <button className="icon-btn tip" data-tip={sound ? "Sound on" : "Sound off"} onClick={() => editor.set({ sound: !sound })}>
          {sound ? <I.sound /> : <I.mute />}
        </button>
        <LocalePicker compact />
        <button className="icon-btn tip" data-tip={t("top.export")} onClick={() => downloadJson(project)}>
          <I.download />
        </button>
        <button className="btn primary sm" onClick={share}>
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
  return (
    <div className="sim-controls">
      <button className={`icon-btn tip ${running ? "" : "play"}`} data-tip={`${running ? t("sim.pause") : t("sim.run")}  ⇧Space`} onClick={() => editor.set({ running: !running })} disabled={!hasClock} style={!hasClock ? { opacity: 0.35 } : undefined}>
        {running ? <I.pause size={14} /> : <I.play size={14} />}
      </button>
      <button className="icon-btn tip" data-tip={`${t("sim.step")}  .`} onClick={() => engine.tick()} disabled={!hasClock} style={!hasClock ? { opacity: 0.35 } : undefined}>
        <I.step size={14} />
      </button>
      <button className={`icon-btn tip${slowmo ? " on" : ""}`} data-tip={`${t("sim.slowmo")}  M`} onClick={() => editor.set({ slowmo: !slowmo })}>
        <I.snail size={15} />
      </button>
      <button className="icon-btn tip" data-tip={t("sim.reset")} onClick={() => engine.reset()}>
        <I.reset size={14} />
      </button>
      <select value={speed} onChange={(e) => editor.set({ speed: Number(e.target.value) })} title={t("sim.speed")} onKeyDown={(e) => e.stopPropagation()}>
        {SPEEDS.map((s) => (
          <option key={s} value={s}>
            {s} Hz
          </option>
        ))}
      </select>
      <span className="tick-count" title="Clock ticks">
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
  if (view !== "2d") return null;
  const zoomBy = (f: number) => editor.set((s) => ({ camera: zoomAt(s.camera, viewport.w / 2, viewport.h / 2, f) }));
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
    <div className={`toolbar${game ? " gm-rail" : ""}`}>
      <button className={`icon-btn tip${tool === "select" ? " on" : ""}`} data-tip={`${t("tool.select")}  V`} onClick={() => editor.set({ tool: "select" })}>
        <I.select size={17} />
      </button>
      <button className={`icon-btn tip${tool === "hand" ? " on" : ""}`} data-tip={`${t("tool.hand")}  H`} onClick={() => editor.set({ tool: "hand" })}>
        <I.hand size={17} />
      </button>
      <button className={`icon-btn tip${tool === "wire" ? " on" : ""}`} data-tip={`${t("tool.wire")}  W`} onClick={() => editor.set({ tool: "wire" })}>
        <I.wire size={17} />
      </button>
      <div className="divider" />
      <button className="icon-btn tip" data-tip={`${t("tool.add")}  /`} onClick={addAtCenter}>
        <I.plus size={18} />
      </button>
      <button className="icon-btn tip" data-tip={`${t("bottom.waves")}  T`} onClick={() => editor.set({ bottom: bottom ? null : "waves" })}>
        <I.waves size={17} />
      </button>
      {game ? (
        <button className="icon-btn tip" data-tip={`${t("gm.fit")}  ⇧1`} onClick={requestFit}>
          <I.fit size={17} />
        </button>
      ) : (
        <ZoomControls zoom={zoom} zoomBy={zoomBy} />
      )}
    </div>
  );
}

function ZoomControls({ zoom, zoomBy }: { zoom: number; zoomBy: (f: number) => void }) {
  return (
    <>
      <div className="divider" />
      <button className="icon-btn tip" data-tip="Zoom out" onClick={() => zoomBy(1 / 1.25)} disabled={zoom <= MIN_ZOOM}>
        <I.minus size={16} />
      </button>
      <button className="zoom tip" data-tip="Zoom to fit  ⇧1" onClick={requestFit}>
        {Math.round(zoom * 100 / 1.6)}%
      </button>
      <button className="icon-btn tip" data-tip="Zoom in" onClick={() => zoomBy(1.25)} disabled={zoom >= MAX_ZOOM}>
        <I.plus size={16} />
      </button>
    </>
  );
}
