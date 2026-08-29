import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { CollaborationPanel } from "./CollaborationPanel";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
  vi.restoreAllMocks();
});

describe("CollaborationPanel", () => {
  it("offers origin-bound guest bootstrap without exposing a credential field", () => {
    const create = vi.fn();
    rendered = renderSolid(() => (
      <CollaborationPanel
        locale="en"
        state={{
          mode: "local",
          roomId: null,
          role: null,
          peerCount: 0,
          peers: [],
          identityKind: null,
          displayName: null,
          reason: null,
        }}
        onCreateRoom={create}
        onJoinRoom={vi.fn()}
        onReconnect={vi.fn()}
        onWorkOffline={vi.fn()}
        onLeaveRoom={vi.fn()}
        onExportGuestRecovery={vi.fn()}
        onRecoverGuest={vi.fn()}
        onForgetGuest={vi.fn()}
        onCreateInvite={vi.fn()}
        onRevokeInvite={vi.fn()}
      />
    ));
    expect(
      rendered.container.querySelector("[data-collaboration-state=local]")?.textContent,
    ).toContain("Local only");
    expect(
      (rendered.container.querySelector("[data-collaboration-create]") as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    expect(rendered.container.querySelector("input[type=password]")).toBeNull();
  });

  it("exposes owner room, peer identities, invite roles, and distinct offline and leave actions", async () => {
    const createInvite = vi.fn(async (role: "editor" | "viewer") => ({
      token: `${role}-token`,
      inviteId: `${role}-id`,
    }));
    const workOffline = vi.fn();
    const exportRecovery = vi.fn();
    const forgetGuest = vi.fn(async () => undefined);
    rendered = renderSolid(() => (
      <CollaborationPanel
        locale="en"
        state={{
          mode: "connected",
          roomId: "room-a",
          role: "owner",
          peerCount: 1,
          peers: [
            { clientId: 7, userId: "editor-a", name: "Ada", color: "#2563eb", role: "editor" },
          ],
          identityKind: "guest",
          displayName: "Owner",
          reason: null,
        }}
        onCreateRoom={vi.fn()}
        onJoinRoom={vi.fn()}
        onReconnect={vi.fn()}
        onWorkOffline={workOffline}
        onLeaveRoom={vi.fn()}
        onExportGuestRecovery={exportRecovery}
        onRecoverGuest={vi.fn()}
        onForgetGuest={forgetGuest}
        onCreateInvite={createInvite}
        onRevokeInvite={vi.fn()}
      />
    ));
    expect(
      rendered.container.querySelector("[data-collaboration-presence]")?.textContent,
    ).toContain("2 people here");
    expect(
      rendered.container.querySelector("[data-collaboration-peer-list]")?.textContent,
    ).toContain("Ada");
    (
      rendered.container.querySelector("[data-collaboration-invite-viewer]") as HTMLButtonElement
    ).click();
    await Promise.resolve();
    await Promise.resolve();
    expect(createInvite).toHaveBeenCalledWith("viewer");
    expect(
      rendered.container.querySelector("[data-collaboration-generated-invite]")?.textContent,
    ).toBe("viewer-token");
    (
      rendered.container.querySelector("[data-collaboration-work-offline]") as HTMLButtonElement
    ).click();
    expect(workOffline).toHaveBeenCalledOnce();
    (
      rendered.container.querySelector("[data-collaboration-export-recovery]") as HTMLButtonElement
    ).click();
    expect(exportRecovery).toHaveBeenCalledOnce();
    (rendered.container.querySelector("[data-collaboration-forget]") as HTMLButtonElement).click();
    expect(rendered.container.querySelector("[data-collaboration-confirm-forget]")).not.toBeNull();
    (
      rendered.container.querySelector("[data-collaboration-confirm-forget]") as HTMLButtonElement
    ).click();
    await Promise.resolve();
    expect(forgetGuest).toHaveBeenCalledOnce();
  });
});
