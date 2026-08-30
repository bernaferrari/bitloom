import { uiText as t, type LocaleId } from "../lib/i18n";
import type { StudioCollaborationState } from "./collaboration/studioCollaborationController";
import { collaborationIdentityLabel, collaborationRoleLabel } from "./collaborationPanelModel";
import { CollaborationRoomControls } from "./CollaborationRoomControls";
import { CollaborationRoomPresence } from "./CollaborationRoomPresence";

export function CollaborationRoomView(props: {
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
    <div class="space-y-2 text-[12px]">
      <dl class="grid grid-cols-[auto_1fr] gap-x-2 gap-y-1">
        <dt class="text-muted-foreground">{t("collab.room", props.locale)}</dt>
        <dd class="truncate font-mono" data-collaboration-room>
          {props.state.roomId}
        </dd>
        <dt class="text-muted-foreground">{t("collab.role", props.locale)}</dt>
        <dd data-collaboration-role>
          {props.state.role ? collaborationRoleLabel(props.state.role, props.locale) : ""}
        </dd>
        <dt class="text-muted-foreground">{t("collab.identityType", props.locale)}</dt>
        <dd data-collaboration-identity-kind>
          {collaborationIdentityLabel(props.state.identityKind, props.locale)}
        </dd>
      </dl>
      <CollaborationRoomPresence locale={props.locale} state={props.state} />
      <CollaborationRoomControls {...props} />
    </div>
  );
}
