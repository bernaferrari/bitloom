import {isDuo} from "../game/duoPrograms";
import {isPipelineCpu} from "../game/pipelineCpu";
import { useMemo, useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import type { ScreenBox } from "../canvas/signalLayout";
import { experimentStore } from "../state/experiments";
import { signalView, setSignalDetail } from "../state/signalView";
import { signalDetailCopy } from "./signalDetailCopy";
import { useStore } from "../state/store";
import { isMips } from "../game/mips";
import { ChipPorts, CompactChipPorts } from "./ChipPorts";
import { MachineLab, labKind } from "./MachineLab";
import { StarterLab } from "./StarterLab";
import { LiveTable } from "./LiveTable";
import { isStarter } from "../state/starter";
import { editor } from "../state/editor";
import { ExperimentPanel } from "./ExperimentPanel";
import { CircuitInspector, Inspector } from "./Inspector";
import { PartsCatalog } from "./PartsCatalog";
import { I } from "./icons";
import { useT } from "./useT";
import { workbenchEntryCopy } from "./workbenchEntryCopy";
import { cancelPlacing } from "./game/placing";
import { contextPanelPlacement, type ContextPanelPlacement } from "./contextPanelPlacement";
import "./professionalPanels.css";

/** Reserve a stable properties rail only where the board has enough working room. */
export function useDockedInspector(enabled: boolean) {
  const [wide, setWide] = useState(() => typeof matchMedia === "function" && matchMedia("(min-width: 1100px)").matches);
  useEffect(() => {
    if (typeof matchMedia !== "function") return;
    const query = matchMedia("(min-width: 1100px)");
    const update = () => setWide(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return enabled && wide;
}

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
export function ProfessionalPanels({ open, detailsOpen = false, id, onClose, onInspectorSelectionChange, selectionBounds, focused = false, docked = false }: {
  open: boolean;
  focused?: boolean;
  docked?: boolean;
  detailsOpen?: boolean;
  id: string;
  onClose: () => void;
  onShowParts: () => void;
  onInspectorSelectionChange?: (ids: string[]) => void;
  selectionBounds?: ScreenBox | null;
}) {
  const t = useT();
  const valuesVisible = useStore(signalView, s=>s.enabled && s.detail==="all");
  const experimenting = useStore(experimentStore, (state) => !!state.session);
  const locale = useStore(editor, (state) => state.locale);
  const project = useStore(editor, (state) => state.project);
  const active = useStore(editor, (state) => state.active);
  const selection = useStore(editor, (state) => state.selection);
  const placing = useStore(editor, (state) => state.placing);
  const panel = useRef<HTMLDivElement>(null);
  const previousHeld = useRef<string | null>(null);
  const previousSelection = useRef(selection);
  const [dismissedSelection, setDismissedSelection] = useState<readonly string[] | null>(null);
  const circuit = project.circuits[active]!;
  const lab = useMemo(()=>labKind(project,active),[project,active]);
  const selectedParts = circuit.parts.filter((part) => selection.includes(part.id));
  const selected = selectedParts.length > 0 || circuit.wires.some((wire) => selection.includes(wire.id));
  const propertiesVisible = !open && !detailsOpen && selected && selection !== dismissedSelection && !placing;
  const activePane = open ? null : detailsOpen ? "circuit" : propertiesVisible ? "properties" : null;
  const visible = docked || !!activePane || experimenting;
  const contextual = !docked;
  const [metrics, setMetrics] = useState<{ width: number; height: number; contentHeight: number; bottomInset: number; reserved: ScreenBox[] } | null>(null);
  const [placement, setPlacement] = useState<ContextPanelPlacement | null>(null);
  const held = placing ? `${placing.kind}:${placing.chip ?? ""}` : null;
  const text = (key: Parameters<typeof workbenchEntryCopy>[1]) => workbenchEntryCopy(locale, key);

  useLayoutEffect(() => {
    const element = panel.current;
    const stage = element?.closest<HTMLElement>(".stage");
    if (!visible || !contextual || !element || !stage) return;
    const lesson = stage.querySelector<HTMLElement>(".cs-first-pixel");
    const dock = stage.querySelector<HTMLElement>(".cs-editor-dock");
    const contents = [element.querySelector<HTMLElement>(".cs-pro-panel-header"), element.querySelector<HTMLElement>(".cs-experiment-panel"), element.querySelector<HTMLElement>('.cs-pro-properties-panel:not([hidden]) .insp')].filter((node): node is HTMLElement => !!node);
    const measure = () => {
      const bounds = stage.getBoundingClientRect();
      const contentHeight = 2 + contents.reduce((sum, node) => sum + node.getBoundingClientRect().height, 0);
      // The card never covers the dock: tools, parts bar, cost readout and zoom stay reachable.
      const dockBox = dock?.getBoundingClientRect();
      const bottomInset = Math.max(parseFloat(getComputedStyle(element).getPropertyValue("--context-panel-bottom-inset")) || 96, dockBox?.height ? Math.ceil(bounds.bottom - dockBox.top + 8) : 0);
      const lessonBounds = lesson?.getBoundingClientRect();
      const reserved = lessonBounds?.width && lessonBounds.height ? [{ x: lessonBounds.left - bounds.left, y: lessonBounds.top - bounds.top, w: lessonBounds.width, h: lessonBounds.height }] : [];
      // Keep circuit inputs reachable while inspecting another part on a compact screen.
      for (const input of stage.querySelectorAll<SVGGraphicsElement>("svg.canvas .kind-switch, svg.canvas .kind-button, svg.canvas .kind-clock")) {
        const box = input.getBoundingClientRect();
        if (box.width && box.height) reserved.push({ x: box.left - bounds.left, y: box.top - bounds.top, w: box.width, h: box.height });
      }
      const next = { width: bounds.width, height: bounds.height, contentHeight: Math.ceil(contentHeight), bottomInset, reserved };
      setMetrics((previous) => previous && previous.width === next.width && previous.height === next.height && previous.contentHeight === next.contentHeight && previous.bottomInset === next.bottomInset && JSON.stringify(previous.reserved) === JSON.stringify(reserved) ? previous : next);
    };
    measure();
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
    observer?.observe(stage);
    if (lesson) observer?.observe(lesson);
    if (dock) observer?.observe(dock);
    for (const content of contents) observer?.observe(content);
    return () => observer?.disconnect();
  }, [visible, contextual, activePane, project, selection, selectionBounds, experimenting]);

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

  // Only a single PartInspector displays the live rule that the canvas can avoid repeating.
  const inspectedPart = propertiesVisible && selectedParts.length === 1 ? selectedParts[0]!.id : "";
  useEffect(() => { onInspectorSelectionChange?.(inspectedPart ? [inspectedPart] : []); }, [inspectedPart, onInspectorSelectionChange]);
  useEffect(() => () => onInspectorSelectionChange?.([]), [onInspectorSelectionChange]);

  const closePanel = (source: HTMLElement) => {
    source.closest(".editor")?.querySelector<HTMLButtonElement>(".cs-parts-all, .cs-add-tool, .cs-more-trigger")?.focus({ preventScroll: true });
    if (propertiesVisible || detailsOpen) setDismissedSelection(selection);
    onClose();
  };

  const positioned = contextual && placement;
  return <><div ref={panel} className="cs-pro-workspace-panels" data-open={visible} data-docked={docked} data-active-panel={activePane ?? "experiment"} data-context-card={contextual} data-panel-placement={positioned ? `${positioned.corner}:${positioned.x},${positioned.y},${positioned.w},${positioned.h}` : "catalog"} style={positioned ? { "--context-panel-x": `${positioned.x}px`, "--context-panel-y": `${positioned.y}px`, "--context-panel-width": `${positioned.w}px`, "--context-panel-height": `${positioned.h}px` } as CSSProperties : undefined} hidden={!visible} onKeyDown={(event) => {
    if (event.key === "Escape" && !event.defaultPrevented) {
      event.preventDefault();
      if (editor.get().placing) {
        cancelPlacing();
        return;
      }
      closePanel(event.currentTarget);
    }
  }}>
    {docked && !activePane && !experimenting && <div className="cs-inspector-idle">
      {lab?<MachineLab key={project.id} project={project} kind={lab}/>:circuit.isChip ? <ChipPorts circuit={circuit}/> : isStarter(project) ? <StarterLab/> : <section data-board-overview="">
        <h2>{t("inspector.circuit")}</h2>
        <div><I.layers size={16}/>{t("inspector.parts")}<b>{circuit.parts.length}</b></div>
        <div><I.wire size={16}/>{t("cat.wiring")}<b>{circuit.wires.length}</b></div>
        <p>{text("selectToInspect")}</p>
      </section>}
      {!lab&&<LiveTable/>}
      {circuit.parts.length > 0 && <label>
        <I.waves size={16}/>
        {signalDetailCopy(locale, "title")}
        <input type="checkbox" checked={valuesVisible} onChange={e=>setSignalDetail(e.target.checked ? "all" : "hidden")}/>
      </label>}
      {!lab && !isStarter(project) && <section data-board-help="">
        <p><I.wire size={16}/>{text("wireHint")}</p>
        <button type="button" onClick={() => editor.set({ shortcuts: true })}><I.keyboard size={16}/>{t("shortcuts.title")}<kbd>?</kbd></button>
      </section>}
    </div>}
    {activePane === "circuit" && <div className="cs-pro-panel-header">
      <strong>{t("inspector.circuit")}</strong>
      <button className="icon-btn" type="button" aria-label={text("close")} onClick={(event) => closePanel(event.currentTarget)}><I.x size={16} /></button>
    </div>}
    {activePane === "properties" && <button className="icon-btn cs-pro-panel-close" type="button" aria-label={text("close")} onClick={(event) => closePanel(event.currentTarget)}><I.x size={16} /></button>}
    <div className="cs-inspector-stack" data-pro-experiment={activePane ? "rail" : "floating"} data-has-experiment={experimenting} data-pro-visible={visible}>
      <ExperimentPanel />
      <div className="cs-pro-properties-panel" id={`${id}-properties`} role="region" aria-label={text("properties")} data-contextual-inspector={propertiesVisible} data-selected-parts={inspectedPart || undefined} hidden={!propertiesVisible}><Inspector /></div>
      <div className="cs-pro-properties-panel" id={`${id}-circuit`} role="region" aria-label={t("inspector.circuit")} data-circuit-details hidden={!detailsOpen}><aside className="right-panel scroll"><CircuitInspector /></aside></div>
    </div>
  </div>
  {!focused && !docked && !visible && !placing && isStarter(project) && <>
    <div className="cs-compact-table"><LiveTable/></div>
    <StarterLab/>
  </>}
  {!focused && !docked && !visible && !placing && lab && <MachineLab key={lab==="states"?lab:project.id} compact project={project} kind={lab}/>}
  {!focused && !docked && !visible && !placing && circuit.isChip && (isMips(project) || isPipelineCpu(project) || isDuo(project)) &&
    <CompactChipPorts key={circuit.id} circuit={circuit}/>}
  <PartsCatalog open={open} onClose={onClose} /></>;
}
