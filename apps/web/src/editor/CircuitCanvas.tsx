import {
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  onMount,
  For,
  Show,
} from "solid-js";
import { t, configuredLocale, type LocaleId } from "../lib/i18n";
import {
  addWire,
  bindBroadcastSync,
  bindIdbPersistence,
  captureVersion,
  createCircuitDoc,
  createUndoStack,
  defaultAwarenessState,
  listComponents,
  listRemoteCursors,
  listWires,
  loadDocFromIdb,
  LocalAwareness,
  placeComponent,
  type CircuitBinding,
  type NamedVersion,
  type UndoStack,
  type YComponent,
} from "@signal-foundry/collab";
import { getComponentDef, listPalette } from "@signal-foundry/components";
import {
  CanvasRenderer,
  createCamera,
  screenToWorld,
  snapToGrid,
  type Scene,
} from "@signal-foundry/renderer";
import type { CircuitId, Point } from "@signal-foundry/core";
import { Button } from "@signal-foundry/ui";
import type { EditorTool } from "./tools";
import {
  JsEngine,
  netlistFromCircuit,
  type Logic,
} from "@signal-foundry/simulator-js";
import { exportProjectFolder } from "@signal-foundry/project-model";
import { loadProject } from "../lib/projectStore";

const GRID = 10;

export type CircuitCanvasProps = {
  circuitId: string;
  circuitName: string;
  projectId?: string;
};

export function CircuitCanvas(props: CircuitCanvasProps) {
  const localeId = () => configuredLocale() as LocaleId;
  let canvasEl: HTMLCanvasElement | undefined;
  let renderer: CanvasRenderer | undefined;
  let binding: CircuitBinding | undefined;
  let awareness: LocalAwareness | undefined;
  let undo: UndoStack | undefined;
  let unbindPersist: (() => void) | undefined;
  let unbindBroadcast: (() => void) | undefined;

  const [tool, setTool] = createSignal<EditorTool>("select");
  const [placeType, setPlaceType] = createSignal<string>("C-AND");
  const [selectedId, setSelectedId] = createSignal<string | null>(null);
  const [components, setComponents] = createSignal<YComponent[]>([]);
  const [wireCount, setWireCount] = createSignal(0);
  const [cursorWorld, setCursorWorld] = createSignal<Point>({ x: 0, y: 0 });
  const [wireDraft, setWireDraft] = createSignal<Point[] | null>(null);
  const [status, setStatus] = createSignal(t("canvas.selectToolHint", configuredLocale()));
  const [simValues, setSimValues] = createSignal<Record<string, Logic>>({});
  const [simRunning, setSimRunning] = createSignal(false);
  const [inputDrives, setInputDrives] = createSignal<Record<string, Logic>>({});
  const [simNote, setSimNote] = createSignal(t("status.simIdle", configuredLocale()));
  const [peers, setPeers] = createSignal<
    { clientID: number; name: string; color: string; x: number; y: number }[]
  >([]);
  const [versions, setVersions] = createSignal<NamedVersion[]>([]);
  const [canUndo, setCanUndo] = createSignal(false);
  const [canRedo, setCanRedo] = createSignal(false);

  const palette = createMemo(() => listPalette());

  function refreshUndoFlags() {
    setCanUndo(undo?.canUndo() ?? false);
    setCanRedo(undo?.canRedo() ?? false);
  }

  function refresh() {
    if (!binding || !renderer) return;
    const comps = listComponents(binding);
    const wires = listWires(binding);
    setComponents(comps);
    setWireCount(wires.length);

    const scene: Scene = {
      gridSize: GRID,
      components: comps.map((c) => {
        const def = getComponentDef(c.typeId);
        return {
          id: c.id,
          typeId: c.typeId,
          x: c.x,
          y: c.y,
          width: def?.width ?? 40,
          height: def?.height ?? 28,
          label: c.label || c.typeId.replace(/^C-/, ""),
          selected: selectedId() === c.id,
        };
      }),
      wires: wires.map((w) => {
        const pts: Point[] = [];
        for (let i = 0; i + 1 < w.points.length; i += 2) {
          pts.push({ x: w.points[i]!, y: w.points[i + 1]! });
        }
        return { id: w.id, points: pts };
      }),
    };

    if (tool() === "place") {
      const def = getComponentDef(placeType());
      const p = snapToGrid(cursorWorld(), GRID);
      scene.preview = {
        kind: "component",
        typeId: placeType(),
        x: p.x,
        y: p.y,
        width: def?.width ?? 40,
        height: def?.height ?? 28,
      };
    } else if (tool() === "wire" && wireDraft()) {
      const draft = wireDraft()!;
      const p = snapToGrid(cursorWorld(), GRID);
      scene.preview = { kind: "wire", points: [...draft, p] };
    }

    renderer.setScene(scene);
    if (awareness) setPeers(listRemoteCursors(awareness));
    refreshUndoFlags();
  }

  onMount(() => {
    if (!canvasEl) return;
    const room = `circuit:${props.circuitId}`;
    binding = createCircuitDoc(props.circuitId as CircuitId, props.circuitName);
    awareness = new LocalAwareness();
    const me = defaultAwarenessState();
    awareness.setLocalStateField("user", me.user);
    awareness.setLocalStateField("cursor", null);
    undo = createUndoStack(binding, "local");

    void (async () => {
      const loaded = await loadDocFromIdb(room, binding!.doc);
      if (!loaded && listComponents(binding!).length === 0) {
        // Demo seed once
        placeComponent(binding!, "C-INPUT", { x: 80, y: 120 }, { label: "A" });
        placeComponent(binding!, "C-NOT", { x: 180, y: 116 });
        placeComponent(binding!, "C-OUTPUT", { x: 280, y: 120 }, { label: "Y" });
        addWire(binding!, [
          { x: 108, y: 134 },
          { x: 180, y: 134 },
        ]);
        addWire(binding!, [
          { x: 220, y: 130 },
          { x: 280, y: 130 },
        ]);
      }
      refresh();
    })();

    unbindPersist = bindIdbPersistence(room, binding.doc);
    unbindBroadcast = bindBroadcastSync(room, binding.doc, awareness);
    awareness.on("change", () => setPeers(listRemoteCursors(awareness!)));

    binding.doc.on("update", () => {
      refresh();
    });

    renderer = new CanvasRenderer(canvasEl, createCamera({ x: 0, y: 0, zoom: 1.25 }), {
      components: [],
      wires: [],
      gridSize: GRID,
    });
    renderer.start();
    refresh();

    const onResize = () => {
      renderer?.resize();
      refresh();
    };
    window.addEventListener("resize", onResize);
    const ro = new ResizeObserver(() => {
      renderer?.resize();
      refresh();
    });
    ro.observe(canvasEl);

    onCleanup(() => {
      window.removeEventListener("resize", onResize);
      ro.disconnect();
      renderer?.stop();
      unbindPersist?.();
      unbindBroadcast?.();
      undo?.destroy();
      binding?.doc.destroy();
    });
  });

  createEffect(() => {
    tool();
    placeType();
    selectedId();
    cursorWorld();
    wireDraft();
    refresh();
  });

  function hitTest(world: Point): string | null {
    const comps = components();
    for (let i = comps.length - 1; i >= 0; i--) {
      const c = comps[i]!;
      const def = getComponentDef(c.typeId);
      const w = def?.width ?? 40;
      const h = def?.height ?? 28;
      if (world.x >= c.x && world.x <= c.x + w && world.y >= c.y && world.y <= c.y + h) {
        return c.id;
      }
    }
    return null;
  }

  function onPointerMove(e: PointerEvent) {
    if (!renderer) return;
    const screen = renderer.clientToScreen(e.clientX, e.clientY);
    const world = screenToWorld(renderer.getCamera(), screen);
    setCursorWorld(world);
    awareness?.setLocalStateField("cursor", snapToGrid(world, GRID));
  }

  function onPointerDown(e: PointerEvent) {
    if (!renderer || !binding) return;
    const screen = renderer.clientToScreen(e.clientX, e.clientY);
    const world = snapToGrid(screenToWorld(renderer.getCamera(), screen), GRID);

    if (tool() === "place") {
      const id = placeComponent(binding, placeType(), world);
      setSelectedId(id);
      setStatus(t("canvas.placedType", configuredLocale()).replace("{name}", placeType()));
      refresh();
      return;
    }

    if (tool() === "wire") {
      const draft = wireDraft();
      if (!draft) {
        setWireDraft([world]);
        setStatus(t("canvas.wireEndpoint", configuredLocale()));
      } else {
        const points = orthogonalize(draft[0]!, world);
        addWire(binding, points);
        setWireDraft(null);
        setStatus(t("canvas.wireAdded", configuredLocale()));
        refresh();
      }
      return;
    }

    const hit = hitTest(world);
    setSelectedId(hit);
    awareness?.setLocalStateField("selection", hit ? [hit] : []);
    awareness?.setLocalStateField("softLock", hit);
    if (hit) {
      const comp = components().find((c) => c.id === hit);
      if (comp?.typeId === "C-INPUT") {
        toggleInputDrive(hit);
        return;
      }
      setStatus(t("status.selectedName", configuredLocale()).replace("{name}", hit));
    } else {
      setStatus(t("canvas.selectionCleared", configuredLocale()));
    }
  }

  function onKeyDown(e: KeyboardEvent) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      if (e.shiftKey) {
        undo?.redo();
        setStatus(t("canvas.redo", configuredLocale()));
      } else {
        undo?.undo();
        setStatus(t("canvas.undo", configuredLocale()));
      }
      refresh();
      return;
    }
    if (e.key === "Escape") {
      setWireDraft(null);
      setTool("select");
      setStatus(t("canvas.selectTool", configuredLocale()));
    }
    if (e.key === "v" || e.key === "V") setTool("select");
    if (e.key === "w" || e.key === "W") setTool("wire");
    if (e.key === "p" || e.key === "P") setTool("place");
  }

  function runSim() {
    if (!binding) return;
    const comps = listComponents(binding);
    const wires = listWires(binding);
    const nl = netlistFromCircuit(
      comps.map((c) => ({ id: c.id, typeId: c.typeId, x: c.x, y: c.y })),
      wires.map((w) => ({ id: w.id, points: w.points })),
    );
    const eng = new JsEngine(nl);
    const drives = inputDrives();
    for (const g of nl.gates) {
      if (g.kind === "INPUT") {
        eng.setInput(g.id, drives[g.id] ?? "0");
      }
    }
    const result = eng.settle();
    setSimValues(result.values);
    setSimRunning(true);
    setSimNote(
      result.oscillation
        ? t("canvas.simOscillation", configuredLocale()).replace("{n}", String(result.deltas))
        : t("canvas.simSettled", configuredLocale()).replace("{n}", String(result.deltas)),
    );
    setStatus(t("canvas.simNodes", configuredLocale()).replace("{n}", String(Object.keys(result.values).length)));
    refresh();
  }

  function toggleInputDrive(compId: string) {
    const cur = inputDrives()[compId] ?? "0";
    const next: Logic = cur === "0" ? "1" : "0";
    setInputDrives({ ...inputDrives(), [compId]: next });
    setStatus(t("canvas.inputDrive", configuredLocale()).replace("{id}", compId.slice(0, 8)).replace("{val}", next));
    if (simRunning()) queueMicrotask(() => runSim());
  }

  function saveVersion() {
    if (!binding) return;
    const v = captureVersion(binding, `Version ${versions().length + 1}`);
    setVersions([v, ...versions()].slice(0, 20));
    // versions metadata only — update blob kept in memory/localStorage
    try {
      const key = `cs.versions.${props.circuitId}`;
      localStorage.setItem(key, JSON.stringify([v, ...versions()].slice(0, 20)));
    } catch {
      /* ignore */
    }
    setStatus(t("status.savedNamed", configuredLocale()).replace("{name}", v.name));
  }

  function exportGit() {
    const project = props.projectId ? loadProject(props.projectId) : null;
    if (!project || !binding) {
      setStatus(t("canvas.exportNeedsProject", configuredLocale()));
      return;
    }
    const snap = listComponents(binding);
    // Build a lightweight circuit document for export
    const circuitDoc = {
      id: binding.circuitId,
      name: props.circuitName,
      components: snap.map((c) => ({
        id: c.id,
        typeId: c.typeId,
        position: { x: c.x, y: c.y },
        rotation: c.rotation,
        properties: c.label ? { label: c.label } : {},
      })),
      wires: listWires(binding).map((w) => {
        const points: Point[] = [];
        for (let i = 0; i + 1 < w.points.length; i += 2) {
          points.push({ x: w.points[i]!, y: w.points[i + 1]! });
        }
        return { id: w.id, points };
      }),
    };
    const files = exportProjectFolder(project, { [String(binding.circuitId)]: circuitDoc as never });
    const blob = new Blob(
      [
        files
          .map((f) => `--- ${f.path}\n${f.content}`)
          .join("\n"),
      ],
      { type: "text/plain" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${project.name.replace(/\s+/g, "-").toLowerCase()}-export.txt`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus(t("status.exportedFiles", configuredLocale()).replace("{n}", String(files.length)));
  }

  return (
    <div class="editor-root" onKeyDown={onKeyDown} tabindex={0}>
      <div class="editor-toolbar" role="toolbar" aria-label={t("canvas.editorToolsAria", localeId())}>
        <Button
          variant={tool() === "select" ? "primary" : "ghost"}
          aria-pressed={tool() === "select"}
          onClick={() => setTool("select")}
        >
          {t("canvas.toolSelect", localeId())}
        </Button>
        <Button
          variant={tool() === "place" ? "primary" : "ghost"}
          aria-pressed={tool() === "place"}
          onClick={() => setTool("place")}
        >
          {t("canvas.toolPlace", localeId())}
        </Button>
        <Button
          variant={tool() === "wire" ? "primary" : "ghost"}
          aria-pressed={tool() === "wire"}
          onClick={() => setTool("wire")}
        >
          {t("canvas.toolWire", localeId())}
        </Button>
        <Button variant="ghost" data-undo disabled={!canUndo()} onClick={() => { undo?.undo(); refresh(); setStatus(t("canvas.undo", configuredLocale())); }}>
          {t("canvas.undo", localeId())}
        </Button>
        <Button variant="ghost" data-redo disabled={!canRedo()} onClick={() => { undo?.redo(); refresh(); setStatus(t("canvas.redo", configuredLocale())); }}>
          {t("canvas.redo", localeId())}
        </Button>
        <Button variant="ghost" onClick={() => runSim()}>
          {t("canvas.runSim", localeId())}
        </Button>
        <Button variant="ghost" onClick={() => saveVersion()}>
          {t("canvas.saveVersion", localeId())}
        </Button>
        <Button variant="ghost" onClick={() => exportGit()}>
          {t("canvas.exportGit", localeId())}
        </Button>
        <span class="cs-badge" data-canvas-status>{status()}</span>
        <span class="cs-badge" data-canvas-sim>{simNote()}</span>
        <span class="cs-badge" data-canvas-counts>
          {t("status.partsWires", localeId()).replace("{p}", String(components().length)).replace("{w}", String(wireCount()))}
        </span>
        <span class="cs-badge" data-canvas-tool-tip>
          {tool() === "place"
            ? t("canvas.tipPlace", localeId())
            : tool() === "wire"
              ? t("canvas.tipWire", localeId())
              : t("canvas.tipSelect", localeId())}
        </span>
        <Show when={peers().length > 0}>
          <span class="cs-badge">{t("canvas.peers", localeId()).replace("{n}", String(peers().length))}</span>
        </Show>
      </div>

      <div class="editor-body">
        <aside class="cs-panel palette" aria-label={t("canvas.paletteAria", localeId())}>
          <h2>{t("canvas.paletteTitle", localeId())}</h2>
          <p class="cs-muted" style={{ margin: "0 0 0.5rem", "font-size": "0.8rem" }}>
            {t("canvas.paletteP0", localeId())}
          </p>
          <p class="cs-muted" style={{ margin: "0 0 0.5rem", "font-size": "0.75rem" }} data-canvas-palette-tip>
            {t("canvas.tipPalette", localeId())}
          </p>
          <ul class="palette-list">
            <For each={palette()}>
              {(item) => (
                <li>
                  <button
                    type="button"
                    class="palette-item"
                    aria-pressed={placeType() === item.typeId}
                    onClick={() => {
                      setPlaceType(item.typeId);
                      setTool("place");
                      setStatus(t("status.place", configuredLocale()).replace("{name}", item.name));
                    }}
                  >
                    <span class="palette-name">{item.name}</span>
                    <span class="cs-muted palette-id">{item.typeId}</span>
                  </button>
                </li>
              )}
            </For>
          </ul>
          <Show when={versions().length > 0}>
            <h2 style={{ "margin-top": "1rem" }}>{t("canvas.versionsTitle", localeId())}</h2>
            <ul class="palette-list">
              <For each={versions()}>
                {(v) => (
                  <li>
                    <div class="palette-item" style={{ cursor: "default" }}>
                      <span class="palette-name">{v.name}</span>
                      <span class="cs-muted palette-id">
                        {v.summary.components}c · {v.summary.wires}w
                      </span>
                    </div>
                  </li>
                )}
              </For>
            </ul>
          </Show>
        </aside>

        <div class="canvas-wrap cs-panel relative">
          
          <Show when={components().length === 0}>
            <div
              class="pointer-events-none absolute inset-0 z-10 flex items-start justify-center p-4"
              data-canvas-empty-tip
            >
              <div class="pointer-events-auto rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-2 text-[12px] leading-snug text-sky-50/95 shadow-lg">
                <p>{t("canvas.tipEmpty", localeId())}</p>
                <button
                  type="button"
                  class="cs-btn cs-btn--xs mt-1.5 w-full"
                  data-canvas-empty-support-faq
                  onClick={() => {
                    window.dispatchEvent(
                      new CustomEvent("cs:open-support", { detail: { topic: "softlock" } }),
                    );
                  }}
                >
                  {t("canvas.emptySupport", localeId())}
                </button>
              </div>
            </div>
          </Show>
<Show when={simRunning()}>
            <div class="probe-panel" aria-live="polite">
              <strong>{t("canvas.probesTitle", localeId())}</strong>
              <ul>
                <For each={Object.entries(simValues()).slice(0, 24)}>
                  {([node, val]) => (
                    <li>
                      <code>{node}</code> = <span data-logic={val}>{val}</span>
                    </li>
                  )}
                </For>
              </ul>
              <p class="cs-muted" style={{ "font-size": "0.75rem" }}>
                {t("canvas.clickInputToggle", localeId())}
              </p>
            </div>
          </Show>
          <For each={peers()}>
            {(p) => {
              if (!renderer) return null;
              // screen-space peer cursor labels via CSS overlay using world coords approx
              return (
                <div
                  class="peer-cursor"
                  style={{
                    // best-effort; camera at default
                    left: `${(p.x - renderer.getCamera().x) * renderer.getCamera().zoom}px`,
                    top: `${(p.y - renderer.getCamera().y) * renderer.getCamera().zoom}px`,
                    "border-color": p.color,
                    color: p.color,
                  }}
                >
                  {p.name}
                </div>
              );
            }}
          </For>
          <canvas
            ref={(el) => {
              canvasEl = el;
            }}
            class="circuit-canvas"
            role="img"
            aria-label={`Circuit canvas ${props.circuitName}`}
            onPointerMove={onPointerMove}
            onPointerDown={onPointerDown}
          />
          <Show when={tool() === "place"}>
            <div class="canvas-hint cs-badge">Click to place {placeType()}</div>
          </Show>
        </div>
      </div>
    </div>
  );
}

function orthogonalize(a: Point, b: Point): Point[] {
  if (a.x === b.x || a.y === b.y) return [a, b];
  return [a, { x: b.x, y: a.y }, b];
}
