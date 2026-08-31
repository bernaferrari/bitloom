import { createEffect, untrack, type Accessor } from "solid-js";

export type PlacementRecommendationDecision =
  | Readonly<{ kind: "idle"; nextArmKey: string }>
  | Readonly<{ kind: "keep"; nextArmKey: string }>
  | Readonly<{ kind: "arm"; nextArmKey: string; typeId: string }>
  | Readonly<{ kind: "cancel"; nextArmKey: string }>;

/**
 * Keeps automatic first-hour placement help separate from deliberate tool use.
 * Hydration can reveal the completed scaffold after a recommendation was armed;
 * only that automatic arm is cancelled when the recommendation becomes fulfilled.
 */
export function resolvePlacementRecommendation(input: {
  missionId: string;
  recommendedType: string | null;
  lastArmKey: string;
  currentPlaceType: string;
  currentTool: string;
}): PlacementRecommendationDecision {
  if (!input.missionId) return { kind: "idle", nextArmKey: "" };

  const nextArmKey = `${input.missionId}:${input.recommendedType ?? "done"}`;
  if (!input.recommendedType) {
    const recommendationWasAutoArmed =
      input.lastArmKey.length > 0 && !input.lastArmKey.endsWith(":done");
    return recommendationWasAutoArmed && input.currentTool === "place"
      ? { kind: "cancel", nextArmKey }
      : { kind: "idle", nextArmKey };
  }

  if (nextArmKey === input.lastArmKey && input.currentPlaceType === input.recommendedType) {
    return { kind: "keep", nextArmKey };
  }
  return { kind: "arm", nextArmKey, typeId: input.recommendedType };
}

/** Install the recommendation lifecycle without growing the Studio coordinator. */
export function installPlacementRecommendation<Mission, Component>(input: {
  mission: Accessor<Mission | null | undefined>;
  components: Accessor<readonly Component[]>;
  recommend: (
    mission: Mission | null | undefined,
    components: readonly Component[],
  ) => string | null;
  currentPlaceType: Accessor<string>;
  currentTool: Accessor<string>;
  arm: (typeId: string) => void;
  cancel: () => void;
}): void {
  let lastArmKey = "";
  createEffect(() => {
    const mission = input.mission();
    const decision = resolvePlacementRecommendation({
      missionId: (mission as { id?: string } | null | undefined)?.id ?? "",
      recommendedType: input.recommend(mission, input.components()),
      lastArmKey,
      currentPlaceType: untrack(input.currentPlaceType),
      currentTool: untrack(input.currentTool),
    });
    lastArmKey = decision.nextArmKey;
    if (decision.kind === "arm") input.arm(decision.typeId);
    else if (decision.kind === "cancel") input.cancel();
  });
}
