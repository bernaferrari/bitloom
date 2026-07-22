
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById, buildScaffoldHint, scoreBlueprintAnswer } from "./missions";
import { recommendedPlaceType } from "./firstHour";
import { assistForScaffold } from "./scaffoldAssist";

describe("timing-delay + blueprint honesty", () => {
  it("timing-not seed is I/O only", () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const src = readFileSync(join(here, "../editor/starterSeeds.ts"), "utf8");
    const block = src.split('kind === "timing-not"')[1]?.split("if (kind ===")[0] ?? "";
    expect(block).toMatch(/C-INPUT/);
    expect(block).not.toMatch(/placeComponent\([^)]*C-NOT/);
    expect(block).not.toMatch(/addWire/);
    expect(block).toMatch(/armPlaceType/);
  });

  it("missing NOT fails timed mission coach", () => {
    const m = missionById("sf.timing-delay")!;
    expect(buildScaffoldHint(m)).toMatch(/NOT/i);
    expect(recommendedPlaceType(m, [])).toBe("C-NOT");
    const io = [
      { id: "a", typeId: "C-INPUT", x: 200, y: 220, label: "A" },
      { id: "y", typeId: "C-OUTPUT", x: 560, y: 220, label: "Y" },
    ] as never[];
    const r = checkMission(m, io, [] as never[]);
    expect(r.ok).toBe(false);
    expect(r.message || "").toMatch(/NOT/i);
  });

  it("timed scaffold allows sim (not closed-tool freeze)", () => {
    const a = assistForScaffold("timed");
    expect(a.allowSim).toBe(true);
    expect(a.liveValues).toBe(true);
    expect(a.label).toMatch(/Timed/i);
    expect(assistForScaffold("blueprint").allowSim).toBe(false);
  });

  it("or-static rejects one-word freepass", () => {
    const m = missionById("sf.or-static")!;
    expect(m.blueprint).toBeTruthy();
    const weak = scoreBlueprintAnswer("0 or 1", m.blueprint!);
    expect(weak.ok).toBe(false);
    const strong = scoreBlueprintAnswer(
      "Y is 0 only when both inputs are zero. De Morgan: OR is NOT of (NOT A AND NOT B).",
      m.blueprint!,
    );
    expect(strong.ok).toBe(true);
  });
});
