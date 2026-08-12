import { Show } from "solid-js";
import { coachToastCopy } from "../lib/coachToastCopy";
import { t, type LocaleId } from "../lib/i18n";

type Budget = { parts: number; gates: number; wires: number; area: number; delay: number };
type Limits = { maxGates?: number; maxArea?: number; maxDelay?: number };
type Check = { ok: boolean; budgetFail?: boolean; passed: number; total: number };
type Cpi = { cpi: number; ipc: number; stalls?: number; title?: string; stages?: number };

export type CanvasMetricsHudProps = {
  locale: LocaleId;
  cpi: Cpi | null;
  liveCpi: boolean;
  budget: Budget;
  limits: Limits | null;
  check: Check | null;
  empty: boolean;
  timedSimulation: boolean;
  simulationTimePs: number;
};

export function CanvasMetricsHud(props: CanvasMetricsHudProps) {
  const over = () => !!props.limits && ((props.limits.maxGates != null && props.budget.gates > props.limits.maxGates) || (props.limits.maxArea != null && props.budget.area > props.limits.maxArea) || (props.limits.maxDelay != null && props.budget.delay > props.limits.maxDelay));
  return <><Show when={props.cpi}>{(cpi) => <div class="pointer-events-none absolute right-3 top-3 z-[19] rounded-xl border border-violet-500/30 bg-violet-500/10 px-3 py-1.5 text-[12px] shadow-sm backdrop-blur" data-cpi-hud><div class="text-[12px] font-700 uppercase tracking-wide text-violet-200/90">{t("rail.coreEfficiency", props.locale)}</div><div class="font-mono text-[12px] font-700 text-foreground">CPI {cpi().cpi} · IPC {cpi().ipc}</div><div class="text-[12px] text-muted-foreground">{cpi().title ? `${cpi().title} · ` : coachToastCopy("RV32I mini · ", props.locale)}{props.liveCpi ? `${cpi().stalls ?? 0} stalls` : `${cpi().stages ?? "?"} stage`}</div></div>}</Show><Show when={!props.empty}><div class="cs-budget-strip" data-budget-strip data-pass={props.check == null ? undefined : props.check.ok ? "true" : "false"} data-over={over() ? "true" : "false"} aria-label={t("chrome.budget", props.locale)}><Metric label={t("hud.parts", props.locale)} value={String(props.budget.parts)} /><Sep /><Metric label={t("hud.gates", props.locale)} value={`${props.budget.gates}${props.limits?.maxGates != null ? `/${props.limits.maxGates}` : ""}`} over={props.limits?.maxGates != null && props.budget.gates > props.limits.maxGates} /><Sep /><Metric label={t("hud.nets", props.locale)} value={String(props.budget.wires)} /><Sep /><Metric label={t("hud.area", props.locale)} value={`${props.budget.area}${props.limits?.maxArea != null ? `/${props.limits.maxArea}` : ""}`} over={props.limits?.maxArea != null && props.budget.area > props.limits.maxArea} /><Sep /><Metric label="τ" value={props.timedSimulation ? `${props.simulationTimePs}ps` : `≈${props.budget.delay}${props.limits?.maxDelay != null ? `/${props.limits.maxDelay}` : ""}`} over={!props.timedSimulation && props.limits?.maxDelay != null && props.budget.delay > props.limits.maxDelay} /><Show when={props.check}>{(check) => <><Sep /><Metric label={t("mission.testLabel", props.locale)} value={check().ok ? t("mission.testPass", props.locale) : check().budgetFail ? t("mission.testBudget", props.locale) : `${check().passed}/${check().total}`} /></>}</Show></div></Show></>;
}

function Metric(props: { label: string; value: string; over?: boolean }) { return <span data-k data-over-val={props.over ? "true" : "false"}><span>{props.label}</span><strong>{props.value}</strong></span>; }
function Sep() { return <span class="cs-budget-sep" />; }
