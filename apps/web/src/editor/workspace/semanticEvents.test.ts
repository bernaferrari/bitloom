import { describe, expect, it, vi } from "vitest";
import {
  CONNECT_PINS_EVENT,
  INSERT_COMPONENT_EVENT,
  PLACE_COMPONENT_EVENT,
} from "./semanticCommands";
import { createSemanticEventHandlers } from "./semanticEvents";

describe("createSemanticEventHandlers", () => {
  it("accepts typed place and insert requests while rejecting malformed payloads", () => {
    const actions = { place: vi.fn(), connect: vi.fn(), insert: vi.fn() };
    const handlers = createSemanticEventHandlers(actions);
    handlers[PLACE_COMPONENT_EVENT](
      new CustomEvent(PLACE_COMPONENT_EVENT, {
        detail: { typeId: "C-AND", position: { x: 20, y: 40 } },
      }),
    );
    handlers[PLACE_COMPONENT_EVENT](
      new CustomEvent(PLACE_COMPONENT_EVENT, {
        detail: { typeId: "C-AND", position: { x: Number.NaN, y: 40 } },
      }),
    );
    handlers[INSERT_COMPONENT_EVENT](
      new CustomEvent(INSERT_COMPONENT_EVENT, { detail: { typeId: "C-NOT" } }),
    );
    handlers[INSERT_COMPONENT_EVENT](
      new CustomEvent(INSERT_COMPONENT_EVENT, { detail: { typeId: 42 } }),
    );
    expect(actions.place).toHaveBeenCalledWith({ typeId: "C-AND", position: { x: 20, y: 40 } });
    expect(actions.place).toHaveBeenCalledOnce();
    expect(actions.insert).toHaveBeenCalledWith("C-NOT");
    expect(actions.insert).toHaveBeenCalledOnce();
  });

  it("normalizes endpoint indexes and pin ids for semantic connections", () => {
    const actions = { place: vi.fn(), connect: vi.fn(), insert: vi.fn() };
    const handlers = createSemanticEventHandlers(actions);
    handlers[CONNECT_PINS_EVENT](
      new CustomEvent(CONNECT_PINS_EVENT, {
        detail: {
          from: { componentIndex: 0, pinId: "out" },
          to: { componentIndex: 1, pinId: "in" },
        },
      }),
    );
    handlers[CONNECT_PINS_EVENT](
      new CustomEvent(CONNECT_PINS_EVENT, {
        detail: {
          from: { componentIndex: -1, pinId: "out" },
          to: { componentIndex: 1, pinId: "in" },
        },
      }),
    );
    expect(actions.connect).toHaveBeenCalledWith({
      from: { componentIndex: 0, pinId: "out" },
      to: { componentIndex: 1, pinId: "in" },
    });
    expect(actions.connect).toHaveBeenCalledOnce();
  });
});
