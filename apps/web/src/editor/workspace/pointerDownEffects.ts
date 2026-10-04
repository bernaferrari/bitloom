import type { EditorPoint } from "../selection/geometry";
import type { PointerGesture } from "../gestures/state";
import type { PointerDownComponent, PointerDownSelectionPlan } from "./pointerDownSelection";

export type PointerDownSelectionMessages = Readonly<{
  junctionSelected: string;
  selected: string;
  groupMove: (name: string) => string;
  duplicated: string;
  buttonDown: string;
  wires: (count: number) => string;
  wireDeselected: string;
  shiftDragAdd: string;
  dragToSelect: string;
  componentSelected: (component: PointerDownComponent | null) => string;
}>;

export type PointerDownSelectionActions = Readonly<{
  components: () => readonly PointerDownComponent[];
  setSelectedIds: (ids: readonly string[]) => void;
  setSelectedWireIds: (ids: readonly string[]) => void;
  setSelectedGroupId: (id: string | null) => void;
  setDrag: (gesture: PointerGesture) => void;
  setStatus: (message: string) => void;
  setAwarenessSelection: (ids: readonly string[]) => void;
  setAwarenessSoftLock: (id: string) => void;
  beginGestureUndoCapture: () => void;
  beginMoveGesture: (
    ids: readonly string[],
    origin: EditorPoint,
    starts: Readonly<Record<string, EditorPoint>>,
  ) => PointerGesture;
  beginJunctionGesture: (id: string, origin: EditorPoint) => PointerGesture;
  beginWireSegmentGesture: (
    id: string,
    segmentIndex: number,
    points: readonly EditorPoint[],
  ) => PointerGesture;
  beginMarqueeGesture: (start: EditorPoint, additive: boolean) => PointerGesture;
  duplicateSelection: (includeWires: boolean, preserveSelection: boolean) => readonly string[];
  onMomentaryInput: (componentId: string) => void;
  onToggleInput: (componentId: string) => void;
  onOpenCode: (component: PointerDownComponent) => void;
  onComponentSelected: (component: PointerDownComponent | null, selectedCount: number) => void;
  onSimulationRequested: () => void;
  simulationRunning: () => boolean;
  onRefresh: () => void;
}>;

/**
 * Apply the already-planned select branch of a canvas pointer gesture.
 * Hit-testing, modifier semantics, and geometry remain framework-free inputs;
 * this adapter is the only stateful step before the document gesture starts.
 */
export function applyPointerDownSelection(
  plan: PointerDownSelectionPlan,
  worldRaw: EditorPoint,
  actions: PointerDownSelectionActions,
  messages: PointerDownSelectionMessages,
): void {
  if (plan.kind === "junction") {
    actions.setSelectedIds([]);
    actions.setSelectedWireIds(plan.junction.wireIds);
    actions.setSelectedGroupId(null);
    actions.setAwarenessSelection(plan.junction.wireIds);
    actions.beginGestureUndoCapture();
    actions.setDrag(
      actions.beginJunctionGesture(plan.junction.id, {
        x: plan.junction.x,
        y: plan.junction.y,
      }),
    );
    actions.setStatus(messages.junctionSelected);
    return;
  }

  if (plan.kind === "wire-segment") {
    actions.beginGestureUndoCapture();
    actions.setDrag(actions.beginWireSegmentGesture(plan.wireId, plan.segmentIndex, plan.points));
    actions.setStatus(messages.selected);
    return;
  }

  if (plan.kind === "group") {
    actions.setSelectedGroupId(plan.group.id);
    actions.setSelectedIds(plan.group.memberIds);
    const movableIds = Object.keys(plan.starts);
    if (movableIds.length) {
      actions.beginGestureUndoCapture();
      actions.setDrag(actions.beginMoveGesture(movableIds, worldRaw, plan.starts));
    }
    actions.setStatus(movableIds.length ? messages.groupMove(plan.group.name) : messages.selected);
    return;
  }

  const pointer = plan.decision;
  if (pointer.kind === "component") {
    if (pointer.clearGroup) actions.setSelectedGroupId(null);
    actions.setSelectedIds(pointer.selectedComponentIds);
    actions.setSelectedWireIds(pointer.selectedWireIds);
    const component =
      actions.components().find((candidate) => candidate.id === pointer.componentId) ?? null;
    actions.onComponentSelected(component, pointer.selectedComponentIds.length);
    actions.setAwarenessSelection(pointer.selectedComponentIds);
    actions.setAwarenessSoftLock(pointer.componentId);

    if (pointer.duplicate) {
      actions.beginGestureUndoCapture();
      const created = actions.duplicateSelection(true, true);
      const starts: Record<string, EditorPoint> = {};
      for (const id of created) {
        const duplicate = actions.components().find((candidate) => candidate.id === id);
        if (duplicate) starts[id] = { x: duplicate.x, y: duplicate.y };
      }
      actions.setDrag(actions.beginMoveGesture(created, worldRaw, starts));
      actions.setStatus(messages.duplicated);
      return;
    }
    if (pointer.inputAction === "momentary") {
      actions.onMomentaryInput(pointer.componentId);
      actions.setStatus(messages.buttonDown);
      if (actions.simulationRunning()) actions.onSimulationRequested();
      return;
    }
    if (pointer.inputAction === "toggle") {
      actions.onToggleInput(pointer.componentId);
      return;
    }
    if (pointer.openCode && component) {
      actions.onOpenCode(component);
      return;
    }
    const movableIds = Object.keys(plan.starts);
    if (movableIds.length) {
      actions.beginGestureUndoCapture();
      actions.setDrag(actions.beginMoveGesture(movableIds, worldRaw, plan.starts));
    }
    actions.setStatus(messages.componentSelected(component));
    return;
  }

  if (pointer.kind === "wire") {
    if (pointer.clearGroup) actions.setSelectedGroupId(null);
    actions.setSelectedIds(pointer.selectedComponentIds);
    actions.setSelectedWireIds(pointer.selectedWireIds);
    actions.setStatus(
      pointer.selectedWireIds.length
        ? messages.wires(pointer.selectedWireIds.length)
        : messages.wireDeselected,
    );
    actions.onRefresh();
    return;
  }

  if (pointer.clearComponents) {
    actions.setSelectedIds([]);
    actions.setSelectedWireIds([]);
    actions.setSelectedGroupId(null);
    actions.setAwarenessSelection([]);
  }
  actions.setDrag(actions.beginMarqueeGesture(worldRaw, pointer.additive));
  actions.setStatus(pointer.additive ? messages.shiftDragAdd : messages.dragToSelect);
}
