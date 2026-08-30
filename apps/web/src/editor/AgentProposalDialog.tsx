import { Show } from "solid-js";
import { Button } from "@signal-foundry/ui";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { createDialogFocusOwner } from "./accessibility/focusOwnership";
import { AgentProposalBody } from "./AgentProposalBody";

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
          <h2 class="text-base font-semibold tracking-normal">
            {t("share.aiAssist", props.locale)}
          </h2>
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
          <AgentProposalBody
            locale={props.locale}
            status={props.status}
            diff={props.diff}
            draft={props.draft}
            log={props.log}
            onDraft={props.onDraft}
            onAcceptAll={props.onAcceptAll}
            onAcceptSelected={props.onAcceptSelected}
            onReject={props.onReject}
          />
          <div class="mt-3 flex justify-end gap-2">
            <Button
              variant="ghost"
              data-agent-close
              onClick={() => {
                props.onReject();
                props.onDismiss();
              }}
            >
              {t("common.close", props.locale)}
            </Button>
          </div>
        </div>
      </div>
    </Show>
  );
}
