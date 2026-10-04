import { For } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import type { StudioCollaborationState } from "./collaboration/studioCollaborationController";
import { collaborationPresenceCount, collaborationRoleLabel } from "./collaborationPanelModel";
import { presenceCountLabel } from "./collaborationRoomViewModel";

export function CollaborationRoomPresence(props: {
  locale: LocaleId;
  state: StudioCollaborationState;
}) {
  return (
    <div aria-label={t("collab.presence", props.locale)} data-collaboration-presence>
      <div class="mb-1 text-muted-foreground">
        {presenceCountLabel(
          t("collab.presenceCount", props.locale),
          collaborationPresenceCount(props.state.peerCount),
        )}
      </div>
      <ul class="space-y-1" data-collaboration-peer-list>
        <For each={props.state.peers}>
          {(peer) => (
            <li class="flex min-h-8 items-center gap-2 rounded border border-border px-2">
              <span
                class="cs-presence-dot size-3 shrink-0 rounded-full"
                style={{ "--presence-color": peer.color }}
                aria-hidden="true"
              />
              <span class="min-w-0 flex-1 truncate">{peer.name}</span>
              <span class="text-muted-foreground">
                {collaborationRoleLabel(peer.role, props.locale)}
              </span>
            </li>
          )}
        </For>
      </ul>
    </div>
  );
}
