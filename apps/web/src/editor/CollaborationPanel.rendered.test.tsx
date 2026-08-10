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
  it("keeps local editing available while signed identity is unavailable", () => {
    const create = vi.fn();
    rendered = renderSolid(() => <CollaborationPanel
      locale="en"
      state={{ mode: "local", roomId: null, role: null, peerCount: 0, reason: null }}
      onCreateRoom={create}
      onJoinRoom={vi.fn()}
      onReconnect={vi.fn()}
      onDisconnect={vi.fn()}
      onCreateInvite={vi.fn()}
      onRevokeInvite={vi.fn()}
    />);
    expect(rendered.container.querySelector("[data-collaboration-state=local]")?.textContent).toContain("Local only");
    expect((rendered.container.querySelector("[data-collaboration-create]") as HTMLButtonElement).disabled).toBe(true);
  });

  it("exposes owner room, presence, invite roles, and disconnect", async () => {
    const createInvite = vi.fn(async (role: "editor" | "viewer") => ({ token: `${role}-token`, inviteId: `${role}-id` }));
    const disconnect = vi.fn();
    rendered = renderSolid(() => <CollaborationPanel
      locale="en"
      state={{ mode: "connected", roomId: "room-a", role: "owner", peerCount: 2, reason: null }}
      onCreateRoom={vi.fn()}
      onJoinRoom={vi.fn()}
      onReconnect={vi.fn()}
      onDisconnect={disconnect}
      onCreateInvite={createInvite}
      onRevokeInvite={vi.fn()}
    />);
    expect(rendered.container.querySelector("[data-collaboration-presence]")?.textContent).toBe("3");
    (rendered.container.querySelector("[data-collaboration-invite-viewer]") as HTMLButtonElement).click();
    await Promise.resolve();
    await Promise.resolve();
    expect(createInvite).toHaveBeenCalledWith("viewer");
    expect(rendered.container.querySelector("[data-collaboration-generated-invite]")?.textContent).toBe("viewer-token");
    (rendered.container.querySelector("[data-collaboration-disconnect]") as HTMLButtonElement).click();
    expect(disconnect).toHaveBeenCalledOnce();
  });
});
