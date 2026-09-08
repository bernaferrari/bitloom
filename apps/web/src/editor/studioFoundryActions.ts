import { uiText as t, type LocaleId } from "../lib/i18n";
import {
  analyzeEdgeTiming,
  pushEdgeWaveSample,
  touchModuleUse,
  type EdgeWaveSample,
} from "../lib/foundryFloor";
import { localizeTimingCoach } from "../lib/timingCoachCopy";
import { planClockEdge, planClockTree } from "./studioStampActions";
import { clockEdgeStatusLine } from "./studioMissionUi";
import { resolveArmedFoundryModule } from "./studioWindowKeys";

export function applyArmFoundryModule(p: {
  locale: LocaleId;
  ref: string;
  floor: { modules: readonly { id: string; ref?: string; name: string }[] };
  patchFoundry: (next: unknown) => void;
  setArmed: (mod: { id: string; ref: string; name: string } | null) => void;
  choosePlaceType: (typeId: string) => void;
  setStatus: (status: string) => void;
}): void {
  try {
    const mod = resolveArmedFoundryModule(p.floor.modules, p.ref);
    if (!mod) {
      p.setStatus(t("status.stampNeedFold", p.locale));
      p.setArmed(null);
      return;
    }
    try {
      p.patchFoundry(touchModuleUse(p.floor as never, mod.id));
    } catch {
      /* */
    }
    p.setArmed(mod);
    p.choosePlaceType("C-SUBCIRCUIT");
    p.setStatus(t("status.armedModule", p.locale).replace("{ref}", mod.name || mod.ref));
  } catch {
    p.setStatus(t("status.armModule", p.locale).replace("{ref}", p.ref));
  }
}

export function applyDistributeClockTree(p: {
  locale: LocaleId;
  ready: boolean;
  components: readonly { typeId: string }[];
  layerId: string;
  dispatchWires: (wires: unknown[]) => void;
  setStatus: (status: string) => void;
  armEdge: (links: number) => void;
  refresh: () => void;
}): unknown[] {
  const plan = planClockTree({
    canMutate: p.ready,
    components: p.components.map((component) => ({ typeId: component.typeId, x: 0, y: 0 })),
    layerId: p.layerId,
  });
  if (!p.ready) {
    p.setStatus(t("status.clockTreeEmpty", p.locale));
    return [];
  }
  if (plan.links > 0) p.dispatchWires(plan.wires);
  p.setStatus(
    plan.links <= 0
      ? t("status.clockTreeEmpty", p.locale)
      : t("status.clockTreeDone", p.locale).replace("{n}", String(plan.links)),
  );
  if (plan.armEdge) p.armEdge(plan.links);
  p.refresh();
  return plan.segs;
}

export async function applyStepClockEdge(p: {
  locale: LocaleId;
  clockPhase: string;
  setSimRunning: (v: boolean) => void;
  simRunning: boolean;
  runSim: () => void | Promise<boolean | void>;
  sample: () => Record<string, string>;
  setClockPhase: (phase: string) => void;
  edgeWave: () => EdgeWaveSample[];
  setEdgeWave: (fn: (w: EdgeWaveSample[]) => EdgeWaveSample[]) => void;
  setStatus: (status: string) => void;
}): Promise<void> {
  const before = p.clockPhase;
  if (!p.simRunning) p.setSimRunning(true);
  try {
    if ((await p.runSim()) === false) return;
  } catch {
    p.setStatus(t("status.simRunFailed", p.locale));
    return;
  }
  const beforeVals = p.sample();
  const after = planClockEdge({ before, beforeVals, afterVals: {} }).after;
  p.setClockPhase(after);
  try {
    if ((await p.runSim()) === false) return;
  } catch {
    p.setStatus(t("status.simRunFailed", p.locale));
    return;
  }
  const planned = planClockEdge({ before, beforeVals, afterVals: p.sample() });
  let nextWave = p.edgeWave();
  p.setEdgeWave((w) => {
    nextWave = pushEdgeWaveSample(w, {
      t: (w.at(-1)?.t ?? 0) + 1,
      edge: planned.edge,
      values: planned.values,
    });
    return nextWave;
  });
  try {
    p.setStatus(
      clockEdgeStatusLine(
        t(planned.edgeKey, p.locale),
        localizeTimingCoach(analyzeEdgeTiming(nextWave), p.locale),
      ),
    );
  } catch {
    p.setStatus(t(planned.edgeKey, p.locale));
  }
}
