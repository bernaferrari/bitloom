import { createSignal } from "solid-js";
import { collaborationDefaultServerUrl } from "./collaborationPanelModel";

export function createCollaborationPanelState(defaultServerUrl?: string) {
  const [serverUrl, setServerUrl] = createSignal(collaborationDefaultServerUrl(defaultServerUrl));
  const [displayName, setDisplayName] = createSignal("");
  const [invite, setInvite] = createSignal("");
  const [recovery, setRecovery] = createSignal("");
  const [confirmForget, setConfirmForget] = createSignal(false);
  const [generatedInvite, setGeneratedInvite] = createSignal<{
    token: string;
    inviteId: string;
  } | null>(null);
  const [busy, setBusy] = createSignal(false);
  const [formError, setFormError] = createSignal(false);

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

  return {
    serverUrl,
    setServerUrl,
    displayName,
    setDisplayName,
    invite,
    setInvite,
    recovery,
    setRecovery,
    confirmForget,
    setConfirmForget,
    generatedInvite,
    setGeneratedInvite,
    busy,
    formError,
    run,
  };
}
