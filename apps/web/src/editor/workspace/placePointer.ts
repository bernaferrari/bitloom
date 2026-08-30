import { getComponentDef } from "@signal-foundry/components";
import type { YComponent } from "@signal-foundry/collab";
import type { Point } from "@signal-foundry/core";
import type { Mission } from "../../lib/missions";
import { missionById } from "../../lib/missions";
import { componentCopy } from "../../lib/componentCopy";
import { uiText as t, type LocaleId } from "../../lib/i18n";
import { resolvePlacementFollowup } from "./placementFollowup";
import { createPlacementPlan, type PlacementOptions } from "./placement";
import { shouldAcceptPlaceGesture } from "../../lib/firstHour";
import { getStudioSession } from "../../lib/studioSession";
import { getActiveMissionId } from "../../lib/predGate";

export type PlaceGestureState = {
  lastAt: number;
  lockedUntilUp: boolean;
  readyTimer?: ReturnType<typeof setTimeout>;
};

export type PlacePointerContext = Readonly<{
  event: PointerEvent;
  world: Point;
  locale: LocaleId;
  placeType: string;
  components: readonly YComponent[];
  layerId: string;
  armedModule: { ref: string; name: string } | null;
  otherCircuit: { id: string; name: string } | null;
  gesture: PlaceGestureState;
  getComponentsAfter: () => readonly { typeId: string }[];
  getMission: () => Mission | null;
  dispatchPlace: (typeId: string, position: Point, options: PlacementOptions) => string | null;
  choosePlaceType: (typeId: string) => void;
  setPlaceGestureReady: (ready: boolean) => void;
  setSelectedIds: (ids: string[]) => void;
  setTool: (tool: string) => void;
  setSeededEmpty: (seeded: boolean) => void;
  setLastPlaceType: (typeId: string) => void;
  setStatus: (message: string) => void;
  trackPlace: (typeId: string) => void;
  grantDebugKitAchievement: () => void;
  refresh: () => void;
}>;

/** Handles a place-tool pointerdown without owning Solid state or document mutations. */
export function handlePlacePointerDown(context: PlacePointerContext): boolean {
  const { event, world, locale, placeType, gesture } = context;
  const definition = getComponentDef(placeType);
  const placement = createPlacementPlan({
    typeId: placeType,
    components: context.components,
    layerId: context.layerId,
    noteLabel: t("common.note", locale),
    armedModule: context.armedModule,
    otherCircuit: context.otherCircuit,
  });
  if (placement.error === "create-circuit-first") {
    context.setStatus(t("status.createCircuitFirst", locale));
    return true;
  }

  // Browsers often fire pointerdown + mousedown for one click — one place only.
  const now = performance.now();
  if (gesture.lockedUntilUp || !shouldAcceptPlaceGesture(now, gesture.lastAt, 100)) return true;
  gesture.lastAt = now;
  gesture.lockedUntilUp = true;
  context.setPlaceGestureReady(false);
  if (gesture.readyTimer) clearTimeout(gesture.readyTimer);
  gesture.readyTimer = setTimeout(() => context.setPlaceGestureReady(true), 110);

  const id = context.dispatchPlace(placeType, world, placement.options);
  if (!id) return true;
  if (event.shiftKey) {
    context.setSelectedIds([]);
    context.setStatus(
      t("status.placeArmedShift", locale).replace(
        "{name}",
        componentCopy(placeType, locale, { name: definition?.name ?? placeType }).name ||
          definition?.name ||
          placeType,
      ),
    );
  } else {
    context.setSelectedIds([id]);
    const placedName =
      componentCopy(placeType, locale, { name: definition?.name ?? placeType }).name ||
      definition?.name ||
      placeType;
    queueMicrotask(() => {
      const after = context.getComponentsAfter();
      const mission =
        context.getMission() ||
        missionById(String(getStudioSession().missionId || getActiveMissionId() || "")) ||
        null;
      const followup = resolvePlacementFollowup({
        mission,
        placedTypeId: placeType,
        components: after,
      });
      if (followup.kind === "wire") {
        context.setTool("wire");
        context.setStatus(t("status.placeArmedWire", locale).replace("{name}", placedName));
        return;
      }
      if (followup.kind === "place") {
        context.choosePlaceType(followup.typeId);
        context.setTool("place");
        context.setStatus(
          t("status.placeArmedNext", locale)
            .replace("{name}", placedName)
            .replace(
              "{next}",
              componentCopy(followup.typeId, locale, { name: followup.typeId.replace(/^C-/, "") })
                .name || followup.typeId.replace(/^C-/, ""),
            ),
        );
        return;
      }
      context.setTool("select");
      context.setStatus(t("status.placeOnce", locale).replace("{name}", placedName));
    });
  }
  context.setSeededEmpty(true);
  context.setLastPlaceType(placeType);
  context.trackPlace(placeType);
  if (
    [
      "C-LED",
      "C-PROBE",
      "C-HEXDIG",
      "C-SEVEN_SEG",
      "C-BITBAR",
      "C-SCOPE",
      "C-ASSERT",
      "C-LABEL",
      "C-VIA",
    ].includes(placeType)
  ) {
    context.grantDebugKitAchievement();
  }
  if (placeType === "C-ASSERT") context.setStatus(t("status.assertPlaced", locale));
  context.refresh();
  return true;
}
