import { describe, expect, it } from "vitest";
import { readUiScale, UI_SCALE_KEY } from "./uiScale";

describe("deck UI scale first-run default", () => {
  it("defaults uiScale to 130 on Deck when unset", () => {
    expect(UI_SCALE_KEY).toBe("circuit-studio.uiScale");
    expect(readUiScale(() => null, true)).toBe("130");
    expect(readUiScale(() => null, false)).toBe("100");
  });
});
