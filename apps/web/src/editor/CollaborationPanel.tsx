import LucideUsers from "lucide-solid/icons/users";
import { Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { CollaborationJoinForm } from "./CollaborationJoinForm";
import { CollaborationRoomView } from "./CollaborationRoomView";
import {
  collaborationHasRoom,
  collaborationStateLabel,
  type CollaborationPanelProps,
} from "./collaborationPanelModel";
import { createCollaborationPanelState } from "./collaborationPanelState";

export type { StudioCollaborationState } from "./collaboration/studioCollaborationController";
export type { CollaborationPanelProps };

export function CollaborationPanel(props: CollaborationPanelProps) {
  const s = createCollaborationPanelState(props.defaultServerUrl);
  const effectiveDisplayName = () => props.externalDisplayName ?? s.displayName();
  return (
    <section
      class="cs-collaboration-surface space-y-3 border-b border-border p-3"
      aria-labelledby="collaboration-heading"
      data-collaboration-panel
    >
      <div class="flex items-center justify-between gap-2">
        <div class="flex min-w-0 items-center gap-2">
          <LucideUsers size={16} aria-hidden="true" />
          <h2 id="collaboration-heading" class="truncate text-[13px] font-semibold">
            {t("collab.title", props.locale)}
          </h2>
        </div>
        <span class="text-[12px] text-muted-foreground" data-collaboration-state={props.state.mode}>
          {collaborationStateLabel(props.state.mode, props.locale)}
        </span>
      </div>
      <Show
        when={collaborationHasRoom(props.state.roomId)}
        fallback={
          <CollaborationJoinForm
            locale={props.locale}
            serverUrl={s.serverUrl()}
            setServerUrl={s.setServerUrl}
            displayName={s.displayName()}
            setDisplayName={s.setDisplayName}
            invite={s.invite()}
            setInvite={s.setInvite}
            recovery={s.recovery()}
            setRecovery={s.setRecovery}
            {...(props.externalDisplayName
              ? { externalDisplayName: props.externalDisplayName }
              : {})}
            effectiveDisplayName={effectiveDisplayName()}
            busy={s.busy()}
            onCreateRoom={() =>
              void s.run(() => props.onCreateRoom(s.serverUrl(), effectiveDisplayName()))
            }
            onJoinRoom={() =>
              void s.run(() => props.onJoinRoom(s.serverUrl(), effectiveDisplayName(), s.invite()))
            }
            onRecoverGuest={() => void s.run(() => props.onRecoverGuest(s.recovery()))}
          />
        }
      >
        <CollaborationRoomView
          locale={props.locale}
          state={props.state}
          busy={s.busy()}
          confirmForget={s.confirmForget()}
          setConfirmForget={s.setConfirmForget}
          generatedInvite={s.generatedInvite()}
          onCreateInvite={(role) =>
            void s.run(async () => {
              s.setGeneratedInvite(await props.onCreateInvite(role));
            })
          }
          onCopyInvite={(token) => void navigator.clipboard.writeText(token)}
          onRevokeInvite={(inviteId) =>
            void s.run(async () => {
              await props.onRevokeInvite(inviteId);
              s.setGeneratedInvite(null);
            })
          }
          onReconnect={() => void s.run(props.onReconnect)}
          onWorkOffline={props.onWorkOffline}
          onLeaveRoom={() => void s.run(props.onLeaveRoom)}
          onExportGuestRecovery={props.onExportGuestRecovery}
          onForgetGuest={() => void s.run(props.onForgetGuest)}
        />
      </Show>
      <Show when={s.formError() || props.state.mode === "error"}>
        <p class="text-[12px] text-destructive" role="alert" data-collaboration-error>
          {t("collab.error", props.locale)}
        </p>
      </Show>
    </section>
  );
}
