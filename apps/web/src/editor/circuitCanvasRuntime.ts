import { createMemo, createSignal } from "solid-js";
import { uiText as t, configuredLocale, type LocaleId } from "../lib/i18n";
import {
  LocalAwareness,
  type CircuitBinding,
  type NamedVersion,
  type UndoStack,
  type YComponent,
} from "@signal-foundry/collab";
import { listPalette } from "@signal-foundry/components";
import { CanvasRenderer } from "@signal-foundry/renderer";
import type { Point } from "@signal-foundry/core";
import { mountCircuitCanvas } from "./circuitCanvasMount";
import { createCollabCommandPorts } from "./document/collabCommandPorts";
import type { EditorTool } from "./tools";
import type { Logic } from "@signal-foundry/simulator-js";
import {
  applyCircuitKeyDown,
  applyCircuitPointerDown,
  applyCircuitPointerMove,
  circuitChromeFromState,
  exportCircuitGitAction,
  runCircuitSimAction,
  saveCircuitVersionAction,
  syncCircuitScene,
  toggleCircuitInputDrive,
} from "./circuitCanvasActions";
import {
  canvasPlaceStatusKey,
  canvasRedoStatusKey,
  canvasUndoStatusKey,
  circuitCanvasDefaults,
  circuitCanvasEmpty,
} from "./circuitCanvasSession";
import type { CircuitCanvasProps } from "./circuitCanvasSession";
import type { CircuitCanvasChromeProps } from "./CircuitCanvasChrome";

export function createCircuitCanvasRuntime(props: CircuitCanvasProps) {
  const defaults = circuitCanvasDefaults();
  const localeId = () => configuredLocale() as LocaleId;
  let canvasEl: HTMLCanvasElement | undefined;
  let renderer: CanvasRenderer | undefined;
  let binding: CircuitBinding | undefined;
  let awareness: LocalAwareness | undefined;
  let undo: UndoStack | undefined;

  const [tool, setTool] = createSignal<EditorTool>(defaults.tool);
  const [placeType, setPlaceType] = createSignal<string>(defaults.placeType);
  const [selectedId, setSelectedId] = createSignal<string | null>(null);
  const [components, setComponents] = createSignal<YComponent[]>([]);
  const [wireCount, setWireCount] = createSignal(0);
  const [cursorWorld, setCursorWorld] = createSignal<Point>({ x: Number.NaN, y: Number.NaN });
  const [wireDraft, setWireDraft] = createSignal<Point[] | null>(null);
  const [status, setStatus] = createSignal(t(defaults.selectHintKey, configuredLocale()));
  const [simValues, setSimValues] = createSignal<Record<string, Logic>>({});
  const [simRunning, setSimRunning] = createSignal(false);
  const [inputDrives, setInputDrives] = createSignal<Record<string, Logic>>({});
  const [simNote, setSimNote] = createSignal(t(defaults.simIdleKey, configuredLocale()));
  const [peers, setPeers] = createSignal<
    { clientID: number; name: string; color: string; x: number; y: number }[]
  >([]);
  const [versions, setVersions] = createSignal<NamedVersion[]>([]);
  const [canUndo, setCanUndo] = createSignal(false);
  const [canRedo, setCanRedo] = createSignal(false);

  const palette = createMemo(() => listPalette());

  function refresh() {
    if (!binding || !renderer) return;
    syncCircuitScene({
      binding,
      renderer,
      undo,
      selectedId: selectedId(),
      tool: tool(),
      placeType: placeType(),
      cursorWorld: cursorWorld(),
      wireDraft: wireDraft(),
      setComponents,
      setWireCount,
      setCanUndo,
      setCanRedo,
    });
  }

  function runSim() {
    runCircuitSimAction({
      binding,
      drives: inputDrives(),
      setSimValues,
      setSimRunning,
      setSimNote,
      setStatus,
      refresh,
    });
  }

  function chrome(): CircuitCanvasChromeProps {
    return circuitChromeFromState({
      localeId: localeId(),
      tool: tool(),
      placeType: placeType(),
      canUndo: canUndo(),
      canRedo: canRedo(),
      status: status(),
      simNote: simNote(),
      partCount: components().length,
      wireCount: wireCount(),
      peerCount: peers().length,
      palette: palette(),
      versions: versions(),
      onTool: setTool,
      onUndo: () => {
        undo?.undo();
        refresh();
        setStatus(t(canvasUndoStatusKey(), configuredLocale()));
      },
      onRedo: () => {
        undo?.redo();
        refresh();
        setStatus(t(canvasRedoStatusKey(), configuredLocale()));
      },
      onRunSim: runSim,
      onSaveVersion: () =>
        saveCircuitVersionAction({
          binding,
          ...(props.projectId ? { projectId: props.projectId } : {}),
          circuitId: props.circuitId,
          versions: versions(),
          setVersions,
          setStatus,
        }),
      onExportGit: () =>
        exportCircuitGitAction({
          projectId: props.projectId,
          binding,
          circuitName: props.circuitName,
          setStatus,
        }),
      onPickPalette: (typeId, name) => {
        setPlaceType(typeId);
        setTool("place");
        setStatus(t(canvasPlaceStatusKey(), configuredLocale()).replace("{name}", name));
      },
    });
  }

  return {
    localeId,
    refresh,
    trackRefreshDeps() {
      tool();
      placeType();
      selectedId();
      cursorWorld();
      wireDraft();
    },
    attach() {
      if (!canvasEl) return undefined;
      const mounted = mountCircuitCanvas({
        canvas: canvasEl,
        circuitId: props.circuitId,
        circuitName: props.circuitName,
        onRefresh: () => refresh(),
        onPeers: setPeers,
      });
      binding = mounted.binding;
      awareness = mounted.awareness;
      undo = mounted.undo;
      renderer = mounted.renderer;
      return mounted.dispose;
    },
    workspace() {
      return {
        locale: localeId(),
        circuitName: props.circuitName,
        chrome: chrome(),
        empty: circuitCanvasEmpty(components().length),
        simRunning: simRunning(),
        simValues: simValues(),
        peers: peers(),
        camera: renderer?.getCamera() ?? null,
        placeType: placeType(),
        tool: tool(),
        canvasRef: (el: HTMLCanvasElement) => {
          canvasEl = el;
        },
        onPointerMove: (e: PointerEvent) =>
          applyCircuitPointerMove({ renderer, awareness, event: e, setCursorWorld }),
        onPointerDown: (e: PointerEvent) => {
          if (!renderer || !binding) return;
          applyCircuitPointerDown({
            renderer,
            awareness,
            event: e,
            tool: tool(),
            placeType: placeType(),
            wireDraft: wireDraft(),
            components: components(),
            commandPorts: createCollabCommandPorts(binding),
            history: { stopCapturing: () => undo?.undoManager.stopCapturing() },
            setSelectedId,
            setWireDraft,
            setStatus,
            refresh,
            toggleInputDrive: (id: string) =>
              toggleCircuitInputDrive({
                compId: id,
                drives: inputDrives(),
                simRunning: simRunning(),
                setInputDrives,
                setStatus,
                runSim,
              }),
          });
        },
        onKeyDown: (e: KeyboardEvent) =>
          applyCircuitKeyDown({
            event: e,
            undo,
            setWireDraft,
            setTool,
            setStatus,
            refresh,
          }),
      };
    },
  };
}
