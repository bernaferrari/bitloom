import { uiText as t, type LocaleId } from "../lib/i18n";
import { listWires } from "@signal-foundry/collab";
import { wireMagnetPx } from "../lib/firstHour";
import { screenPixelsToWorldDistance } from "./selection/hitTesting";
import { coachToastCopy } from "../lib/coachToastCopy";
import { marqueeStatusPlan } from "./studioKeyboardEdit";
import { resolvePointerRelease, type PointerReleasePlan } from "./workspace/pointerRelease";
import type { PointerGesture } from "./gestures/state";
import type { OpaqueStudioSession } from "./studioAppSession";
import { activeWireGesture, preferredWireTargetDirection } from "./workspace/magneticWiring";

const MAGNET = 26;

// The app `s` object is a live closure; builders stay structural (same as studioAppSession).
interface PointerUpHostView {
  localeId: () => LocaleId;
  tool: () => string;
  directWireActive: () => boolean;
  getWireOrigin: () => Parameters<typeof resolvePointerRelease>[0]["wireOrigin"];
  cursorWorld: () => { x: number; y: number };
  getRenderer: () => { getCamera(): { zoom: number } } | undefined;
  activeMission: () => { id?: string } | null;
  nearestPin: (
    world: { x: number; y: number },
    maxDistPx?: number,
    prefer?: "in" | "out",
  ) => NonNullable<PointerReleasePlan["wireTarget"]> | null;
  nearestDirectPin: (
    world: { x: number; y: number },
    maxDistPx: number,
  ) => NonNullable<PointerReleasePlan["wireTarget"]> | null;
  getButtonHeldId: () => string | null;
  clearButtonHeldId: () => void;
  placeGestureState: { lockedUntilUp: boolean };
  drag: () => PointerGesture | null;
  components: () => readonly never[];
  componentSize: (component: never) => { w: number; h: number };
  getBinding: () => Parameters<typeof listWires>[0] | undefined;
  selectedIds: () => readonly string[];
  selectedWireIds: () => readonly string[];
  finishWireTo: (target: NonNullable<PointerReleasePlan["wireTarget"]>) => boolean;
  clearWireOriginAndGesture: () => void;
  setWireActive: (active: boolean) => void;
  setWireDraft: (points: null) => void;
  setWirePreviewPts: (points: null) => void;
  setWireConnectionPreview: (preview: null) => void;
  setMagnet: (point: null) => void;
  refresh: () => void;
  setDrag: (drag: null) => void;
  inputDrives: () => Record<string, unknown>;
  setInputDrives: (drives: Record<string, unknown>) => void;
  simRunning: () => boolean;
  runSim: () => void;
  setStatus: (status: string) => void;
  setSelectedIds: (ids: string[]) => void;
  setSelectedWireIds: (ids: string[]) => void;
  endGestureUndoCapture: () => void;
  setGuides: (guides: never[]) => void;
}

function session(s: OpaqueStudioSession): PointerUpHostView {
  return s as unknown as PointerUpHostView;
}

/** Pointer-up release handling (verbatim move of the app's onPointerUp body). */
export function applyStudioPointerUp(bag: OpaqueStudioSession, cancelled = false): void {
  const s = session(bag);
  s.placeGestureState.lockedUntilUp = false;
  if (cancelled) {
    // An OS interruption is not a user's confirmation, even over a valid pin.
    if (s.getWireOrigin()) cancelDirectWire(s, true);
    const held = s.getButtonHeldId();
    if (held) applyButtonRelease(s, held);
    s.endGestureUndoCapture();
    s.setGuides([]);
    s.setDrag(null);
    s.refresh();
    return;
  }
  const release = resolvePointerRelease({
    tool: s.tool(),
    wireGesture: activeWireGesture(s.tool(), s.directWireActive()),
    wireOrigin: s.getWireOrigin(),
    cursorWorld: s.cursorWorld(),
    wireThreshold: screenPixelsToWorldDistance(12, s.getRenderer()?.getCamera().zoom ?? 1),
    findWireTarget: (point) => {
      const magnet = wireMagnetPx(s.activeMission()?.id, MAGNET);
      if (s.directWireActive()) return s.nearestDirectPin(point, magnet);
      return s.nearestPin(point, magnet, preferredWireTargetDirection(s.getWireOrigin())) ?? s.nearestPin(point, magnet);
    },
    buttonHeldId: s.getButtonHeldId(),
    drag: s.drag(),
    components: s.components(),
    wires: s.getBinding() ? listWires(s.getBinding()!) : [],
    selection: { componentIds: [...s.selectedIds()], wireIds: [...s.selectedWireIds()] },
    componentSize: s.componentSize,
  });
  if (release.isWiring) {
    const committed = release.wireTarget ? s.finishWireTo(release.wireTarget) : false;
    if (s.directWireActive() && !committed) {
      cancelDirectWire(s, release.cancelWire);
    }
    s.setDrag(null);
    return;
  }
  if (release.releaseButtonId) {
    applyButtonRelease(s, release.releaseButtonId);
  }
  const marquee = release.marquee;
  if (marquee) {
    s.setSelectedIds([...marquee.selection.componentIds]);
    s.setSelectedWireIds([...marquee.selection.wireIds]);
    applyMarqueeStatus(
      s,
      marqueeStatusPlan({
        additive: marquee.additive,
        componentCount: marquee.selection.componentIds.length,
        wireCount: marquee.selection.wireIds.length,
        hitComponentCount: marquee.hitComponentCount,
        hitWireCount: marquee.hitWireCount,
      }),
    );
  }
  if (release.endGestureUndo) s.endGestureUndoCapture();
  s.setGuides([]);
  s.setDrag(null);
}

function cancelDirectWire(s: PointerUpHostView, announce: boolean): void {
  s.clearWireOriginAndGesture();
  s.setWireActive(false);
  s.setWireDraft(null);
  s.setWirePreviewPts(null);
  // Keep an invalid verdict visible after release so the learner can read why
  // the connection was rejected. Empty-space cancellation has no verdict.
  if (announce) s.setWireConnectionPreview(null);
  s.setMagnet(null);
  if (announce) s.setStatus(t("status.wireDragCancelled", s.localeId()));
  s.refresh();
}

function applyButtonRelease(s: PointerUpHostView, id: string): void {
  s.clearButtonHeldId();
  s.setInputDrives({ ...s.inputDrives(), [id]: "0" });
  s.setStatus(t("status.buttonUp", s.localeId()));
  if (s.simRunning()) queueMicrotask(() => s.runSim());
}

function applyMarqueeStatus(
  s: PointerUpHostView,
  plan: ReturnType<typeof marqueeStatusPlan>,
): void {
  s.setStatus(
    plan.kind === "cleared"
      ? coachToastCopy("Selection cleared", s.localeId())
      : t(
          plan.kind === "partsWiresPlus" ? "status.partsWiresPlus" : "status.partsWires",
          s.localeId(),
        )
          .replace("{p}", String(plan.parts))
          .replace("{w}", String(plan.wires)),
  );
}
