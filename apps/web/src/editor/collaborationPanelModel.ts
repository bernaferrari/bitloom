import type { CollaborationRole } from "@signal-foundry/collab";
import { uiText as t, type LocaleId } from "../lib/i18n";
import type { StudioCollaborationState } from "./collaboration/studioCollaborationController";

export type CollaborationPanelProps = {
  locale: LocaleId;
  state: StudioCollaborationState;
  defaultServerUrl?: string;
  externalDisplayName?: string;
  onCreateRoom: (serverUrl: string, displayName: string) => Promise<void>;
  onJoinRoom: (serverUrl: string, displayName: string, inviteToken: string) => Promise<void>;
  onReconnect: () => Promise<void>;
  onWorkOffline: () => void;
  onLeaveRoom: () => Promise<void>;
  onExportGuestRecovery: () => void;
  onRecoverGuest: (payload: string) => Promise<void>;
  onForgetGuest: () => Promise<void>;
  onCreateInvite: (role: "editor" | "viewer") => Promise<{ token: string; inviteId: string }>;
  onRevokeInvite: (inviteId: string) => Promise<void>;
};

export function collaborationStateLabel(
  mode: StudioCollaborationState["mode"],
  locale: LocaleId,
): string {
  const keys = {
    local: "collab.state.local",
    connecting: "collab.state.connecting",
    connected: "collab.state.connected",
    reconnecting: "collab.state.reconnecting",
    error: "collab.state.error",
  } as const;
  return t(keys[mode], locale);
}

export function collaborationRoleLabel(role: CollaborationRole, locale: LocaleId): string {
  const keys = {
    owner: "collab.role.owner",
    editor: "collab.role.editor",
    viewer: "collab.role.viewer",
  } as const;
  return t(keys[role], locale);
}

export function collaborationDefaultServerUrl(override?: string): string {
  return override ?? "http://localhost:1234";
}

export function collaborationPresenceCount(peerCount: number): number {
  return peerCount + 1;
}

export function collaborationHasRoom(roomId: string | null): boolean {
  return roomId !== null;
}

export function collaborationIdentityLabel(
  kind: StudioCollaborationState["identityKind"],
  locale: LocaleId,
): string {
  return kind === "guest" ? t("collab.guest", locale) : t("collab.organization", locale);
}
