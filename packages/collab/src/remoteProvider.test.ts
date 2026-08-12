import { describe, expect, it } from "vitest";
import * as Y from "yjs";
import {
  collaborationRoomMarker,
  markCollaborationRoom,
  seedCollaborationRoom,
} from "./remoteProvider";

describe("remote room hydration", () => {
  it("writes the new marker after seeding a document detached from another room", () => {
    const source = new Y.Doc();
    source.getMap("circuit").set("component", "input-a");
    markCollaborationRoom(source, "room-old");
    const target = new Y.Doc();
    seedCollaborationRoom(source, target, "room-new");
    expect(target.getMap("circuit").get("component")).toBe("input-a");
    expect(collaborationRoomMarker(target)).toBe("room-new");
    expect(collaborationRoomMarker(source)).toBe("room-new");
  });
});
