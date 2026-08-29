import type { Mission } from "../../lib/missions";
import { recommendedPlaceType, shouldArmWireAfterPlace } from "../../lib/firstHour";

export type PlacementFollowup =
  | Readonly<{ kind: "wire" }>
  | Readonly<{ kind: "place"; typeId: string }>
  | Readonly<{ kind: "idle" }>;

export type PlacementFollowupInput = Readonly<{
  mission: Mission | null | undefined;
  placedTypeId: string;
  components: readonly { typeId: string }[];
}>;

/**
 * Decide the next tool state after a learner places a part. This keeps the
 * curriculum policy deterministic and leaves the studio component responsible
 * only for applying the resulting UI effects.
 */
export function resolvePlacementFollowup(input: PlacementFollowupInput): PlacementFollowup {
  const { mission, placedTypeId, components } = input;
  if (!mission) return { kind: "idle" };

  // A half-adder teaches XOR first, then AND, and only then wiring. Keeping
  // this explicit prevents the first XOR from prematurely entering wire mode.
  if (mission.id === "sf.half-add") {
    const hasXor = components.some((component) => component.typeId === "C-XOR");
    const hasAnd =
      components.some((component) => component.typeId === "C-AND") ||
      (components.some((component) => component.typeId === "C-NAND") &&
        components.some((component) => component.typeId === "C-NOT"));
    if (hasXor && hasAnd) return { kind: "wire" };
    if (!hasXor) return { kind: "place", typeId: "C-XOR" };
    return { kind: "place", typeId: "C-AND" };
  }

  if (shouldArmWireAfterPlace(mission, placedTypeId, [...components])) {
    return { kind: "wire" };
  }
  const nextTypeId = recommendedPlaceType(mission, [...components]);
  return nextTypeId ? { kind: "place", typeId: nextTypeId } : { kind: "idle" };
}
