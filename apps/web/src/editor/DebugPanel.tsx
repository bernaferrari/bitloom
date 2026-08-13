import { For, Show } from "solid-js";
import { Badge, Button, SectionLabel } from "@signal-foundry/ui";
import { LucideCircleDot, LucideStar } from "lucide-solid";
import type { NodeExplanation } from "@signal-foundry/simulator-js";
import type { SimulationDiagnostic } from "./simulation/SimulationSession";
import type { WaveSample } from "./simulation/session";
import { t, configuredLocale } from "../lib/i18n";
import { WaveformPanel } from "./WaveformPanel";
import type { ErcIssue } from "./diagnostics/erc";

export type ProbeRow = { node: string; name: string; val: string };

export type SimStats = {
  gateCount?: number;
  nodeCount?: number;
  high?: number;
  low?: number;
  unknown?: number;
  floating?: number;
  deltas?: number;
  oscillation?: boolean;
};

function valClass(v: string) {
  if (v === "1") return "font-semibold text-primary";
  if (v === "X") return "text-amber-400";
  if (v === "Z") return "text-sky-400";
  return "text-muted-foreground";
}

export type DebugPanelProps = {
  open: boolean;
  stats: SimStats | null;
  probes: ProbeRow[];
  watches: string[];
  explanation: NodeExplanation | null;
  simulationDiagnostic?: SimulationDiagnostic;
  ercIssues?: readonly ErcIssue[];
  breakpoints?: string[];
  breakArmed?: boolean;
  wave: readonly WaveSample[];
  onToggleWatch: (node: string) => void;
  onToggleBreakpoint: (node: string) => void;
  onInspect: (node: string) => void;
  onLocateIssue?: (issue: ErcIssue) => void;
  onClearWave: () => void;
  onExportVcd: () => void;
  onClose: () => void;
};

export function DebugPanel(props: DebugPanelProps) {
  const locale = () => configuredLocale();
  const watched = () =>
    props.probes.filter((p) => props.watches.includes(p.node) || props.watches.includes(p.name));

  return (
    <Show when={props.open}>
      <div class="absolute bottom-12 left-2.5 z-30 flex max-h-[min(78vh,720px)] w-[min(420px,calc(100%-1.25rem))] flex-col gap-2.5 overflow-y-auto rounded-lg border border-border/90 bg-popover/95 p-3 shadow-2xl backdrop-blur-xl" role="region" aria-labelledby="debug-panel-title">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <div id="debug-panel-title" class="text-[13px] font-semibold tracking-normal">{t("debug.title", locale())}</div>
            <Badge variant="live">{t("debug.whyBadge", locale())}</Badge>
          </div>
          <Button variant="ghost" size="xs" onClick={() => props.onClose()}>
            {t("debug.close", locale())}
          </Button>
        </div>
        <p class="text-[12px] leading-snug text-muted-foreground" data-debug-tip>
          {t("debug.tip", locale())}
        </p>
        <div
          class="flex items-center justify-between gap-2 rounded-lg border border-border/80 bg-background/55 px-2 py-1.5 text-[12px]"
          data-simulation-diagnostic
        >
          <span class="text-muted-foreground">Simulation</span>
          <span class="font-mono" data-simulation-active-backend>
            {props.simulationDiagnostic?.backend ?? "js"}
            <Show when={props.simulationDiagnostic?.execution}>
              {(execution) => <span class="text-muted-foreground"> · {execution()}</span>}
            </Show>
            <Show when={props.simulationDiagnostic?.reason}>
              {(reason) => <span class="text-muted-foreground"> · {reason()}</span>}
            </Show>
            <Show when={(props.simulationDiagnostic?.limitations.length ?? 0) > 0}>
              <span class="text-muted-foreground">
                {" "}· no {props.simulationDiagnostic!.limitations.join(", ")}
              </span>
            </Show>
          </span>
        </div>
        <Show when={props.ercIssues && props.ercIssues.length > 0}>
          <div class="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-2" data-erc-panel>
            <div class="flex items-center justify-between gap-2 text-[12px]">
              <span class="font-semibold">{t("debug.erc", locale())}</span>
              <span class="font-mono text-muted-foreground">
                {t("debug.ercCount", locale()).replace("{n}", String(props.ercIssues?.length ?? 0))}
              </span>
            </div>
            <ul class="mt-1 space-y-1 text-[12px]" aria-label="ERC diagnostics">
              <For each={props.ercIssues?.slice(0, 8)}>
                {(issue) => (
                  <li class="flex items-center gap-1.5 font-mono text-amber-100">
                    <span class="min-w-0 flex-1">
                      {issue.severity} · {issue.code}{issue.objectId ? ` · ${issue.objectId}` : ""}{issue.pinId ? `.${issue.pinId}` : ""}
                      <Show when={issue.waiver}>
                        {(waiver) => <span class="block text-[12px] text-muted-foreground">
                          {t("debug.ercWaived", locale()).replace("{reason}", waiver().reason).replace("{author}", waiver().author)}
                        </span>}
                      </Show>
                    </span>
                    <Show when={issue.objectId && props.onLocateIssue}>
                      <button
                        type="button"
                        class="grid min-h-7 min-w-7 place-items-center rounded-md text-muted-foreground hover:bg-background/70 hover:text-foreground"
                        aria-label={t("debug.ercLocate", locale())}
                        title={t("debug.ercLocate", locale())}
                        onClick={() => props.onLocateIssue?.(issue)}
                      >
                        <LucideCircleDot size={13} aria-hidden="true" />
                      </button>
                    </Show>
                  </li>
                )}
              </For>
            </ul>
          </div>
        </Show>
        <button
          type="button"
          class="cs-btn cs-btn--xs min-h-8 h-auto w-full whitespace-normal py-1.5 leading-snug"
          data-debug-support-faq
          aria-label={t("debug.supportFaq", locale())}
          onClick={() => {
            window.dispatchEvent(
              new CustomEvent("cs:open-support", { detail: { topic: "testStructure" } }),
            );
          }}
        >
          {t("debug.supportFaqShort", locale())}
        </button>

        <Show when={props.stats}>
          {(s) => (
            <div class="grid grid-cols-4 gap-1.5">
              {(
                [
                  ["Δ", String(s().deltas ?? 0), t("debug.deltaCycles", locale())],
                  ["1", String(s().high ?? 0), t("debug.drivenHigh", locale())],
                  ["0", String(s().low ?? 0), t("debug.drivenLow", locale())],
                  ["X/Z", String((s().unknown ?? 0) + (s().floating ?? 0)), t("debug.unknownFloat", locale())],
                ] as const
              ).map(([k, v, title]) => (
                <div
                  class="rounded-lg border border-border/80 bg-background/55 px-1.5 py-1.5 text-center"
                  title={title}
                >
                  <div class="font-mono text-[12px] uppercase tracking-[0.12em] text-muted-foreground">
                    {k}
                  </div>
                  <div class="mt-0.5 font-mono text-sm font-semibold tabular-nums">{v}</div>
                </div>
              ))}
            </div>
          )}
        </Show>

        <Show when={props.stats?.oscillation}>
          <div class="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-2 text-[12px] leading-snug text-amber-100">
            {t("debug.oscillation", locale())}
          </div>
        </Show>

        <WaveformPanel
          locale={locale()}
          wave={props.wave}
          signals={props.probes.map(({ node, name }) => ({ node, name }))}
          onClear={props.onClearWave}
          onExportVcd={props.onExportVcd}
        />

        <div>
          <SectionLabel class="mb-1.5">{t("debug.watchlist", locale())}</SectionLabel>
          <Show
            when={watched().length > 0}
            fallback={
              <p class="rounded-lg border border-dashed border-border/80 px-2.5 py-2 text-[12px] text-muted-foreground">
                {t("debug.watchEmpty", locale())}
              </p>
            }
          >
            <ul class="space-y-0.5">
              <For each={watched()}>
                {(row) => (
                  <li>
                    <button
                      type="button"
                      class="flex w-full items-center justify-between rounded-lg px-2 py-1.5 font-mono text-[12px] hover:bg-muted/55"
                      onClick={() => props.onInspect(row.node)}
                    >
                      <span class="text-muted-foreground">{row.name}</span>
                      <span class={valClass(row.val)}>{row.val}</span>
                    </button>
                  </li>
                )}
              </For>
            </ul>
          </Show>
        </div>

        <div>
          <SectionLabel class="mb-1.5">{t("debug.allSignals", locale())}</SectionLabel>
          <ul class="cs-scroll max-h-40 space-y-0.5 overflow-auto pr-0.5">
            <For each={props.probes}>
              {(row) => {
                const on = () =>
                  props.watches.includes(row.node) || props.watches.includes(row.name);
                return (
                  <li class="flex items-center gap-1">
                    <button
                      type="button"
                      class="flex min-w-0 flex-1 items-center justify-between rounded-lg px-2 py-1.5 font-mono text-[12px] hover:bg-muted/55"
                      onClick={() => props.onInspect(row.node)}
                      title={t("debug.explainValue", locale())}
                    >
                      <span class="truncate text-muted-foreground">{row.name}</span>
                      <span class={valClass(row.val)}>{row.val}</span>
                    </button>
                    <Button
                      variant={on() ? "soft" : "ghost"}
                      size="icon-xs"
                      aria-label={on() ? t("debug.unwatch", locale()) : t("debug.watch", locale())}
                      onClick={() => props.onToggleWatch(row.node)}
                    >
                      <LucideStar size={14} fill={on() ? "currentColor" : "none"} aria-hidden="true" />
                    </Button>
                    <Button
                      variant={props.breakpoints?.includes(row.node) ? "soft" : "ghost"}
                      size="icon-xs"
                      aria-label={props.breakpoints?.includes(row.node) ? t("debug.removeBreakpoint", locale()) : t("debug.addBreakpoint", locale())}
                      aria-pressed={props.breakpoints?.includes(row.node)}
                      data-debug-breakpoint={row.node}
                      onClick={() => props.onToggleBreakpoint(row.node)}
                    >
                      <LucideCircleDot size={14} aria-hidden="true" />
                    </Button>
                  </li>
                );
              }}
            </For>
          </ul>
        </div>

        <Show when={props.explanation}>
          {(ex) => {
            const fanouts = () =>
              ((ex() as NodeExplanation & { fanoutGateIds?: string[] }).fanoutGateIds) ?? [];
            return (
            <div class="rounded-lg border border-primary/20 bg-primary/5 p-2.5">
              <SectionLabel class="mb-1.5">{t("debug.whyValue", locale())}</SectionLabel>
              <p class="text-[12px] leading-relaxed text-foreground">{ex().summary}</p>
              <Show when={ex().drivers.length > 0}>
                <ul class="mt-2 space-y-1">
                  <For each={ex().drivers}>
                    {(d) => (
                      <li class="rounded-lg border border-border/70 bg-background/40 px-2 py-1.5 font-mono text-[12px] text-muted-foreground">
                        <span class="text-foreground">{d.kind}</span>
                        <span>
                          {" "}
                          · {t("debug.drive", locale())} {d.contribution}
                        </span>
                        <Show when={(d.inputs?.length ?? 0) > 0}>
                          <span> ← {(d.inputs ?? []).map((i) => i.value).join(", ")}</span>
                        </Show>
                      </li>
                    )}
                  </For>
                </ul>
              </Show>
              <Show when={fanouts().length > 0}>
                <p class="mt-1.5 font-mono text-[12px] text-muted-foreground">
                  {t("debug.fanout", locale())
                    .replace("{n}", String(fanouts().length))
                    .replace(
                      "{gates}",
                      fanouts().length === 1
                        ? t("debug.gate", locale())
                        : t("debug.gates", locale()),
                    )}
                </p>
              </Show>
            </div>
            );
          }}
        </Show>
      </div>
    </Show>
  );
}
