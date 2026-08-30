import { uiText as t, type LocaleId } from "../lib/i18n";
import {
  planChainWidthModules,
  planStampWidthModules,
  stampStatusKind,
  stampStatusMessage,
} from "./studioStampActions";

export function applyStampWidthModules(p: {
  locale: LocaleId;
  plan: ReturnType<typeof planStampWidthModules>;
  dispatch: (components: readonly { typeId: string; x: number; y: number }[]) => void;
  touchUses: (moduleId: string, placed: number) => void;
  setStatus: (status: string) => void;
  armWire: () => void;
  refresh: () => void;
}): { x: number; y: number }[] {
  const plan = p.plan;
  if (plan.kind === "no-board") {
    p.setStatus(t("status.stampNoBoard", p.locale));
    return [];
  }
  if (plan.kind === "need-fold") {
    p.setStatus(t("status.stampNeedFold", p.locale));
    return [];
  }
  if (plan.placed > 0) p.dispatch(plan.placement);
  if (plan.placed > 0 && plan.moduleId) p.touchUses(plan.moduleId, plan.placed);
  p.setStatus(
    stampStatusMessage(
      stampStatusKind(plan.placed, plan.need),
      p.locale,
      plan.placed,
      plan.need,
      plan.moduleName ?? "",
    ),
  );
  if (plan.armWire) p.armWire();
  p.refresh();
  return plan.origins;
}

export function applyChainWidthModules(p: {
  locale: LocaleId;
  plan: ReturnType<typeof planChainWidthModules>;
  dispatchWires: (wires: readonly { points: readonly { x: number; y: number }[] }[]) => void;
  setStatus: (status: string) => void;
  armWire: () => void;
  refresh: () => void;
}): unknown[] {
  const plan = p.plan;
  if (plan.kind === "no-board") {
    p.setStatus(t("status.stampNoBoard", p.locale));
    return [];
  }
  if (plan.kind === "need-stamps") {
    p.setStatus(t("status.chainNeedStamps", p.locale));
    return [];
  }
  if (plan.links > 0) p.dispatchWires(plan.wires);
  p.setStatus(
    plan.links <= 0
      ? t("status.chainNeedStamps", p.locale)
      : t("status.chainDone", p.locale).replace("{n}", String(plan.links)),
  );
  if (plan.armWire) p.armWire();
  p.refresh();
  return plan.segs;
}
