import LucideLink from "lucide-solid/icons/link";
import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";

export function CollaborationJoinForm(props: {
  locale: LocaleId;
  serverUrl: string;
  setServerUrl: (v: string) => void;
  displayName: string;
  setDisplayName: (v: string) => void;
  invite: string;
  setInvite: (v: string) => void;
  recovery: string;
  setRecovery: (v: string) => void;
  externalDisplayName?: string;
  effectiveDisplayName: string;
  busy: boolean;
  onCreateRoom: () => void;
  onJoinRoom: () => void;
  onRecoverGuest: () => void;
}) {
  return (
    <form class="space-y-2" onSubmit={(event) => event.preventDefault()}>
      <label class="block text-[12px] font-medium" for="collaboration-server">
        {t("collab.server", props.locale)}
      </label>
      <input
        id="collaboration-server"
        class="cs-input w-full"
        type="url"
        required
        value={props.serverUrl}
        onInput={(event) => props.setServerUrl(event.currentTarget.value)}
      />
      <Show
        when={props.externalDisplayName}
        fallback={
          <>
            <label class="block text-[12px] font-medium" for="collaboration-display-name">
              {t("collab.displayName", props.locale)}
            </label>
            <input
              id="collaboration-display-name"
              class="cs-input w-full"
              autocomplete="name"
              required
              maxlength={80}
              value={props.displayName}
              onInput={(event) => props.setDisplayName(event.currentTarget.value)}
            />
            <p class="text-[12px] text-muted-foreground">{t("collab.guestHint", props.locale)}</p>
          </>
        }
      >
        <p class="text-[12px] text-muted-foreground" data-collaboration-signed-in>
          {t("collab.signedInAs", props.locale).replace("{name}", props.externalDisplayName ?? "")}
        </p>
      </Show>
      <button
        type="button"
        class="cs-btn cs-btn--primary cs-btn--sm w-full"
        disabled={props.busy || !props.serverUrl || !props.effectiveDisplayName}
        onClick={props.onCreateRoom}
        data-collaboration-create
      >
        <LucideLink size={15} aria-hidden="true" />
        {t("collab.create", props.locale)}
      </button>
      <label class="block text-[12px] font-medium" for="collaboration-invite">
        {t("collab.inviteToken", props.locale)}
      </label>
      <textarea
        id="collaboration-invite"
        class="cs-input min-h-20 w-full resize-y"
        value={props.invite}
        onInput={(event) => props.setInvite(event.currentTarget.value)}
      />
      <button
        type="button"
        class="cs-btn cs-btn--primary cs-btn--sm w-full"
        disabled={props.busy || !props.serverUrl || !props.effectiveDisplayName || !props.invite}
        onClick={props.onJoinRoom}
        data-collaboration-join
      >
        {t("collab.join", props.locale)}
      </button>
      <details class="rounded-md border border-border p-2">
        <summary class="cursor-pointer text-[12px] font-medium">
          {t("collab.recoverGuest", props.locale)}
        </summary>
        <label class="mt-2 block text-[12px] font-medium" for="collaboration-recovery">
          {t("collab.recoveryKey", props.locale)}
        </label>
        <textarea
          id="collaboration-recovery"
          class="cs-input mt-1 min-h-20 w-full resize-y font-mono"
          value={props.recovery}
          onInput={(event) => props.setRecovery(event.currentTarget.value)}
        />
        <button
          type="button"
          class="cs-btn cs-btn--sm mt-2 w-full"
          disabled={props.busy || !props.recovery}
          onClick={props.onRecoverGuest}
          data-collaboration-recover
        >
          {t("collab.recover", props.locale)}
        </button>
      </details>
    </form>
  );
}
