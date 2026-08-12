import { describe, expect, it } from "vitest";
import { bindStudioEvents } from "./eventBindings";

describe("canvas lifecycle boundary", () => {
  it("uses the shared event disposer contract for mount teardown", () => {
    const target = {
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    };
    const dispose = bindStudioEvents(target, { resize: () => undefined });
    expect(() => dispose()).not.toThrow();
    expect(() => dispose()).not.toThrow();
  });
});
