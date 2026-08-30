import { createMemo, For, Show } from "solid-js";
import { Button, SectionLabel } from "@signal-foundry/ui";
import type { WaveSample } from "./simulation/session";
import { uiText as t, type LocaleId } from "../lib/i18n";

export type WaveformSignal = Readonly<{ node: string; name: string }>;

function compactValue(value: string): string {
  if (value.length <= 4 || /[XZ]/i.test(value) || value.length % 4 !== 0) return value;
  return `0x${BigInt(`0b${value}`)
    .toString(16)
    .toUpperCase()
    .padStart(value.length / 4, "0")}`;
}

function valueClass(value: string): string {
  if (/X/i.test(value)) return "border-amber-400/45 bg-amber-400/10 text-amber-300";
  if (/Z/i.test(value)) return "border-sky-400/45 bg-sky-400/10 text-sky-300";
  if (value === "1") return "border-primary/60 bg-primary/10 text-primary";
  return "border-border bg-background/55 text-muted-foreground";
}

export function WaveformPanel(props: {
  locale: LocaleId;
  wave: readonly WaveSample[];
  signals: readonly WaveformSignal[];
  onClear: () => void;
  onExportVcd: () => void;
}) {
  const samples = createMemo(() => props.wave.slice(-24));
  const rows = createMemo(() => {
    const latestNodes = Object.keys(samples().at(-1)?.values ?? {});
    const requested = props.signals.length
      ? props.signals
      : latestNodes.map((node) => ({ node, name: node }));
    const seen = new Set<string>();
    return requested.filter(({ node }) => !seen.has(node) && !!seen.add(node)).slice(0, 10);
  });

  return (
    <div data-waveform-panel>
      <div class="mb-1.5 flex items-center justify-between gap-2">
        <SectionLabel>{t("debug.waveform", props.locale)}</SectionLabel>
        <div class="flex items-center gap-1">
          <Button
            variant="ghost"
            size="xs"
            disabled={!props.wave.length}
            onClick={props.onExportVcd}
          >
            {t("debug.exportVcd", props.locale)}
          </Button>
          <Button variant="ghost" size="xs" disabled={!props.wave.length} onClick={props.onClear}>
            {t("debug.clearWave", props.locale)}
          </Button>
        </div>
      </div>
      <Show
        when={samples().length > 0 && rows().length > 0}
        fallback={
          <p class="rounded-md border border-dashed border-border/80 px-2.5 py-2 text-[12px] text-muted-foreground">
            {t("debug.waveEmpty", props.locale)}
          </p>
        }
      >
        <div
          class="cs-scroll overflow-x-auto rounded-md border border-border/80 bg-background/35"
          tabindex="0"
        >
          <table
            class="w-max min-w-full border-collapse font-mono text-[12px]"
            aria-label={t("debug.waveform", props.locale)}
          >
            <thead>
              <tr class="text-muted-foreground">
                <th class="sticky left-0 z-10 min-w-24 border-b border-r border-border bg-popover px-2 py-1 text-left font-medium">
                  {t("debug.signal", props.locale)}
                </th>
                <For each={samples()}>
                  {(sample) => (
                    <th class="min-w-8 border-b border-border px-1 py-1 text-center font-normal tabular-nums">
                      {sample.t}
                    </th>
                  )}
                </For>
              </tr>
            </thead>
            <tbody>
              <For each={rows()}>
                {(row) => (
                  <tr>
                    <th
                      class="sticky left-0 z-10 max-w-32 truncate border-r border-t border-border bg-popover px-2 py-1 text-left font-medium text-foreground"
                      title={row.name}
                    >
                      {row.name}
                    </th>
                    <For each={samples()}>
                      {(sample) => {
                        const value = () => sample.values[row.node] ?? "X";
                        return (
                          <td
                            class="border-t border-border/70 p-0.5 text-center"
                            data-wave-value={value()}
                          >
                            <span
                              class={`inline-flex h-6 min-w-7 items-center justify-center rounded-[3px] border px-1 tabular-nums ${valueClass(value())}`}
                              title={`${row.name} @ ${sample.t} = ${value()}`}
                            >
                              {compactValue(value())}
                            </span>
                          </td>
                        );
                      }}
                    </For>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </div>
      </Show>
    </div>
  );
}
