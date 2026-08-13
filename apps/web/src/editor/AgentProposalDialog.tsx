import { For, Show } from "solid-js";
import { Button } from "@signal-foundry/ui";
import { componentCopy } from "../lib/componentCopy";
import { t, type LocaleId } from "../lib/i18n";
import { createDialogFocusOwner } from "./accessibility/focusOwnership";

type ProposalPart = { typeId: string; x?: number; y?: number; label?: string };

type AgentProposalDialogProps = {
  open: boolean;
  locale: LocaleId;
  status: "idle" | "draft" | "accepted" | "rejected";
  diff: { summary: string; added: ProposalPart[] } | null;
  draft: { components: ProposalPart[]; wires: readonly unknown[] } | null;
  log: readonly string[];
  onDismiss: () => void;
  onOpenSupport: () => void;
  onDraft: () => void;
  onAcceptAll: () => void;
  onAcceptSelected: () => void;
  onReject: () => void;
};

function proposalPartName(part: ProposalPart, locale: LocaleId) {
  return componentCopy(part.typeId, locale, { name: part.typeId.replace(/^C-/, "") }).name || part.typeId.replace(/^C-/, "");
}

export function AgentProposalDialog(props: AgentProposalDialogProps) {
  let dialog: HTMLDivElement | undefined;
  const focusOwner = createDialogFocusOwner({
    open: () => props.open,
    container: () => dialog,
    initialFocus: () => dialog?.querySelector<HTMLButtonElement>("[data-share-draft-ai]"),
    onEscape: props.onDismiss,
  });

  return (
    <Show when={props.open}>
      <div
        class="fixed inset-0 z-40 grid place-items-center bg-black/55 p-4 backdrop-blur-sm"
        onMouseDown={(event) => event.target === event.currentTarget && props.onDismiss()}
      >
        <div
          ref={dialog}
          class="max-h-[min(80vh,720px)] w-[min(640px,100%)] overflow-auto rounded-xl border border-border bg-card p-4 text-card-foreground shadow-2xl"
          role="dialog"
          aria-modal="true"
          aria-label={t("props.aiProposal", props.locale)}
          tabIndex={-1}
          onKeyDown={focusOwner.onKeyDown}
        >
          <h2 class="text-base font-semibold tracking-normal">{t("share.aiAssist", props.locale)}</h2>
          <p class="text-muted-foreground" style={{ "font-size": "0.88rem" }}>
            {t("share.aiTypedTools", props.locale)}
          </p>
          <button
            type="button"
            class="cs-btn cs-btn--xs mt-2 w-full"
            data-agent-panel-support-faq
            onClick={props.onOpenSupport}
          >
            {t("share.aiSupport", props.locale)}
          </button>
          <div class="mt-3 flex flex-wrap gap-2">
            <Button variant="soft" onClick={props.onDraft} data-share-draft-ai>
              {t("share.draftAnd", props.locale)}
            </Button>
            <Show when={props.status === "draft"}>
              <Button onClick={props.onAcceptAll}>{t("share.acceptAll", props.locale)}</Button>
              <Button variant="soft" onClick={props.onAcceptSelected}>{t("share.acceptSelected", props.locale)}</Button>
              <Button variant="ghost" onClick={props.onReject}>{t("agent.reject", props.locale)}</Button>
            </Show>
          </div>
          <Show when={props.diff}>
            {(diff) => (
              <div class="mt-3 rounded-lg border border-violet-500/30 bg-violet-500/5 px-2.5 py-2 text-[12px]">
                <div class="text-[12px] font-medium uppercase tracking-wide text-violet-200/90">{t("share.semanticDiff", props.locale)}</div>
                <div class="mt-0.5 font-medium tracking-normal">{diff().summary}</div>
                <Show when={diff().added.length}>
                  <ul class="mt-1 flex flex-col gap-0.5 text-[12px] text-muted-foreground">
                    <For each={diff().added}>
                      {(part) => <li>+ {proposalPartName(part, props.locale)}{part.label ? ` “${part.label}”` : ""} @ {part.x},{part.y}</li>}
                    </For>
                  </ul>
                </Show>
              </div>
            )}
          </Show>
          <Show when={(props.draft?.components.length ?? 0) > 0}>
            <div class="mt-3 rounded-lg border border-sky-500/30 bg-sky-500/5 p-2">
              <div class="mb-1 text-[12px] font-medium uppercase tracking-wide text-sky-200/90">{t("share.ghostParts", props.locale)}</div>
              <ul class="flex flex-col gap-0.5">
                <For each={props.draft?.components ?? []}>
                  {(part) => <li class="font-mono text-[12px] text-muted-foreground">{proposalPartName(part, props.locale)} @ {part.x},{part.y}{part.label ? ` “${part.label}”` : ""}</li>}
                </For>
              </ul>
              <Show when={(props.draft?.wires.length ?? 0) > 0}>
                <div class="mt-1 text-[12px] text-sky-200/70">
                  {t("agent.proposedWires", props.locale).replace("{n}", String(props.draft!.wires.length))}
                </div>
              </Show>
            </div>
          </Show>
          <ul class="mt-3 flex flex-col gap-1">
            <For each={props.log} fallback={<li class="text-muted-foreground">{t("share.noRunsYet", props.locale)}</li>}>
              {(line) => (
                <li>
                  <div class="grid w-full grid-cols-1 items-center gap-2 rounded-lg border border-border bg-background/30 px-2 py-1.5 text-left transition-colors hover:bg-muted/50">
                    <span class="block font-mono text-[13px] font-medium tracking-normal">{line}</span>
                  </div>
                </li>
              )}
            </For>
          </ul>
          <div class="mt-3 flex justify-end gap-2">
            <Button variant="ghost" data-agent-close onClick={() => { props.onReject(); props.onDismiss(); }}>
              {t("common.close", props.locale)}
            </Button>
          </div>
        </div>
      </div>
    </Show>
  );
}
