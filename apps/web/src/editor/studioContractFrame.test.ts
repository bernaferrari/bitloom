import { describe, expect, it } from "vitest";
import {
  contractCoverBounds,
  findExistingContract,
  layerIdForComponent,
  planContractFrame,
  scopedFramedMessage,
  shouldMoveContractFrame,
} from "./studioContractFrame";

describe("studio contract frame / scoped check", () => {
  it("finds the matching contract and plans cover/move/place", () => {
    expect(
      findExistingContract(
        [{ typeId: "C-AND" }, { typeId: "C-CONTRACT", label: "sf.and", x: 0, y: 0 }],
        "C-CONTRACT",
        { id: "sf.and", title: "AND" },
      )?.label,
    ).toBe("sf.and");
    expect(contractCoverBounds([{ x: 100, y: 80 }], 64, { w: 200, h: 160 })).toEqual({
      minX: 36,
      minY: 16,
      needW: 200,
      needH: 168,
    });
    expect(shouldMoveContractFrame({ x: 50, y: 50 }, 10, 10)).toBe(true);
    expect(
      planContractFrame({
        existing: undefined,
        parts: [{ x: 100, y: 80 }],
        pad: 64,
        defaultSize: { w: 200, h: 160 },
        origin: { x: 0, y: 0 },
      }).kind,
    ).toBe("place-cover");
    expect(
      planContractFrame({
        existing: { id: "c1", x: 0, y: 0 },
        parts: [],
        pad: 64,
        defaultSize: { w: 200, h: 160 },
        origin: { x: 8, y: 8 },
      }).kind,
    ).toBe("noop");
  });

  it("wraps framed check messages and maps via layers", () => {
    expect(
      scopedFramedMessage({
        framed: true,
        ok: false,
        base: "fail",
        scopedFail: "scoped",
        clearSuffix: "clear",
        framedClear: "done",
      }),
    ).toBe("fail · scoped");
    expect(
      scopedFramedMessage({
        framed: true,
        ok: true,
        base: "",
        scopedFail: "scoped",
        clearSuffix: "clear",
        framedClear: "done",
      }),
    ).toBe("done");
    expect(layerIdForComponent("C-VIA", "L2", "L1")).toBe("L1");
    expect(layerIdForComponent("C-AND", "L2", "L1")).toBe("L2");
  });
});
