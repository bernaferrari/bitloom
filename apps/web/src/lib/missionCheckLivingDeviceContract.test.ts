import { describe, expect, it } from "vitest";
import { missionCheckMessageCopy } from "./missionCheckCopy";
import { checkMission, missionById } from "./missions";

describe("mission structure checks name Living Device", () => {
  it("first-light / AND / half-add / register tips point at Living Device fabric", () => {
    const blink = checkMission(
      missionById("sf.blink")!,
      [
        { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
        { id: "y", typeId: "C-OUTPUT", x: 80, y: 0, label: "Y" },
      ] as never[],
      [] as never[],
    ).message;
    const and = checkMission(
      missionById("sf.and")!,
      [
        { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
        { id: "b", typeId: "C-INPUT", x: 0, y: 40, label: "B" },
        { id: "y", typeId: "C-OUTPUT", x: 80, y: 0, label: "Y" },
      ] as never[],
      [] as never[],
    ).message;
    const half = checkMission(
      missionById("sf.half-add")!,
      [
        { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
        { id: "b", typeId: "C-INPUT", x: 0, y: 40, label: "B" },
        { id: "s", typeId: "C-OUTPUT", x: 80, y: 0, label: "Sum" },
        { id: "c", typeId: "C-OUTPUT", x: 80, y: 40, label: "Carry" },
      ] as never[],
      [] as never[],
    ).message;
    const reg = checkMission(
      missionById("sf.reg-hold")!,
      [
        { id: "d", typeId: "C-INPUT", x: 0, y: 0, label: "D" },
        { id: "c", typeId: "C-INPUT", x: 0, y: 40, label: "CLK" },
        { id: "q", typeId: "C-OUTPUT", x: 80, y: 0, label: "Q" },
      ] as never[],
      [] as never[],
    ).message;

    expect(and).toMatch(/Living Device/i);
    expect(half).toMatch(/Living Device/i);
    expect(reg).toMatch(/Living Device/i);
    expect(blink).toMatch(/Living Device/i);

    for (const msg of [and, half, reg, blink]) {
      const pt = missionCheckMessageCopy(msg!, "pt-BR");
      expect(pt, msg).toMatch(/Coloque|precisa|ligue|MUX|registrador|AND|NOT|XOR/i);
      expect(pt, msg).not.toMatch(/^Place /);
      expect(pt, msg).not.toMatch(/^Half-adder needs/);
    }

    expect(missionCheckMessageCopy(and!, "en")).toMatch(/AND|Gates|wire/i);
  });
});
