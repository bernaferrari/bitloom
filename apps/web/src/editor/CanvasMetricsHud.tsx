import { Show } from "solid-js";
import { uiText as t, type LocaleId, type MessageKey } from "../lib/i18n";

type Budget = { parts: number; gates: number; wires: number; area: number; delay: number };
type Limits = { maxGates?: number; maxArea?: number; maxDelay?: number };
type Check = {
  ok: boolean;
  budgetFail?: boolean;
  completionBlocked?: "hierarchy" | "cmos";
  passed: number;
  total: number;
};
type Cpi = { cpi: number; ipc: number; stalls?: number; title?: string; stages?: number };

export type CanvasMetricsHudProps = {
  locale: LocaleId;
  cpi: Cpi | null;
  liveCpi: boolean;
  budget: Budget;
  limits: Limits | null;
  check: Check | null;
  evaluationAvailable?: boolean;
  empty: boolean;
  timedSimulation: boolean;
  simulationTimePs: number;
};

export function CanvasMetricsHud(props: CanvasMetricsHudProps) {
  const over = () =>
    !!props.limits &&
    ((props.limits.maxGates != null && props.budget.gates > props.limits.maxGates) ||
      (props.limits.maxArea != null && props.budget.area > props.limits.maxArea) ||
      (props.limits.maxDelay != null && props.budget.delay > props.limits.maxDelay));
  return (
    <>
      <Show when={props.cpi}>
        {(cpi) => (
          <div
            class="cs-cpi-hud rounded-xl border border-metrics/30 bg-metrics/10 px-3 py-1.5 text-xs shadow-sm backdrop-blur"
            data-cpi-hud
          >
            <div class="text-xs font-700 uppercase tracking-wide text-metrics-foreground/90">
              {t("hud.coreEfficiency", props.locale)}
            </div>
            <div class="font-mono text-xs font-700 text-foreground">
              <abbr title={t("hud.cpiHelp", props.locale)}>CPI</abbr> {cpi().cpi} ·{" "}
              <abbr title={t("hud.ipcHelp", props.locale)}>IPC</abbr> {cpi().ipc}
            </div>
            <div class="text-xs text-muted-foreground">
              {cpi().title ?? t("hud.cpiFallbackTitle", props.locale)}
              {props.liveCpi
                ? ` · ${hudCount(cpi().stalls ?? 0, "hud.cpiStall", "hud.cpiStalls", props.locale)}`
                : ` · ${hudCount(cpi().stages, "hud.cpiStage", "hud.cpiStages", props.locale)}`}
            </div>
          </div>
        )}
      </Show>
      <Show when={!props.empty || props.timedSimulation}>
        <div
          class="cs-budget-strip"
          data-budget-strip
          data-pass={
            props.check == null || props.check.completionBlocked
              ? undefined
              : props.check.ok
                ? "true"
                : "false"
          }
          data-over={over() ? "true" : "false"}
          aria-label={t("chrome.budget", props.locale)}
        >
          <Metric label={t("hud.parts", props.locale)} value={String(props.budget.parts)} />
          <Sep />
          <Metric
            label={t("hud.gates", props.locale)}
            value={`${props.budget.gates}${props.limits?.maxGates != null ? `/${props.limits.maxGates}` : ""}`}
            over={props.limits?.maxGates != null && props.budget.gates > props.limits.maxGates}
          />
          <Sep />
          <Metric label={t("hud.nets", props.locale)} value={String(props.budget.wires)} />
          <Sep />
          <Metric
            label={t("hud.area", props.locale)}
            value={`${props.budget.area}${props.limits?.maxArea != null ? `/${props.limits.maxArea}` : ""}`}
            over={props.limits?.maxArea != null && props.budget.area > props.limits.maxArea}
          />
          <Sep />
          <Metric
            label={t(props.timedSimulation ? "hud.simTime" : "hud.delayScore", props.locale)}
            value={
              props.timedSimulation
                ? formatPs(props.simulationTimePs)
                : `${props.budget.delay}${props.limits?.maxDelay != null ? `/${props.limits.maxDelay}` : ""}`
            }
            over={
              !props.timedSimulation &&
              props.limits?.maxDelay != null &&
              props.budget.delay > props.limits.maxDelay
            }
          />
          <Show when={props.check}>
            {(check) => (
              <>
                <Sep />
                <Metric
                  label={t("mission.testLabel", props.locale)}
                  value={
                    check().completionBlocked
                      ? `${check().passed}/${check().total}`
                      : check().ok
                        ? t("hud.passed", props.locale)
                        : check().budgetFail
                          ? t("hud.overBudget", props.locale)
                          : `${check().passed}/${check().total}`
                  }
                />
              </>
            )}
          </Show>
        </div>
      </Show>
    </>
  );
}

/** Format a count against its singular/plural i18n templates ({n} placeholder). */
function hudCount(
  n: number | undefined,
  singleKey: MessageKey,
  pluralKey: MessageKey,
  locale: LocaleId,
): string {
  return n == null ? "—" : t(n === 1 ? singleKey : pluralKey, locale).replace("{n}", String(n));
}

/** Scale picoseconds to human units (ns/µs/ms). */
export function formatPs(ps: number): string {
  const n = Math.abs(ps);
  if (n >= 1e9) return `${trimZeros(ps / 1e9)}ms`;
  if (n >= 1e6) return `${trimZeros(ps / 1e6)}µs`;
  if (n >= 1e3) return `${trimZeros(ps / 1e3)}ns`;
  return `${trimZeros(ps)}ps`;
}

function trimZeros(n: number): string {
  return String(Math.round(n * 100) / 100);
}

function Metric(props: { label: string; value: string; over?: boolean }) {
  return (
    <span data-k data-over-val={props.over ? "true" : "false"}>
      <span>{props.label}</span>
      <strong>{props.value}</strong>
    </span>
  );
}
function Sep() {
  return <span class="cs-budget-sep" />;
}
