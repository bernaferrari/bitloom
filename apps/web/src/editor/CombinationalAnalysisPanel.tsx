import { createEffect, createSignal, For, on, Show } from "solid-js";
import type { LocaleId } from "../lib/i18n";
import { analysisCsv, type CombinationalAnalysisResult } from "./combinationalAnalysis";
import { analysisCopy } from "./combinationalAnalysisCopy";

export function CombinationalAnalysisPanel(props: {
  locale: LocaleId;
  analyze: () => CombinationalAnalysisResult;
}) {
  const copy = () => analysisCopy(props.locale);
  const [result, setResult] = createSignal<CombinationalAnalysisResult | null>(null);
  createEffect(
    on(
      () => props.analyze,
      () => setResult(null),
    ),
  );
  const success = () => {
    const value = result();
    return value?.ok ? value : null;
  };
  function analyze() {
    try {
      setResult(props.analyze());
    } catch {
      setResult({ ok: false, reason: "unsupported" });
    }
  }
  function saveCsv() {
    const value = success();
    if (!value) return;
    const url = URL.createObjectURL(
      new Blob([analysisCsv(value)], { type: "text/csv;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "circuit-truth-table.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <section class="cs-fig-section" data-combinational-analysis aria-label={copy().title}>
      <div class="cs-fig-section-title">{copy().title}</div>
      <div class="px-4 pb-3">
        <p class="mb-3 text-sm text-muted-foreground">{copy().description}</p>
        <button
          type="button"
          class="cs-btn cs-btn--sm w-full"
          onClick={analyze}
          data-analysis-generate
        >
          {result() ? copy().refresh : copy().action}
        </button>
        <div role="status" class="mt-3 text-sm">
          <Show when={result() && !result()!.ok}>
            <p>
              {
                copy().failures[
                  (result() as Extract<CombinationalAnalysisResult, { ok: false }>).reason
                ]
              }
            </p>
          </Show>
          <Show when={success()}>
            {(value) => (
              <>
                <p class="text-muted-foreground">
                  {value().rows.length} {copy().rows}
                </p>
                <Show when={value().hasUnknowns}>
                  <p class="mt-2">{copy().unknown}</p>
                </Show>
              </>
            )}
          </Show>
        </div>
        <Show when={success()}>
          {(value) => (
            <>
              <div class="cs-scroll mt-3 max-h-64 overflow-auto">
                <table
                  class="w-full text-center text-sm tabular-nums"
                  aria-label={copy().table}
                  data-analysis-table
                >
                  <thead class="border-b border-border">
                    <tr>
                      <For each={[...value().inputs, ...value().outputs]}>
                        {(label) => (
                          <th scope="col" class="px-2 py-1 font-medium">
                            {label}
                          </th>
                        )}
                      </For>
                    </tr>
                  </thead>
                  <tbody>
                    <For each={value().rows}>
                      {(row) => (
                        <tr>
                          <For each={[...row.inputs, ...row.outputs]}>
                            {(bit) => <td class="px-2 py-1">{bit}</td>}
                          </For>
                        </tr>
                      )}
                    </For>
                  </tbody>
                </table>
              </div>
              <div class="mt-3 space-y-2" aria-label={copy().expressions} data-analysis-expressions>
                <h3 class="text-xs font-medium text-muted-foreground">{copy().expressions}</h3>
                <For each={value().outputs}>
                  {(output, index) => (
                    <p class="break-words font-mono text-xs">
                      {output} = {value().expressions[index()] ?? copy().noExpression}
                    </p>
                  )}
                </For>
              </div>
              <button
                type="button"
                class="cs-btn cs-btn--sm mt-3 w-full"
                onClick={saveCsv}
                data-analysis-save
              >
                {copy().export}
              </button>
            </>
          )}
        </Show>
      </div>
    </section>
  );
}
