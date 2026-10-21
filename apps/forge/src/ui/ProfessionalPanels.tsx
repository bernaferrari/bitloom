import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import type { ScreenBox } from "../canvas/signalLayout";
import { experimentStore } from "../state/experiments";
import { editor } from "../state/editor";
import { useStore } from "../state/store";
import { ExperimentPanel } from "./ExperimentPanel";
import { CircuitInspector, Inspector } from "./Inspector";
import { LeftPanel } from "./LeftPanel";
import { I } from "./icons";
import { useT } from "./useT";
import { workbenchEntryCopy } from "./workbenchEntryCopy";
import { cancelPlacing } from "./game/placing";
import { contextPanelPlacement, type ContextPanelPlacement } from "./contextPanelPlacement";
import "./professionalPanels.css";

/** The catalog is deliberate; inspecting a selection does not open it. */
export function useProfessionalPanels() {
  const [mode, setMode] = useState<"parts" | "circuit" | null>(null);
  const show = useCallback(() => setMode("parts"), []);
  const showDetails = useCallback(() => setMode("circuit"), []);
  const close = useCallback(() => setMode(null), []);
  const toggle = useCallback(() => setMode((previous) => previous === "parts" ? null : "parts"), []);
  return { open: mode === "parts", detailsOpen: mode === "circuit", show, showDetails, close, toggle };
}

/** One contextual panel. Hidden children keep search and property drafts; experiments remain recoverable. */
export function ProfessionalPanels({ open, detailsOpen = false, id, onClose, onShowParts, onInspectorSelectionChange, selectionBounds }: {
  open: boolean;
  detailsOpen?: boolean;
  id: string;
  onClose: () => void;
  onShowParts: () => void;
  onInspectorSelectionChange?: (ids: string[]) => void;
  selectionBounds?: ScreenBox | null;
}) {
  const t = useT();
  const experimenting = useStore(experimentStore, (state) => !!state.session);
  const locale = useStore(editor, (state) => state.locale);
  const project = useStore(editor, (state) => state.project);
  const active = useStore(editor, (state) => state.active);
  const selection = useStore(editor, (state) => state.selection);
  const placing = useStore(editor, (state) => state.placing);
  const panel = useRef<HTMLDivElement>(null);
  const previousHeld = useRef<string | null>(null);
  const previousCatalogOpen = useRef(false);
  const previousSelection = useRef(selection);
  const [dismissedSelection, setDismissedSelection] = useState<readonly string[] | null>(null);
  const circuit = project.circuits[active]!;
  const selectedParts = circuit.parts.filter((part) => selection.includes(part.id));
  const selected = selectedParts.length > 0 || circuit.wires.some((wire) => selection.includes(wire.id));
  const propertiesVisible = !open && !detailsOpen && selected && selection !== dismissedSelection && !placing;
  const activePane = open ? "parts" : detailsOpen ? "circuit" : propertiesVisible ? "properties" : null;
  const visible = !!activePane || experimenting;
  const contextual = activePane !== "parts";
  const [metrics, setMetrics] = useState<{ width: number; height: number; contentHeight: number; bottomInset: number; reserved: ScreenBox[] } | null>(null);
  const [placement, setPlacement] = useState<ContextPanelPlacement | null>(null);
  const held = placing ? `${placing.kind}:${placing.chip ?? ""}` : null;
  const text = (key: Parameters<typeof workbenchEntryCopy>[1]) => workbenchEntryCopy(locale, key);

  useLayoutEffect(() => {
    const element = panel.current;
    const stage = element?.closest<HTMLElement>(".stage");
    if (!visible || !contextual || !element || !stage) return;
    const lesson = stage.querySelector<HTMLElement>(".cs-first-pixel");
    const contents = [element.querySelector<HTMLElement>(".cs-pro-panel-header"), element.querySelector<HTMLElement>(".cs-experiment-panel"), element.querySelector<HTMLElement>('.cs-pro-properties-panel:not([hidden]) .insp')].filter((node): node is HTMLElement => !!node);
    const measure = () => {
      const bounds = stage.getBoundingClientRect();
      const contentHeight = 2 + contents.reduce((sum, node) => sum + node.getBoundingClientRect().height, 0);
      const bottomInset = parseFloat(getComputedStyle(element).getPropertyValue("--context-panel-bottom-inset")) || 96;
      const lessonBounds = lesson?.getBoundingClientRect();
      const reserved = lessonBounds?.width && lessonBounds.height ? [{ x: lessonBounds.left - bounds.left, y: lessonBounds.top - bounds.top, w: lessonBounds.width, h: lessonBounds.height }] : [];
      const next = { width: bounds.width, height: bounds.height, contentHeight: Math.ceil(contentHeight), bottomInset, reserved };
      setMetrics((previous) => previous && previous.width === next.width && previous.height === next.height && previous.contentHeight === next.contentHeight && previous.bottomInset === next.bottomInset && JSON.stringify(previous.reserved) === JSON.stringify(reserved) ? previous : next);
    };
    measure();
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
    observer?.observe(stage);
    if (lesson) observer?.observe(lesson);
    for (const content of contents) observer?.observe(content);
    return () => observer?.disconnect();
  }, [visible, contextual, activePane, project, selection, experimenting]);

  useLayoutEffect(() => {
    if (!visible || !contextual || !metrics) return;
    setPlacement((previous) => {
      const next = contextPanelPlacement({ ...metrics, selection: propertiesVisible ? selectionBounds : null, previous });
      return previous && previous.x === next.x && previous.y === next.y && previous.w === next.w && previous.h === next.h && previous.corner === next.corner ? previous : next;
    });
  }, [visible, contextual, metrics, propertiesVisible, selectionBounds]);

  useEffect(() => {
    const changed = selection !== previousSelection.current;
    previousSelection.current = selection;
    if (changed && selected) onClose();
  }, [selection, selected, onClose]);

  useEffect(() => {
    const changed = held !== previousHeld.current;
    previousHeld.current = held;
    if (!changed || !held || !open) return;
    const keyboardFocusInside = panel.current?.contains(document.activeElement);
    onClose();
    if (keyboardFocusInside)
      panel.current?.closest(".editor")?.querySelector<HTMLElement>(".cs-placement-actions")?.focus({ preventScroll: true });
  }, [held, open, onClose]);

  useEffect(() => {
    const opening = open && !previousCatalogOpen.current;
    previousCatalogOpen.current = open;
    const source = document.activeElement;
    if (opening && source instanceof HTMLElement && source.matches(":focus-visible") && !panel.current?.contains(source))
      panel.current?.querySelector<HTMLInputElement>('.cs-pro-parts-panel [role="searchbox"]')?.focus({ preventScroll: true });
  }, [open]);

  // Only a single PartInspector displays the live rule that the canvas can avoid repeating.
  const inspectedPart = propertiesVisible && selectedParts.length === 1 ? selectedParts[0]!.id : "";
  useEffect(() => { onInspectorSelectionChange?.(inspectedPart ? [inspectedPart] : []); }, [inspectedPart, onInspectorSelectionChange]);
  useEffect(() => () => onInspectorSelectionChange?.([]), [onInspectorSelectionChange]);

  const closePanel = (source: HTMLElement) => {
    source.closest(".editor")?.querySelector<HTMLButtonElement>(".cs-add-tool, .cs-view-trigger, .cs-pro-panels-toggle")?.focus({ preventScroll: true });
    if (propertiesVisible || detailsOpen) setDismissedSelection(selection);
    onClose();
  };
  const showProperties = () => {
    setDismissedSelection(null);
    onClose();
  };

  const positioned = contextual && placement;
  return <div ref={panel} className="cs-pro-workspace-panels" data-open={visible} data-active-panel={activePane ?? "experiment"} data-context-card={contextual} data-panel-placement={positioned ? `${positioned.corner}:${positioned.x},${positioned.y},${positioned.w},${positioned.h}` : "catalog"} style={positioned ? { "--context-panel-x": `${positioned.x}px`, "--context-panel-y": `${positioned.y}px`, "--context-panel-width": `${positioned.w}px`, "--context-panel-height": `${positioned.h}px` } as CSSProperties : undefined} hidden={!visible} onKeyDown={(event) => {
    if (event.key === "Escape" && !event.defaultPrevented) {
      event.preventDefault();
      if (editor.get().placing) {
        cancelPlacing();
        return;
      }
      closePanel(event.currentTarget);
    }
  }}>
    {activePane && <div className="cs-pro-panel-header">
      {selected && !detailsOpen ? <div className="cs-pro-panel-tabs" role="tablist" aria-label={text("panel")} onKeyDown={(event) => {
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
        event.preventDefault();
        const next = event.key === "Home" ? "parts" : event.key === "End" ? "properties" : activePane === "parts" ? "properties" : "parts";
        if (next === "parts") onShowParts(); else showProperties();
        event.currentTarget.querySelector<HTMLButtonElement>(`[data-panel-tab="${next}"]`)?.focus();
      }}>
        {(["parts", "properties"] as const).map((pane) => <button key={pane} type="button" id={`${id}-${pane}-tab`} data-panel-tab={pane} role="tab" aria-selected={activePane === pane} aria-controls={`${id}-${pane}`} tabIndex={activePane === pane ? 0 : -1} onClick={pane === "parts" ? onShowParts : showProperties}>{pane === "parts" ? t("left.parts") : text("properties")}</button>)}
      </div> : <strong>{detailsOpen ? t("inspector.circuit") : t("left.parts")}</strong>}
      <button className="icon-btn" type="button" aria-label={text("close")} onClick={(event) => closePanel(event.currentTarget)}><I.x size={16} /></button>
    </div>}
    <div className="cs-inspector-stack" data-pro-experiment={activePane ? "rail" : "floating"} data-has-experiment={experimenting} data-pro-visible={visible}>
      <ExperimentPanel />
      <div className="cs-pro-parts-panel" id={`${id}-parts`} role={selected ? "tabpanel" : "region"} aria-labelledby={selected ? `${id}-parts-tab` : undefined} aria-label={selected ? undefined : t("left.parts")} hidden={activePane !== "parts"}><LeftPanel /></div>
      <div className="cs-pro-properties-panel" id={`${id}-properties`} role="tabpanel" aria-labelledby={propertiesVisible ? `${id}-properties-tab` : undefined} data-contextual-inspector={propertiesVisible} data-selected-parts={inspectedPart || undefined} hidden={!propertiesVisible}><Inspector /></div>
      <div className="cs-pro-properties-panel" id={`${id}-circuit`} role="region" aria-label={t("inspector.circuit")} data-circuit-details hidden={!detailsOpen}><aside className="right-panel scroll"><CircuitInspector /></aside></div>
    </div>
  </div>;
}
