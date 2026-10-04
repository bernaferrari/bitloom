import { createMemo, For, Show } from "solid-js";
import { Button, SectionLabel } from "@signal-foundry/ui";
import type { WaveSample } from "./simulation/session";
import { uiText as t, type LocaleId } from "../lib/i18n";

export type WaveformSignal = Readonly<{ node: string; name: string }>;

function compactValue(value: string): string {
  if (value.length <= 4 || !/^[01]+$/.test(value) || value.length % 4 !== 0) return value;
  return `0x${BigInt(`0b${value}`)
    .toString(16)
    .toUpperCase()
    .padStart(value.length / 4, "0")}`;
}

function valueClass(value: string): string {
  if (/^[01XZ]*X[01XZ]*$/i.test(value)) return "border-warning/45 bg-warning/10 text-warning";
  if (/^[01Z]*Z[01Z]*$/i.test(value)) return "border-info/45 bg-info/10 text-info";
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
  const availableRows = createMemo(() => {
    const latestNodes = Object.keys(samples().at(-1)?.values ?? {});
    const requested = props.signals.length
      ? props.signals
      : latestNodes.map((node) => ({ node, name: node }));
    const seen = new Set<string>();
    return requested.filter(({ node }) => !seen.has(node) && !!seen.add(node));
  });
  const rows = createMemo(() => availableRows().slice(0, 10));

  return (
    <div data-waveform-panel>
      <div class="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <SectionLabel>{t("debug.waveform", props.locale)}</SectionLabel>
        <div class="flex items-center gap-1">
          <Button
            variant="ghost"
            size="md"
            disabled={!props.wave.length}
            onClick={props.onExportVcd}
          >
            {t("debug.exportVcd", props.locale)}
          </Button>
          <Button variant="ghost" size="md" disabled={!props.wave.length} onClick={props.onClear}>
            {t("debug.clearWave", props.locale)}
          </Button>
        </div>
      </div>
      <Show
        when={samples().length > 0 && rows().length > 0}
        fallback={
          <p class="rounded-md border border-dashed border-border/80 px-2.5 py-2 text-xs text-muted-foreground">
            {t("debug.waveEmpty", props.locale)}
          </p>
        }
      >
        <>
          <p class="mb-1.5 text-xs tabular-nums text-muted-foreground" data-wave-summary>
            {t("debug.waveSummary", props.locale)
              .replace("{shown}", String(samples().length))
              .replace("{total}", String(props.wave.length))
              .replace("{signals}", String(rows().length))
              .replace("{totalSignals}", String(availableRows().length))}
          </p>
          <div
            class="cs-scroll overflow-x-auto rounded-md border border-border/80 bg-background/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground/60"
            tabindex="0"
            role="region"
            aria-label={t("debug.waveform", props.locale)}
          >
            <table
              class="w-max min-w-full border-collapse font-mono text-xs"
              aria-label={t("debug.waveform", props.locale)}
            >
              <thead>
                <tr class="text-muted-foreground">
                  <th
                    scope="col"
                    class="sticky left-0 z-10 min-w-24 border-b border-r border-border bg-popover px-2 py-1 text-left font-medium"
                  >
                    {t("debug.signal", props.locale)}
                  </th>
                  <For each={samples()}>
                    {(sample) => (
                      <th
                        scope="col"
                        class="min-w-8 border-b border-border px-1 py-1 text-center font-normal tabular-nums"
                      >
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
                        scope="row"
                        class="sticky left-0 z-10 max-w-32 truncate border-r border-t border-border bg-popover px-2 py-1 text-left font-medium text-foreground"
                        title={row.name}
                      >
                        {row.name}
                      </th>
                      <For each={samples()}>
                        {(sample) => {
                          const value = () => sample.values[row.node] ?? "—";
                          const description = () =>
                            `${row.name} @ ${sample.t} = ${sample.values[row.node] ?? t("debug.waveMissing", props.locale)}`;
                          return (
                            <td
                              class="border-t border-border/70 p-0.5 text-center"
                              data-wave-value={value()}
                              aria-label={description()}
                            >
                              <span
                                class={`inline-flex h-6 min-w-7 items-center justify-center ui-rounded-3 border px-1 tabular-nums ${valueClass(value())}`}
                                title={description()}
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
        </>
      </Show>
    </div>
  );
}
