import { describe, expect, it } from "vitest";
import { LocalAwareness, defaultAwarenessState, listRemoteCursors } from "./awareness";

describe("LocalAwareness", () => {
  it("tracks local cursor and ignores self in remote list", () => {
    const a = new LocalAwareness();
    const me = defaultAwarenessState("Ada");
    a.setLocalStateField("user", me.user);
    a.setLocalStateField("cursor", { x: 10, y: 20 });
    expect(listRemoteCursors(a)).toHaveLength(0);
    a.applyRemote(99, {
      user: { id: "b", name: "Bob", color: "#fff" },
      cursor: { x: 1, y: 2 },
    });
    const remotes = listRemoteCursors(a);
    expect(remotes).toHaveLength(1);
    expect(remotes[0]?.name).toBe("Bob");
    a.clearRemoteStates();
    expect(listRemoteCursors(a)).toHaveLength(0);
    expect(a.getStates().has(a.clientID)).toBe(true);
  });
});
