import LucideCopy from "lucide-solid/icons/copy";
import LucideDownload from "lucide-solid/icons/download";
import LucideLogOut from "lucide-solid/icons/log-out";
import LucideRefreshCw from "lucide-solid/icons/refresh-cw";
import LucideTrash2 from "lucide-solid/icons/trash-2";
import LucideUnplug from "lucide-solid/icons/unplug";
import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import type { StudioCollaborationState } from "./collaboration/studioCollaborationController";
import {
  canCreateInvites,
  isConnectedMode,
  isErrorMode,
  isGuestIdentity,
} from "./collaborationRoomViewModel";

export function CollaborationRoomControls(props: {
  locale: LocaleId;
  state: StudioCollaborationState;
  busy: boolean;
  confirmForget: boolean;
  setConfirmForget: (v: boolean) => void;
  generatedInvite: { token: string; inviteId: string } | null;
  onCreateInvite: (role: "editor" | "viewer") => void;
  onCopyInvite: (token: string) => void;
  onRevokeInvite: (inviteId: string) => void;
  onReconnect: () => void;
  onWorkOffline: () => void;
  onLeaveRoom: () => void;
  onExportGuestRecovery: () => void;
  onForgetGuest: () => void;
}) {
  return (
    <>
      <Show when={canCreateInvites(props.state.role, props.state.mode)}>
        <div class="grid grid-cols-2 gap-2">
          <button
            type="button"
            class="cs-btn cs-btn--sm"
            disabled={props.busy}
            onClick={() => props.onCreateInvite("editor")}
            data-collaboration-invite-editor
          >
            {t("collab.inviteEditor", props.locale)}
          </button>
          <button
            type="button"
            class="cs-btn cs-btn--sm"
            disabled={props.busy}
            onClick={() => props.onCreateInvite("viewer")}
            data-collaboration-invite-viewer
          >
            {t("collab.inviteViewer", props.locale)}
          </button>
        </div>
      </Show>
      <Show when={props.generatedInvite}>
        {(inviteDetails) => (
          <div class="flex items-center gap-2">
            <output
              class="min-w-0 flex-1 truncate rounded border border-border px-2 py-2 font-mono"
              data-collaboration-generated-invite
            >
              {inviteDetails().token}
            </output>
            <button
              type="button"
              class="cs-btn cs-btn--sm"
              title={t("collab.copyInvite", props.locale)}
              onClick={() => props.onCopyInvite(inviteDetails().token)}
              data-collaboration-copy-invite
            >
              <LucideCopy size={15} aria-hidden="true" />
              <span class="sr-only">{t("collab.copyInvite", props.locale)}</span>
            </button>
            <button
              type="button"
              class="cs-btn cs-btn--sm"
              onClick={() => props.onRevokeInvite(inviteDetails().inviteId)}
              data-collaboration-revoke-invite
            >
              {t("collab.revokeInvite", props.locale)}
            </button>
          </div>
        )}
      </Show>
      <div class="grid grid-cols-2 gap-2">
        <Show
          when={isConnectedMode(props.state.mode)}
          fallback={
            <button
              type="button"
              class="cs-btn cs-btn--sm"
              disabled={props.busy}
              onClick={props.onReconnect}
              data-collaboration-reconnect
            >
              <LucideRefreshCw size={15} aria-hidden="true" />
              {t("collab.reconnect", props.locale)}
            </button>
          }
        >
          <button
            type="button"
            class="cs-btn cs-btn--sm"
            onClick={props.onWorkOffline}
            data-collaboration-work-offline
          >
            <LucideUnplug size={15} aria-hidden="true" />
            {t("collab.workOffline", props.locale)}
          </button>
        </Show>
        <Show when={isErrorMode(props.state.mode)}>
          <button
            type="button"
            class="cs-btn cs-btn--sm"
            onClick={props.onWorkOffline}
            data-collaboration-error-offline
          >
            <LucideUnplug size={15} aria-hidden="true" />
            {t("collab.workOffline", props.locale)}
          </button>
        </Show>
        <button
          type="button"
          class="cs-btn cs-btn--sm"
          disabled={props.busy}
          onClick={props.onLeaveRoom}
          data-collaboration-leave
        >
          <LucideLogOut size={15} aria-hidden="true" />
          {t("collab.leave", props.locale)}
        </button>
      </div>
      <Show when={isGuestIdentity(props.state.identityKind)}>
        <p class="text-[12px] text-muted-foreground">{t("collab.guestLimits", props.locale)}</p>
        <div class="grid grid-cols-2 gap-2">
          <button
            type="button"
            class="cs-btn cs-btn--sm"
            onClick={props.onExportGuestRecovery}
            data-collaboration-export-recovery
          >
            <LucideDownload size={15} aria-hidden="true" />
            {t("collab.exportRecovery", props.locale)}
          </button>
          <Show
            when={props.confirmForget}
            fallback={
              <button
                type="button"
                class="cs-btn cs-btn--destructive cs-btn--sm"
                onClick={() => props.setConfirmForget(true)}
                data-collaboration-forget
              >
                <LucideTrash2 size={15} aria-hidden="true" />
                {t("collab.forgetGuest", props.locale)}
              </button>
            }
          >
            <button
              type="button"
              class="cs-btn cs-btn--destructive cs-btn--sm"
              disabled={props.busy}
              onClick={props.onForgetGuest}
              data-collaboration-confirm-forget
            >
              {t("collab.confirmForget", props.locale)}
            </button>
          </Show>
        </div>
      </Show>
    </>
  );
}
