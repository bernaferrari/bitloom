import { LucideCopy, LucideLink, LucideRefreshCw, LucideUnlink, LucideUsers } from "lucide-solid";
import { createSignal, Show } from "solid-js";
import type { CollaborationRole } from "@signal-foundry/collab";
import { t, type LocaleId } from "../lib/i18n";
import type { StudioCollaborationState } from "./collaboration/studioCollaborationController";

export type { StudioCollaborationState } from "./collaboration/studioCollaborationController";

export type CollaborationPanelProps = {
  locale: LocaleId;
  state: StudioCollaborationState;
  defaultServerUrl?: string;
  onCreateRoom: (serverUrl: string, identityCredential: string) => Promise<void>;
  onJoinRoom: (serverUrl: string, identityCredential: string, inviteToken: string) => Promise<void>;
  onReconnect: () => Promise<void> | void;
  onDisconnect: () => void;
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
  const [identity, setIdentity] = createSignal("");
  const [invite, setInvite] = createSignal("");
  const [generatedInvite, setGeneratedInvite] = createSignal<{ token: string; inviteId: string } | null>(null);
  const [busy, setBusy] = createSignal(false);
  const [formError, setFormError] = createSignal(false);
  const connected = () => props.state.mode === "connected";

  async function run(operation: () => Promise<void>) {
    setBusy(true);
    setFormError(false);
    try {
      await operation();
      setIdentity("");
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

    <Show when={connected()} fallback={
      <form class="space-y-2" onSubmit={(event) => event.preventDefault()}>
        <label class="block text-[12px] font-medium" for="collaboration-server">{t("collab.server", props.locale)}</label>
        <input id="collaboration-server" class="cs-input w-full" type="url" required value={serverUrl()} onInput={(event) => setServerUrl(event.currentTarget.value)} />
        <label class="block text-[12px] font-medium" for="collaboration-identity">{t("collab.identity", props.locale)}</label>
        <input id="collaboration-identity" class="cs-input w-full" type="password" autocomplete="off" required value={identity()} onInput={(event) => setIdentity(event.currentTarget.value)} />
        <p class="text-[12px] text-muted-foreground">{t("collab.identityHint", props.locale)}</p>
        <div class="flex gap-2">
          <button type="button" class="cs-btn cs-btn--sm flex-1" disabled={busy() || !serverUrl() || !identity()} onClick={() => void run(() => props.onCreateRoom(serverUrl(), identity()))} data-collaboration-create>
            <LucideLink size={15} aria-hidden="true" />{t("collab.create", props.locale)}
          </button>
          <button type="button" class="cs-btn cs-btn--sm" disabled={busy()} onClick={() => void props.onReconnect()} title={t("collab.reconnect", props.locale)} data-collaboration-reconnect>
            <LucideRefreshCw size={15} aria-hidden="true" /><span class="sr-only">{t("collab.reconnect", props.locale)}</span>
          </button>
        </div>
        <label class="block text-[12px] font-medium" for="collaboration-invite">{t("collab.inviteToken", props.locale)}</label>
        <textarea id="collaboration-invite" class="cs-input min-h-20 w-full resize-y" value={invite()} onInput={(event) => setInvite(event.currentTarget.value)} />
        <button type="button" class="cs-btn cs-btn--sm w-full" disabled={busy() || !serverUrl() || !identity() || !invite()} onClick={() => void run(() => props.onJoinRoom(serverUrl(), identity(), invite()))} data-collaboration-join>
          {t("collab.join", props.locale)}
        </button>
        <Show when={formError() || props.state.mode === "error"}>
          <p class="text-[12px] text-destructive" role="alert" data-collaboration-error>{t("collab.error", props.locale)}</p>
        </Show>
      </form>
    }>
      <div class="space-y-2 text-[12px]">
        <dl class="grid grid-cols-[auto_1fr] gap-x-2 gap-y-1">
          <dt class="text-muted-foreground">{t("collab.room", props.locale)}</dt><dd class="truncate font-mono" data-collaboration-room>{props.state.roomId}</dd>
          <dt class="text-muted-foreground">{t("collab.role", props.locale)}</dt><dd data-collaboration-role>{props.state.role ? roleLabel(props.state.role, props.locale) : ""}</dd>
          <dt class="text-muted-foreground">{t("collab.presence", props.locale)}</dt><dd data-collaboration-presence>{props.state.peerCount + 1}</dd>
        </dl>
        <Show when={props.state.role === "owner"}>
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
        <button type="button" class="cs-btn cs-btn--sm w-full" onClick={props.onDisconnect} data-collaboration-disconnect>
          <LucideUnlink size={15} aria-hidden="true" />{t("collab.disconnect", props.locale)}
        </button>
      </div>
    </Show>
  </section>;
}
