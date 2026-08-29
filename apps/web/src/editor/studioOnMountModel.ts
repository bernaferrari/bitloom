export type InjectedCollaborationIdentity = Readonly<{
  displayName: string;
  getCredential: () => string | Promise<string>;
}>;

export function readInjectedCollaborationIdentity(
  win: Readonly<{ signalFoundryCollaborationIdentity?: InjectedCollaborationIdentity }>,
): InjectedCollaborationIdentity | undefined {
  return win.signalFoundryCollaborationIdentity;
}

export function wasmUnavailableDiagnostic(reason?: string): Readonly<{
  backend: "js";
  limitations: readonly [];
  reason: string;
}> {
  return { backend: "js", limitations: [], reason: reason ?? "wasm-unavailable" };
}

export function keyboardClearStatusKey(
  hasStamp: boolean,
): "chrome.stampModeCancel" | "status.selectionCleared" {
  return hasStamp ? "chrome.stampModeCancel" : "status.selectionCleared";
}

export function boardSurfaceModes(
  armed: boolean,
  tool: string,
): Readonly<{ stampMode: boolean; wireMode: boolean }> {
  return { stampMode: armed, wireMode: tool === "wire" };
}
