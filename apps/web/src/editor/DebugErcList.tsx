import { For, Show } from "solid-js";
import { LucideCircleDot } from "lucide-solid";
import { t, type LocaleId } from "../lib/i18n";
import type { ErcIssue } from "./diagnostics/erc";
import { ercCountLabel, ercWaiverLabel, formatErcIssueLine } from "./debugPanelModel";

export function DebugErcList(props: {
  locale: LocaleId;
  issues: readonly ErcIssue[];
  onLocateIssue?: (issue: ErcIssue) => void;
}) {
  return (
          <div class="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-2" data-erc-panel>
            <div class="flex items-center justify-between gap-2 text-[12px]">
              <span class="font-semibold">{t("debug.erc", props.locale)}</span>
              <span class="font-mono text-muted-foreground">
                {ercCountLabel(props.issues.length, props.locale)}
              </span>
            </div>
            <ul class="mt-1 space-y-1 text-[12px]" aria-label="ERC diagnostics">
              <For each={props.issues.slice(0, 8)}>
                {(issue) => (
                  <li class="flex items-center gap-1.5 font-mono text-amber-100">
                    <span class="min-w-0 flex-1">
                      {formatErcIssueLine(issue)}
                      <Show when={issue.waiver}>
                        {(waiver) => <span class="block text-[12px] text-muted-foreground">
                          {ercWaiverLabel(waiver(), props.locale)}
                        </span>}
                      </Show>
                    </span>
                    <Show when={issue.objectId && props.onLocateIssue}>
                      <button
                        type="button"
                        class="grid min-h-7 min-w-7 place-items-center rounded-md text-muted-foreground hover:bg-background/70 hover:text-foreground"
                        aria-label={t("debug.ercLocate", props.locale)}
                        title={t("debug.ercLocate", props.locale)}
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
  );
}
