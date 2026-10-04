import { Show } from "solid-js";
import { Button } from "@signal-foundry/ui";
import { uiText as t, type LocaleId } from "../lib/i18n";
import type { ErcIssue } from "./diagnostics/erc";
import { DebugErcList } from "./DebugErcList";
import {
  debugHasErcIssues,
  dispatchDebugSupport,
  type SimulationDiagnosticView,
} from "./debugPanelModel";

export function DebugPanelDiagnostics(props: {
  locale: LocaleId;
  diagnostic: SimulationDiagnosticView;
  ercIssues?: readonly ErcIssue[];
  onLocateIssue?: (issue: ErcIssue) => void;
}) {
  return (
    <>
      <p class="text-xs leading-snug text-muted-foreground" data-debug-tip>
        {t("debug.tip", props.locale)}
      </p>
      <div
        class="flex items-center justify-between gap-2 rounded-lg border border-border/80 bg-background/55 px-2 py-1.5 text-xs"
        data-simulation-diagnostic
      >
        <span class="text-muted-foreground">Simulation</span>
        <span class="font-mono" data-simulation-active-backend>
          {props.diagnostic.backend}
          <Show when={props.diagnostic.execution}>
            {(execution) => <span class="text-muted-foreground"> · {execution()}</span>}
          </Show>
          <Show when={props.diagnostic.reason}>
            {(reason) => <span class="text-muted-foreground"> · {reason()}</span>}
          </Show>
          <Show when={props.diagnostic.limitations}>
            {(limitations) => <span class="text-muted-foreground"> · {limitations()}</span>}
          </Show>
        </span>
      </div>
      <Show when={debugHasErcIssues(props.ercIssues)}>
        <DebugErcList
          locale={props.locale}
          issues={props.ercIssues!}
          {...(props.onLocateIssue ? { onLocateIssue: props.onLocateIssue } : {})}
        />
      </Show>
      <div class="grid">
        <Button
          variant="ghost"
          size="md"
          data-debug-support-faq
          aria-label={t("debug.supportFaq", props.locale)}
          onClick={() => dispatchDebugSupport()}
        >
          <span class="whitespace-normal leading-snug">
            {t("debug.supportFaqShort", props.locale)}
          </span>
        </Button>
      </div>
    </>
  );
}
