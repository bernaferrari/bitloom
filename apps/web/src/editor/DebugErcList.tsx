import { createSignal, For, Show } from "solid-js";
import { Button } from "@signal-foundry/ui";
import LucideCircleDot from "lucide-solid/icons/circle-dot";
import { uiText as t, type LocaleId } from "../lib/i18n";
import type { ErcIssue } from "./diagnostics/erc";
import { ercCountLabel, ercWaiverLabel, formatErcIssueLine } from "./debugPanelModel";

export function DebugErcList(props: {
  locale: LocaleId;
  issues: readonly ErcIssue[];
  onLocateIssue?: (issue: ErcIssue) => void;
}) {
  const [expanded, setExpanded] = createSignal(false);
  return (
    <div class="rounded-lg border border-warning/30 bg-warning/10 px-2.5 py-2" data-erc-panel>
      <div class="flex items-center justify-between gap-2 text-xs">
        <span class="font-semibold">{t("debug.erc", props.locale)}</span>
        <span class="font-mono tabular-nums text-muted-foreground">
          {ercCountLabel(props.issues.length, props.locale)}
        </span>
      </div>
      <ul class="mt-1 space-y-1 text-xs" aria-label={t("debug.erc", props.locale)}>
        <For each={expanded() ? props.issues : props.issues.slice(0, 8)}>
          {(issue) => (
            <li class="flex items-center gap-1.5 font-mono text-foreground">
              <span class="min-w-0 flex-1 break-words">
                {formatErcIssueLine(issue)}
                <Show when={issue.waiver}>
                  {(waiver) => (
                    <span class="block text-xs text-muted-foreground">
                      {ercWaiverLabel(waiver(), props.locale)}
                    </span>
                  )}
                </Show>
              </span>
              <Show when={issue.objectId && props.onLocateIssue}>
                <Button
                  variant="ghost"
                  size="md"
                  aria-label={`${t("debug.ercLocate", props.locale)} · ${issue.objectId}${issue.pinId ? `.${issue.pinId}` : ""}`}
                  title={t("debug.ercLocate", props.locale)}
                  onClick={() => props.onLocateIssue?.(issue)}
                >
                  <LucideCircleDot size={13} aria-hidden="true" />
                </Button>
              </Show>
            </li>
          )}
        </For>
      </ul>
      <Show when={props.issues.length > 8}>
        <div class="mt-2 grid">
          <Button
            variant="ghost"
            size="md"
            data-erc-expand
            aria-expanded={expanded()}
            onClick={() => setExpanded(!expanded())}
          >
            <span class="whitespace-normal">
              {expanded()
                ? t("debug.showFewerDiagnostics", props.locale)
                : t("debug.showAllDiagnostics", props.locale).replace(
                    "{n}",
                    String(props.issues.length),
                  )}
            </span>
          </Button>
        </div>
      </Show>
    </div>
  );
}
