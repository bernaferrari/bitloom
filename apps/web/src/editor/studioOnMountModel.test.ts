import { describe, expect, it } from "vitest";
import {
  boardSurfaceModes,
  keyboardClearStatusKey,
  readInjectedCollaborationIdentity,
  wasmUnavailableDiagnostic,
} from "./studioOnMountModel";

describe("studio onMount / keyboard / board leftovers", () => {
  it("reads injected collaboration identity and wasm fallback", () => {
    expect(readInjectedCollaborationIdentity({})).toBeUndefined();
    const identity = { displayName: "Ada", getCredential: () => "tok" };
    expect(
      readInjectedCollaborationIdentity({ signalFoundryCollaborationIdentity: identity }),
    ).toBe(identity);
    expect(wasmUnavailableDiagnostic().reason).toBe("wasm-unavailable");
    expect(wasmUnavailableDiagnostic("offline").backend).toBe("js");
  });

  it("picks keyboard clear status and board surface modes", () => {
    expect(keyboardClearStatusKey(true)).toBe("chrome.stampModeCancel");
    expect(keyboardClearStatusKey(false)).toBe("status.selectionCleared");
    expect(boardSurfaceModes(true, "wire")).toEqual({ stampMode: true, wireMode: true });
    expect(boardSurfaceModes(false, "select")).toEqual({ stampMode: false, wireMode: false });
  });
});
