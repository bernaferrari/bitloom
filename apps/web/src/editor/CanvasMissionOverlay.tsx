import type { CircuitLayer } from "@signal-foundry/collab";
import { Button } from "@signal-foundry/ui";
import { For, Show } from "solid-js";
import { t, type LocaleId } from "../lib/i18n";
import { lensLegend, lensTitle } from "../lib/lensCopy";
import { missionCopy } from "../lib/missionCopy";
import type { Mission } from "../lib/missions";
import { VIZ_LENSES, type VizLens } from "../lib/productLenses";

export type CanvasMissionOverlayProps = {
  locale: LocaleId;
  mission: Mission | null;
  completed: boolean;
  predictionLocked: boolean;
  checkPassed: boolean;
  vizLens: VizLens;
  activeLayerId: string;
  layers: readonly CircuitLayer[];
  onOpenMission: () => void;
  onNextMission: () => void;
  onTestStructure: () => void;
  onVizLensChange: (lens: VizLens) => void;
  onAskWhy: () => void;
};

export function CanvasMissionOverlay(props: CanvasMissionOverlayProps) {
  const activeLayer = () => props.layers.find((layer) => layer.id === props.activeLayerId);
  return <><Show when={props.mission}>{(mission) => <><div class="cs-mission-pin" style={{ top: "4.5rem", left: "50%", transform: "translateX(-50%)", position: "absolute", "z-index": "50" }}><span class="size-1.5 shrink-0 rounded-full bg-primary" /><button type="button" class="min-w-0 text-left text-[12px] font-medium text-foreground hover:text-primary" onClick={props.onOpenMission} title={missionCopy(mission().id, props.locale, mission()).goal}><span class="block truncate">{missionCopy(mission().id, props.locale, mission()).title}</span><span class="cs-mission-goal">{missionCopy(mission().id, props.locale, mission()).goal}</span></button><Show when={props.completed} fallback={<Button variant="ghost" size="xs" class="h-6 shrink-0 px-1.5 text-[12px]" data-test-structure data-pred-gate={props.predictionLocked ? "1" : "0"} aria-keyshortcuts="t" onClick={props.onTestStructure}>{t("toolbar.testStructure", props.locale)}</Button>}><span class="shrink-0 text-[12px] text-primary">{t("rail.cleared", props.locale)}</span><button type="button" class="cs-btn cs-btn--sm h-6 shrink-0 px-2 text-[12px]" onClick={props.onNextMission}>{t("common.next", props.locale)}</button></Show></div><Show when={mission().requirePrediction && !props.predictionLocked && !props.checkPassed && !props.completed}><div class="cs-pill pointer-events-auto absolute left-1/2 z-[51] -translate-x-1/2 px-3 py-1.5 text-[12px] font-medium shadow-sm" style={{ top: "7.25rem" }} data-mission-coach><span class="text-amber-100">{t("coach.stepPredict", props.locale)}</span><span class="mx-1.5 opacity-40">→</span><span class="text-sky-100">{t("coach.stepToggle", props.locale)}</span><span class="mx-1.5 opacity-40">→</span><span class="text-emerald-100">{t("coach.stepTest", props.locale)}</span></div></Show></>}</Show><div class="cs-lens-bar" role="toolbar" aria-label={t("lens.vizAria", props.locale)}><span class="cs-lens-label">{t("lens.label", props.locale)}</span><For each={VIZ_LENSES.filter((lens) => lens.stage === 1 || lens.stage === 2)}>{(lens) => <button type="button" class="cs-lens-btn" title={lensLegend(lens.id, props.locale)} aria-pressed={props.vizLens === lens.id} data-viz-lens={lens.id} onClick={() => props.onVizLensChange(lens.id)}>{lensTitle(lens.id, props.locale)}</button>}</For><button type="button" class="cs-lens-btn cs-why-btn" title={t("lens.whyTitle", props.locale)} onClick={props.onAskWhy} data-ask-why>{t("lens.why", props.locale)}</button></div><div class="cs-floor-chip pointer-events-auto absolute left-3 top-3 z-[19] flex items-center gap-1.5 rounded-full border border-border/80 bg-card/90 px-2.5 py-1 text-[12px] shadow-sm backdrop-blur" data-active-floor={props.activeLayerId} data-active-floor-z={activeLayer()?.z ?? 0} title={t("chrome.activeFloor", props.locale)}><span class="inline-block size-2.5 rounded-full" style={{ background: activeLayer()?.color ?? "#38bdf8" }} /><span class="font-600">{activeLayer()?.name ?? "Logic"}</span><span class="font-mono text-[12px] text-muted-foreground">z={activeLayer()?.z ?? 0}</span></div></>;
}
