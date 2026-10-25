import { expect, it } from "vitest";
import * as Y from "yjs";
import { ForgeRoomDocument } from "./document";
import type { Project } from "../model/types";
const project: Project = { id: "p", main: "c", name: "Shared", updatedAt: 0, circuits: { c: { id: "c", name: "Main", notes: [], wires: [], parts: [{ id: "a", kind: "and", x: 0, y: 0, rot: 0, props: {} }, { id: "b", kind: "or", x: 10, y: 0, rot: 0, props: {} }] } } };
it("merges simultaneous edits on different parts and undo leaves the peer's work intact", () => {
  const a = new ForgeRoomDocument(), b = new ForgeRoomDocument();
  a.write(project); a.undoManager.clear(); Y.applyUpdate(b.doc, Y.encodeStateAsUpdate(a.doc));
  const movedA = structuredClone(project), movedB = structuredClone(project);
  movedA.circuits.c!.parts[0]!.x = 4; movedB.circuits.c!.parts[1]!.x = 20;
  a.write(movedA, project); b.write(movedB, project);
  Y.applyUpdate(a.doc, Y.encodeStateAsUpdate(b.doc)); Y.applyUpdate(b.doc, Y.encodeStateAsUpdate(a.doc));
  expect(a.read()!.circuits.c!.parts.map(part => part.x)).toEqual([4, 20]);
  expect(b.read()).toEqual(a.read()); a.undoManager.undo();
  expect(a.read()!.circuits.c!.parts.map(part => part.x)).toEqual([0, 20]);
});
it("pins comments to parts and synchronizes resolution", () => {
  const a = new ForgeRoomDocument(), b = new ForgeRoomDocument(); a.write(project);
  a.comment({ id: "thread", circuit: "c", part: "a", author: "Teacher", text: "Try the other input", resolved: false, at: 1 });
  Y.applyUpdate(b.doc, Y.encodeStateAsUpdate(a.doc)); b.resolve("thread"); Y.applyUpdate(a.doc, Y.encodeStateAsUpdate(b.doc));
  expect(a.comments.get("thread")).toMatchObject({ part: "a", resolved: true });
});

it("ignores malformed remote field paths without changing object prototypes", () => {
  const room = new ForgeRoomDocument(); room.write(project);
  room.fields.set(JSON.stringify(["circuit", "c", "parts"]), "null");
  room.fields.set(JSON.stringify(["circuit", "__proto__", "parts", "x", "id"]), JSON.stringify("x"));
  room.fields.set(JSON.stringify(["circuit", "c", "unexpected", "x", "id"]), JSON.stringify("x"));
  room.fields.set(JSON.stringify(["circuit", "c", "parts", "__proto__", "polluted"]), "true");
  expect(room.read()!.circuits.c!.parts).toHaveLength(2);
  expect(({} as Record<string, unknown>).polluted).toBeUndefined();
});

it("ignores malformed pinned comments received from a peer", () => {
  const room = new ForgeRoomDocument();
  room.doc.getMap("forge:comments").set("bad", null);
  room.doc.getMap("forge:comments").set("oversized", { id: "x", circuit: "c", part: "a", author: "a", text: "x".repeat(2001), resolved: false, at: 1 });
  expect(room.listComments()).toEqual([]);
});
