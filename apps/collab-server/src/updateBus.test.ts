import { describe, expect, it } from "vitest";
import { MemoryCollaborationUpdateBus } from "./updateBus";

describe("collaboration update bus", () => {
  it("fans out immutable room updates and removes subscriptions", async () => {
    const bus = new MemoryCollaborationUpdateBus();
    const received: number[][] = [];
    const unsubscribe = await bus.subscribe("room-a", "instance-a", (update) => {
      received.push([...update]);
      update[0] = 99;
    });
    await bus.publish("room-a", "instance-b", Uint8Array.of(1, 2, 3));
    expect(received).toEqual([[1, 2, 3]]);
    await unsubscribe();
    await bus.publish("room-a", "instance-b", Uint8Array.of(4));
    expect(received).toEqual([[1, 2, 3]]);
    await bus.close();
  });
});
