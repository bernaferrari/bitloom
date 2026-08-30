import { uiText as t, type LocaleId } from "../lib/i18n";
import type { BooleanNetwork, ElaborateInput } from "../lib/implementationDepth";
import type { ElaboratePlacement } from "../lib/elaboratePlace";
import { resolveMinispecPlacement } from "./studioOrthogonalize";

export function applyPlaceMinispecExample(p: {
  ready: boolean;
  locale: LocaleId;
  src: string;
  elaborate: (src: string) => {
    fn: { name: string; width: number };
    slices?: BooleanNetwork[];
    net: BooleanNetwork;
  } | null;
  elaborateExpr: (expr: ElaborateInput) => BooleanNetwork;
  placementFromNetwork: (
    net: BooleanNetwork,
    origin: { x: number; y: number },
  ) => ElaboratePlacement;
  placementFromVectorNetwork: (
    net: BooleanNetwork,
    width: number,
    origin: { x: number; y: number },
  ) => ElaboratePlacement;
  dispatch: (placement: ElaboratePlacement) => void;
  estimate: (net: BooleanNetwork) => { area: number; delay: number };
  refresh: () => void;
  runSim: () => void;
  setStatus: (status: string) => void;
  openProps: () => void;
}): void {
  if (!p.ready) return;
  const result = p.elaborate(p.src);
  if (!result) {
    p.setStatus(t("status.minispecFail", p.locale));
    return;
  }
  const placement = resolveMinispecPlacement({
    width: result.fn.width,
    slices: result.slices,
    net: result.net,
    firstGateTypeId: result.net.gates[0]?.typeId,
    elaborateExpr: p.elaborateExpr,
    placementFromNetwork: p.placementFromNetwork,
    placementFromVectorNetwork: p.placementFromVectorNetwork,
  });
  p.dispatch(placement);
  const ad = p.estimate(result.net);
  p.refresh();
  queueMicrotask(() => p.runSim());
  p.setStatus(
    t("status.minispecPlaced", p.locale)
      .replace("{name}", result.fn.name)
      .replace("{w}", String(Math.max(1, result.fn.width)))
      .replace("{parts}", String(placement.components.length))
      .replace("{area}", String(ad.area))
      .replace("{delay}", String(ad.delay)),
  );
  p.openProps();
}

export function applyResetAllProgress(p: {
  locale: LocaleId;
  confirm: () => boolean;
  clearKeys: () => void;
  clearCompleted: () => void;
  clearAchievements: () => void;
  openFirst: () => void;
  fallbackFirst: () => void;
  setStatus: (status: string) => void;
  bumpCheck: () => void;
}): void {
  if (!p.confirm()) return;
  p.clearKeys();
  p.clearCompleted();
  p.clearAchievements();
  try {
    p.openFirst();
  } catch {
    p.fallbackFirst();
  }
  p.setStatus(t("status.progressResetFirst", p.locale));
  p.bumpCheck();
}

export function installStudioDebugHooks(p: {
  fit: (pad?: number) => void;
  debugBoard: () => unknown;
}): void {
  try {
    const w = window as unknown as {
      __csFit?: (pad?: number) => void;
      __csDebugBoard?: () => unknown;
    };
    w.__csFit = (pad?: number) => p.fit(pad ?? 72);
    w.__csDebugBoard = p.debugBoard;
  } catch {
    /* */
  }
}
