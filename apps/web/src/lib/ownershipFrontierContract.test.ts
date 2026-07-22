import { describe, expect, it } from "vitest";
import {
  defaultOwnership,
  ownershipFrontier,
  advanceModule,
  POCKET_MODULES,
} from "./ownership";

describe("ownership frontier", () => {
  it("starts fully borrowed/observed bucket", () => {
    const f = ownershipFrontier(defaultOwnership());
    expect(f.total).toBe(POCKET_MODULES.length);
    expect(f.owned).toBe(0);
    expect(f.borrowed).toBe(POCKET_MODULES.length);
  });

  it("authored modules count as owned", () => {
    let s = defaultOwnership();
    s = advanceModule(s, "alu_bit", "authored");
    const f = ownershipFrontier(s);
    expect(f.owned).toBe(1);
    expect(f.borrowed).toBeLessThan(POCKET_MODULES.length);
  });
});
