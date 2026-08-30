import { For, Show } from "solid-js";
import type { ImportReport } from "@signal-foundry/logisim-compat";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { importClassLabel } from "./shareCardCopy";
import { importClassSummary, importReportHeadline } from "./shareCardModel";

export function ShareLogisimReport(props: { locale: LocaleId; report: ImportReport }) {
  return (
    <div
      class="mt-2 max-h-48 space-y-1 overflow-auto rounded-lg border border-border/70 bg-background/50 p-2"
      data-logisim-report
      data-logisim-ok={props.report.ok ? "1" : "0"}
      data-logisim-profile={props.report.profile}
    >
      <div
        class="text-[12px] font-700 uppercase tracking-[0.08em] text-muted-foreground"
        data-logisim-place-count={String(props.report.placeables?.length ?? 0)}
      >
        {importReportHeadline(props.report, props.locale)}
      </div>
      <Show when={props.report.items.length}>
        <div class="text-[12px] text-muted-foreground" data-logisim-class-summary>
          {t("share.classSummary", props.locale).replace(
            "{summary}",
            importClassSummary(props.report.items, props.locale),
          )}
        </div>
      </Show>
      <Show when={props.report.errors.length}>
        <For each={props.report.errors}>
          {(error) => (
            <div class="font-mono text-[12px] text-rose-200" data-logisim-error>
              {t("share.errTag", props.locale)} {error}
            </div>
          )}
        </For>
      </Show>
      <Show when={props.report.warnings.length}>
        <For each={props.report.warnings}>
          {(warning) => (
            <div class="font-mono text-[12px] text-amber-100" data-logisim-warning>
              {t("share.warnTag", props.locale)} {warning}
            </div>
          )}
        </For>
      </Show>
      <For each={props.report.items}>
        {(item) => (
          <div
            class="flex justify-between gap-2 font-mono text-[12px] text-muted-foreground"
            data-logisim-item
            data-logisim-class={item.classification}
          >
            <span>
              {item.kind}:{item.name}
            </span>
            <span class="shrink-0 text-foreground/80">
              {importClassLabel(item.classification, props.locale)}
            </span>
          </div>
        )}
      </For>
    </div>
  );
}
