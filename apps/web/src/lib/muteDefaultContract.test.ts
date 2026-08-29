import { describe, expect, it } from "vitest";
import { defaultMuteSimSound } from "./muteDefault";

describe("Deck mute default", () => {
  it("respects explicit mute on/off and defaults on for Deck when unset", () => {
    expect(
      defaultMuteSimSound(
        () => "1",
        () => false,
      ),
    ).toBe(true);
    expect(
      defaultMuteSimSound(
        () => "0",
        () => true,
      ),
    ).toBe(false);
    expect(
      defaultMuteSimSound(
        () => null,
        () => true,
      ),
    ).toBe(true);
    expect(
      defaultMuteSimSound(
        () => null,
        () => false,
      ),
    ).toBe(false);
  });
});
