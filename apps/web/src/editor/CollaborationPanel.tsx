import {
  LucideCopy,
  LucideDownload,
  LucideLink,
  LucideLogOut,
  LucideRefreshCw,
  LucideUnplug,
  LucideUsers,
  LucideTrash2,
} from "lucide-solid";
import { createSignal, For, Show } from "solid-js";
import type { CollaborationRole } from "@signal-foundry/collab";
import { t, type LocaleId } from "../lib/i18n";
import type { StudioCollaborationState } from "./collaboration/studioCollaborationController";

export type { StudioCollaborationState } from "./collaboration/studioCollaborationController";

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

function stateLabel(mode: StudioCollaborationState["mode"], locale: LocaleId): string {
  const keys = {
    local: "collab.state.local",
    connecting: "collab.state.connecting",
    connected: "collab.state.connected",
    reconnecting: "collab.state.reconnecting",
    error: "collab.state.error",
  } as const;
  return t(keys[mode], locale);
}

function roleLabel(role: CollaborationRole, locale: LocaleId): string {
  const keys = {
    owner: "collab.role.owner",
    editor: "collab.role.editor",
    viewer: "collab.role.viewer",
  } as const;
  return t(keys[role], locale);
}

export function CollaborationPanel(props: CollaborationPanelProps) {
  const [serverUrl, setServerUrl] = createSignal(props.defaultServerUrl ?? "http://localhost:1234");
  const [displayName, setDisplayName] = createSignal("");
  const [invite, setInvite] = createSignal("");
  const [recovery, setRecovery] = createSignal("");
  const [confirmForget, setConfirmForget] = createSignal(false);
  const [generatedInvite, setGeneratedInvite] = createSignal<{ token: string; inviteId: string } | null>(null);
  const [busy, setBusy] = createSignal(false);
  const [formError, setFormError] = createSignal(false);
  const hasRoom = () => props.state.roomId !== null;
  const effectiveDisplayName = () => props.externalDisplayName ?? displayName();

  async function run(operation: () => Promise<void>) {
    setBusy(true);
    setFormError(false);
    try {
      await operation();
    } catch {
      setFormError(true);
    } finally {
      setBusy(false);
    }
  }

  async function createInvite(role: "editor" | "viewer") {
    await run(async () => {
      setGeneratedInvite(await props.onCreateInvite(role));
    });
  }

  return <section class="space-y-3 border-b border-border p-3" aria-labelledby="collaboration-heading" data-collaboration-panel>
    <div class="flex items-center justify-between gap-2">
      <div class="flex min-w-0 items-center gap-2">
        <LucideUsers size={16} aria-hidden="true" />
        <h2 id="collaboration-heading" class="truncate text-[13px] font-semibold">{t("collab.title", props.locale)}</h2>
      </div>
      <span class="text-[12px] text-muted-foreground" data-collaboration-state={props.state.mode}>
        {stateLabel(props.state.mode, props.locale)}
      </span>
    </div>

    <Show when={hasRoom()} fallback={
      <form class="space-y-2" onSubmit={(event) => event.preventDefault()}>
        <label class="block text-[12px] font-medium" for="collaboration-server">{t("collab.server", props.locale)}</label>
        <input id="collaboration-server" class="cs-input w-full" type="url" required value={serverUrl()} onInput={(event) => setServerUrl(event.currentTarget.value)} />
        <Show when={props.externalDisplayName} fallback={<>
          <label class="block text-[12px] font-medium" for="collaboration-display-name">{t("collab.displayName", props.locale)}</label>
          <input id="collaboration-display-name" class="cs-input w-full" autocomplete="name" required maxlength={80} value={displayName()} onInput={(event) => setDisplayName(event.currentTarget.value)} />
          <p class="text-[12px] text-muted-foreground">{t("collab.guestHint", props.locale)}</p>
        </>}>
          <p class="text-[12px] text-muted-foreground" data-collaboration-signed-in>
            {t("collab.signedInAs", props.locale).replace("{name}", props.externalDisplayName ?? "")}
          </p>
        </Show>
        <button type="button" class="cs-btn cs-btn--primary cs-btn--sm w-full" disabled={busy() || !serverUrl() || !effectiveDisplayName()} onClick={() => void run(() => props.onCreateRoom(serverUrl(), effectiveDisplayName()))} data-collaboration-create>
          <LucideLink size={15} aria-hidden="true" />{t("collab.create", props.locale)}
        </button>
        <label class="block text-[12px] font-medium" for="collaboration-invite">{t("collab.inviteToken", props.locale)}</label>
        <textarea id="collaboration-invite" class="cs-input min-h-20 w-full resize-y" value={invite()} onInput={(event) => setInvite(event.currentTarget.value)} />
        <button type="button" class="cs-btn cs-btn--primary cs-btn--sm w-full" disabled={busy() || !serverUrl() || !effectiveDisplayName() || !invite()} onClick={() => void run(() => props.onJoinRoom(serverUrl(), effectiveDisplayName(), invite()))} data-collaboration-join>
          {t("collab.join", props.locale)}
        </button>
        <details class="rounded-md border border-border p-2">
          <summary class="cursor-pointer text-[12px] font-medium">{t("collab.recoverGuest", props.locale)}</summary>
          <label class="mt-2 block text-[12px] font-medium" for="collaboration-recovery">{t("collab.recoveryKey", props.locale)}</label>
          <textarea id="collaboration-recovery" class="cs-input mt-1 min-h-20 w-full resize-y font-mono" value={recovery()} onInput={(event) => setRecovery(event.currentTarget.value)} />
          <button type="button" class="cs-btn cs-btn--sm mt-2 w-full" disabled={busy() || !recovery()} onClick={() => void run(() => props.onRecoverGuest(recovery()))} data-collaboration-recover>
            {t("collab.recover", props.locale)}
          </button>
        </details>
      </form>
    }>
      <div class="space-y-2 text-[12px]">
        <dl class="grid grid-cols-[auto_1fr] gap-x-2 gap-y-1">
          <dt class="text-muted-foreground">{t("collab.room", props.locale)}</dt><dd class="truncate font-mono" data-collaboration-room>{props.state.roomId}</dd>
          <dt class="text-muted-foreground">{t("collab.role", props.locale)}</dt><dd data-collaboration-role>{props.state.role ? roleLabel(props.state.role, props.locale) : ""}</dd>
          <dt class="text-muted-foreground">{t("collab.identityType", props.locale)}</dt><dd data-collaboration-identity-kind>{props.state.identityKind === "guest" ? t("collab.guest", props.locale) : t("collab.organization", props.locale)}</dd>
        </dl>
        <div aria-label={t("collab.presence", props.locale)} data-collaboration-presence>
          <div class="mb-1 text-muted-foreground">{t("collab.presenceCount", props.locale).replace("{count}", String(props.state.peerCount + 1))}</div>
          <ul class="space-y-1" data-collaboration-peer-list>
            <For each={props.state.peers}>{(peer) => <li class="flex min-h-8 items-center gap-2 rounded border border-border px-2">
              <span class="size-3 shrink-0 rounded-full" style={{ "background-color": peer.color }} aria-hidden="true" />
              <span class="min-w-0 flex-1 truncate">{peer.name}</span>
              <span class="text-muted-foreground">{roleLabel(peer.role, props.locale)}</span>
            </li>}</For>
          </ul>
        </div>
        <Show when={props.state.role === "owner" && props.state.mode === "connected"}>
          <div class="grid grid-cols-2 gap-2">
            <button type="button" class="cs-btn cs-btn--sm" disabled={busy()} onClick={() => void createInvite("editor")} data-collaboration-invite-editor>{t("collab.inviteEditor", props.locale)}</button>
            <button type="button" class="cs-btn cs-btn--sm" disabled={busy()} onClick={() => void createInvite("viewer")} data-collaboration-invite-viewer>{t("collab.inviteViewer", props.locale)}</button>
          </div>
        </Show>
        <Show when={generatedInvite()}>{(inviteDetails) => <div class="flex items-center gap-2">
          <output class="min-w-0 flex-1 truncate rounded border border-border px-2 py-2 font-mono" data-collaboration-generated-invite>{inviteDetails().token}</output>
          <button type="button" class="cs-btn cs-btn--sm" title={t("collab.copyInvite", props.locale)} onClick={() => void navigator.clipboard.writeText(inviteDetails().token)} data-collaboration-copy-invite>
            <LucideCopy size={15} aria-hidden="true" /><span class="sr-only">{t("collab.copyInvite", props.locale)}</span>
          </button>
          <button type="button" class="cs-btn cs-btn--sm" onClick={() => void run(async () => {
            await props.onRevokeInvite(inviteDetails().inviteId);
            setGeneratedInvite(null);
          })} data-collaboration-revoke-invite>{t("collab.revokeInvite", props.locale)}</button>
        </div>}</Show>
        <div class="grid grid-cols-2 gap-2">
          <Show when={props.state.mode === "connected"} fallback={<button type="button" class="cs-btn cs-btn--sm" disabled={busy()} onClick={() => void run(props.onReconnect)} data-collaboration-reconnect>
            <LucideRefreshCw size={15} aria-hidden="true" />{t("collab.reconnect", props.locale)}
          </button>}>
            <button type="button" class="cs-btn cs-btn--sm" onClick={props.onWorkOffline} data-collaboration-work-offline>
              <LucideUnplug size={15} aria-hidden="true" />{t("collab.workOffline", props.locale)}
            </button>
          </Show>
          <Show when={props.state.mode === "error"}>
            <button type="button" class="cs-btn cs-btn--sm" onClick={props.onWorkOffline} data-collaboration-error-offline>
              <LucideUnplug size={15} aria-hidden="true" />{t("collab.workOffline", props.locale)}
            </button>
          </Show>
          <button type="button" class="cs-btn cs-btn--sm" disabled={busy()} onClick={() => void run(props.onLeaveRoom)} data-collaboration-leave>
            <LucideLogOut size={15} aria-hidden="true" />{t("collab.leave", props.locale)}
          </button>
        </div>
        <Show when={props.state.identityKind === "guest"}>
          <p class="text-[12px] text-muted-foreground">{t("collab.guestLimits", props.locale)}</p>
          <div class="grid grid-cols-2 gap-2">
            <button type="button" class="cs-btn cs-btn--sm" onClick={props.onExportGuestRecovery} data-collaboration-export-recovery>
              <LucideDownload size={15} aria-hidden="true" />{t("collab.exportRecovery", props.locale)}
            </button>
            <Show when={confirmForget()} fallback={<button type="button" class="cs-btn cs-btn--destructive cs-btn--sm" onClick={() => setConfirmForget(true)} data-collaboration-forget>
              <LucideTrash2 size={15} aria-hidden="true" />{t("collab.forgetGuest", props.locale)}
            </button>}>
              <button type="button" class="cs-btn cs-btn--destructive cs-btn--sm" disabled={busy()} onClick={() => void run(props.onForgetGuest)} data-collaboration-confirm-forget>
                {t("collab.confirmForget", props.locale)}
              </button>
            </Show>
          </div>
        </Show>
      </div>
    </Show>
    <Show when={formError() || props.state.mode === "error"}>
      <p class="text-[12px] text-destructive" role="alert" data-collaboration-error>{t("collab.error", props.locale)}</p>
    </Show>
  </section>;
}
