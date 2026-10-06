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
      <Show when={props.diagnostic.explanationUnavailable}>
        <p class="text-xs leading-snug text-muted-foreground" data-explanation-unavailable>
          {t("debug.explanationUnavailable", props.locale)}
        </p>
      </Show>
      <details
        class="rounded-lg border border-border/80 bg-background/55 px-2 py-1.5 text-xs"
        data-simulation-diagnostic
      >
        <summary class="cursor-pointer text-muted-foreground">
          {t("debug.simulationDetails", props.locale)}
        </summary>
        <span class="mt-2 block break-words font-mono" data-simulation-active-backend>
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
      </details>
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
