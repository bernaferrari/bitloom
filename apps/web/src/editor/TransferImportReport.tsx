import { For, Show } from "solid-js";
import type { ImportReport } from "@signal-foundry/logisim-compat";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { importItemLimit, importItemTitle, importReportHeadline } from "./transferDialogsModel";

export function TransferImportReport(props: { locale: LocaleId; report: ImportReport | null }) {
  return (
    <Show when={props.report}>
      {(report) => (
        <div class="mt-3.5">
          <div class="mb-2 inline-flex items-center gap-1 rounded-full border border-border bg-muted/40 px-2 py-0.5 font-mono text-[12px] text-muted-foreground tabular-nums">
            {importReportHeadline(
              report().ok,
              report().profile,
              report().items.length,
              t("share.importOk", props.locale),
              t("share.importBlocked", props.locale),
            )}
          </div>
          <ul class="flex flex-col gap-1">
            <For each={report().items.slice(0, importItemLimit())}>
              {(item) => (
                <li>
                  <div class="grid w-full grid-cols-1 items-center gap-2 rounded-lg border border-border bg-background/30 px-2 py-1.5 text-left transition-colors hover:bg-muted/50">
                    <span>
                      <span class="block text-[13px] font-medium tracking-normal">
                        {importItemTitle(item.kind, item.name)}
                      </span>
                      <span class="font-mono text-[12px] text-muted-foreground">
                        {item.classification}
                      </span>
                    </span>
                  </div>
                </li>
              )}
            </For>
          </ul>
        </div>
      )}
    </Show>
  );
}
