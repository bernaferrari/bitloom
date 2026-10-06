import { createEffect, createMemo, createSignal } from "solid-js";
import type { YComponent, YWire } from "@signal-foundry/collab";
import type { ComponentId } from "@signal-foundry/core";
import type { LocaleId } from "../lib/i18n";
import type { GeometryCircuitLibrary } from "./document/componentGeometry";
import {
  flattenObjectTreeRows,
  nextExpandedSet,
  nextTreeFocusIndex,
  objectTreeCopy,
  objectTreeRowTabIndex,
  rowSelector,
  scrollTopForFocus,
  selectionAnnouncement,
  toggleAnnouncement,
  visibleObjectTreeRows,
} from "./objectTreePanelModel";
import { buildObjectTreeModel } from "./workspace/objectTreeModel";

export type ObjectTreePanelProps = {
  focusRequest?: number;
  locale: LocaleId;
  hierarchy: readonly string[];
  components: readonly YComponent[];
  wires: readonly YWire[];
  nodeByCompPin: Readonly<Record<string, string>>;
  values: Readonly<Record<string, string>>;
  circuitLibrary?: GeometryCircuitLibrary | undefined;
  selectedIds: readonly string[];
  selectedWireIds: readonly string[];
  onSelectComponent: (componentId: ComponentId) => void;
  onToggleComponent?: (componentId: ComponentId) => void;
  onSelectWire: (wireId: string) => void;
};

export function createObjectTreeController(props: ObjectTreePanelProps) {
  const copy = () => objectTreeCopy(props.locale);
  const model = createMemo(() => buildObjectTreeModel(props));
  const [expanded, setExpanded] = createSignal<ReadonlySet<string>>(new Set());
  const [announcement, setAnnouncement] = createSignal("");
  const [activeRow, setActiveRow] = createSignal("root");
  const [scrollTop, setScrollTop] = createSignal(0);
  let section: HTMLElement | undefined;
  let viewport: HTMLDivElement | undefined;
  let consumedFocusRequest = 0;
  let treeOwnsFocus = false;

  const rows = createMemo(() =>
    flattenObjectTreeRows(model().components, model().nets, expanded()),
  );
  const visibleRows = createMemo(() => visibleObjectTreeRows(rows(), scrollTop()));

  const rowForKey = (key: string) => {
    const selector = rowSelector(key);
    if (!selector) return undefined;
    if ("root" in selector) return section?.querySelector<HTMLElement>("[data-object-root]");
    return section?.querySelector<HTMLElement>(`[${selector.attribute}="${selector.id}"]`);
  };

  const focusLogicalRow = (index: number) => {
    const row = rows()[index];
    if (!row) return;
    const nextTop = scrollTopForFocus(index, scrollTop());
    if (nextTop !== null) {
      setScrollTop(nextTop);
      if (viewport) viewport.scrollTop = nextTop;
    }
    setActiveRow(row.key);
    rowForKey(row.key)?.focus({ preventScroll: true });
    queueMicrotask(() => rowForKey(row.key)?.focus({ preventScroll: true }));
  };

  createEffect(() => {
    const request = props.focusRequest ?? 0;
    const firstComponent = model().components[0];
    if (!firstComponent || request <= consumedFocusRequest) return;
    const index = rows().findIndex(
      (row) => row.kind === "component" && row.component.id === firstComponent.id,
    );
    if (index < 0) return;
    focusLogicalRow(index);
    consumedFocusRequest = request;
  });

  createEffect(() => {
    model();
    const key = activeRow();
    if (!treeOwnsFocus || section?.contains(document.activeElement)) return;
    rowForKey(key)?.focus({ preventScroll: true });
  });

  createEffect(() => {
    const component = model().components.find((candidate) =>
      props.selectedIds.includes(candidate.id),
    );
    if (component) {
      if (!treeOwnsFocus) setActiveRow(`component:${component.id}`);
      if (props.selectedIds.length > 1) return;
      setAnnouncement(selectionAnnouncement({ kind: "component", component }, copy()));
      return;
    }
    const net = model().nets.find((candidate) => props.selectedWireIds.includes(candidate.id));
    if (net) {
      setActiveRow(`net:${net.id}`);
      setAnnouncement(selectionAnnouncement({ kind: "net", net }, copy()));
    }
  });

  const toggle = (id: string) => {
    const component = model().components.find((candidate) => candidate.id === id);
    const restoreFocus = activeRow();
    setExpanded((current) => {
      const { next, expanded: nowOpen } = nextExpandedSet(current, id);
      if (component) setAnnouncement(toggleAnnouncement(component, nowOpen, copy()));
      return next;
    });
    if (treeOwnsFocus) rowForKey(restoreFocus)?.focus({ preventScroll: true });
  };

  const moveFocus = (event: KeyboardEvent) => {
    const current = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-object-row]");
    const next = nextTreeFocusIndex(current?.dataset.objectKey ?? "root", rows(), event.key);
    if (next === null) return false;
    event.preventDefault();
    event.stopPropagation();
    if (next === -1) {
      setActiveRow("root");
      rowForKey("root")?.focus({ preventScroll: true });
    } else focusLogicalRow(next);
    return true;
  };

  return {
    copy,
    model,
    expanded,
    announcement,
    setAnnouncement,
    activeRow,
    setActiveRow,
    setScrollTop,
    rows,
    visibleRows,
    toggle,
    moveFocus,
    rowTabIndex: (key: string) => objectTreeRowTabIndex(activeRow(), key),
    setSection: (el: HTMLElement) => {
      section = el;
    },
    setViewport: (el: HTMLDivElement) => {
      viewport = el;
    },
    markTreeOwnsFocus: (owns: boolean) => {
      treeOwnsFocus = owns;
    },
    treeOwnsFocus: () => treeOwnsFocus,
    restoreActiveFocus: () => rowForKey(activeRow())?.focus({ preventScroll: true }),
    props,
  };
}
