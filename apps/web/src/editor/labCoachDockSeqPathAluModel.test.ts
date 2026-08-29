import { describe, expect, it } from "vitest";
import {
  dockAluIoBind,
  dockPathRunBind,
  dockSeqMemBind,
  dockShared,
  type DockPanelBind,
} from "./labCoachDockSeqPathAluModel";

function stubBind(): DockPanelBind {
  const s = {
    labCoachTab: () => "mutex",
    mutexLamps: "lamps",
    setMutexLamps: "setLamps",
    nandA: "nandA",
    setNandA: "setNandA",
    npcTaken: "npcTaken",
    setNpcPc: "setNpcPc",
  } as never;
  const n = {
    mutexSnap: "mutexSnap",
    nandSnap: "nandSnap",
    npcSnap: "npcSnap",
  } as never;
  return {
    s,
    n,
    locale: () => "en" as const,
    faceLiving: (x) => x,
    status: () => {},
    missionId: "m1",
  };
}

describe("lab coach dock seq/path/alu leftovers", () => {
  it("binds shared chrome and panel-specific snaps/setters", () => {
    const p = stubBind();
    expect(dockShared(p)).toMatchObject({ tab: "mutex", locale: "en" });
    expect(dockSeqMemBind(p)).toMatchObject({
      missionId: "m1",
      mutexSnap: "mutexSnap",
      mutexLamps: "lamps",
    });
    expect(dockPathRunBind(p)).toMatchObject({ nandSnap: "nandSnap", nandA: "nandA" });
    expect(dockAluIoBind(p)).toMatchObject({ npcSnap: "npcSnap", npcTaken: "npcTaken" });
  });
});
