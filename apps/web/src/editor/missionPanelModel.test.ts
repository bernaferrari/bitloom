import { describe, expect, it } from "vitest";
import { uiText as t } from "../lib/i18n";
import {
  canLockPrediction,
  certCountLabel,
  distinctMasteryBarPct,
  fillFirstRowPrediction,
  filterMissionList,
  firstStimulusPairs,
  isBlueprintMission,
  lockedPredValue,
  missionBeatLabel,
  predictionCoachKind,
  predSuggestionsFor,
  resolveLiveMission,
  resolvePredictionLocked,
  scaffoldBadgeLabel,
  showAssessmentPanel,
  showNextAction,
  skillsLine,
  staticResultLabel,
  truthProgressLabel,
  truthTablePercent,
  visibleCapsuleList,
  completedIdSet,
  distinctMasteryLine,
  ownedBorrowedLine,
  panelLayout,
  pickEffectiveCheck,
  certCompletedIds,
  unlockedForSearch,
  showPredLocked,
  showFillHint,
  checkDisabled,
  safeScaffoldHint,
  missionCopyFallback,
  blueprintScoreCard,
  applyCheckGate,
} from "./missionPanelModel";
import { shouldResetPredDesk } from "./missionPanelState";

const blink = {
  id: "sf.blink",
  scaffold: "living" as const,
  kind: "commission",
  requirePrediction: true,
  outputs: ["Y"],
  rows: [{ in: { A: "0" }, out: { Y: "1" } }],
};

const staticCert = {
  id: "sf.or-static",
  scaffold: "blueprint" as const,
  kind: "static_cert",
  requirePrediction: false,
  outputs: [],
  rows: [],
};

describe("missionPanelModel", () => {
  it("classifies blueprint desks", () => {
    expect(isBlueprintMission(blink, false)).toBe(false);
    expect(isBlueprintMission(blink, true)).toBe(true);
    expect(isBlueprintMission(staticCert, false)).toBe(true);
    expect(isBlueprintMission({ ...blink, kind: "static_cert" }, false)).toBe(true);
  });

  it("picks full vs lite prediction coach", () => {
    expect(
      predictionCoachKind(blink, { locked: false, blueprint: false, primaryCoachOwns: false }),
    ).toBe("full");
    expect(
      predictionCoachKind(blink, { locked: false, blueprint: false, primaryCoachOwns: true }),
    ).toBe("lite");
    expect(
      predictionCoachKind(blink, { locked: true, blueprint: false, primaryCoachOwns: false }),
    ).toBe("none");
    expect(
      predictionCoachKind(blink, { locked: false, blueprint: true, primaryCoachOwns: false }),
    ).toBe("none");
    expect(
      predictionCoachKind(staticCert, { locked: false, blueprint: false, primaryCoachOwns: false }),
    ).toBe("none");
  });

  it("locks prediction only when every output is 0/1", () => {
    expect(canLockPrediction(["Y"], {})).toBe(false);
    expect(canLockPrediction(["Y"], { Y: "1" })).toBe(true);
    expect(canLockPrediction(["Sum", "Carry"], { Sum: "0" })).toBe(false);
    expect(canLockPrediction(["Sum", "Carry"], { Sum: "0", Carry: "1" })).toBe(true);
    expect(canLockPrediction([], {})).toBe(false);
  });

  it("computes truth-table percent", () => {
    expect(truthTablePercent(null)).toBe(0);
    expect(truthTablePercent({ passed: 0, total: 0 })).toBe(0);
    expect(truthTablePercent({ passed: 3, total: 4 })).toBe(75);
  });

  it("filters the lab list by unlock, completion, current, and query", () => {
    const missions = [
      { id: "sf.blink", title: "First light" },
      { id: "sf.and", title: "AND gate" },
      { id: "sf.mux21", title: "Mux" },
    ];
    expect(
      filterMissionList({
        missions,
        query: "",
        unlocked: new Set(["sf.blink"]),
        completed: new Set(["sf.and"]),
        currentId: "sf.mux21",
      }).map((m) => m.id),
    ).toEqual(["sf.blink", "sf.and", "sf.mux21"]);
    expect(
      filterMissionList({
        missions,
        query: "and",
        unlocked: new Set(["sf.blink", "sf.and", "sf.mux21"]),
        completed: new Set(),
        currentId: "sf.blink",
      }).map((m) => m.id),
    ).toEqual(["sf.and"]);
  });

  it("caps the capsule rail when a primary coach owns the desk", () => {
    const missions = [
      { id: "sf.blink" },
      { id: "sf.and" },
      { id: "sf.mux21" },
      { id: "sf.half-add" },
      { id: "sf.full-add" },
    ];
    expect(
      visibleCapsuleList({
        missions,
        primaryCoachOwns: true,
        currentId: "sf.and",
        completed: new Set(["sf.blink", "sf.mux21", "sf.half-add", "sf.full-add"]),
      }).map((m) => m.id),
    ).toEqual(["sf.blink", "sf.and", "sf.mux21", "sf.half-add"]);
    expect(
      visibleCapsuleList({
        missions,
        primaryCoachOwns: false,
        currentId: "sf.and",
        completed: new Set(),
      }),
    ).toEqual(missions);
  });

  it("finds lessons by their displayed localized titles without requiring accents", () => {
    const missions = [
      { id: "sf.blink", title: "First light" },
      { id: "sf.and", title: "Both together" },
    ];
    expect(
      filterMissionList({
        missions,
        query: "inversao",
        unlocked: new Set(missions.map((mission) => mission.id)),
        completed: new Set(),
        currentId: "sf.blink",
        title: (mission) => (mission.id === "sf.blink" ? "Inversão" : "Ambos juntos"),
      }).map((mission) => mission.id),
    ).toEqual(["sf.blink"]);
  });

  it("fills the first truth-table row into the prediction draft", () => {
    expect(fillFirstRowPrediction(blink, {})).toEqual({ Y: "1" });
    expect(fillFirstRowPrediction({ ...blink, rows: [] }, { Y: "0" })).toEqual({ Y: "0" });
  });

  it("exposes prediction suggestions for the living first-hour desks", () => {
    expect(predSuggestionsFor("sf.blink", ["Y"])?.ok).toEqual({ Y: "1" });
    expect(predSuggestionsFor("sf.half-add", ["Sum", "Carry"])?.ok).toEqual({
      Sum: "0",
      Carry: "0",
    });
    expect(predSuggestionsFor("sf.blink", ["Q"])).toBeNull();
    expect(predSuggestionsFor("sf.unknown", ["Y"])).toBeNull();
  });

  it("formats scaffold, cert, beat, stimulus, and static-result copy", () => {
    expect(scaffoldBadgeLabel("living", "en")).toBe(t("mission.scaffoldLiving", "en"));
    expect(scaffoldBadgeLabel("blueprint", "en")).toBe(t("mission.scaffoldBlueprint", "en"));
    expect(scaffoldBadgeLabel("predict", "en")).toBe("predict");
    expect(certCountLabel(2, 8, "en")).toBe(
      t("mission.certCount", "en").replace("{done}", "2").replace("{total}", "8"),
    );
    expect(missionBeatLabel(1, 3, "cover", "en")).toBe(
      t("mission.labBeat", "en")
        .replace("{beat}", "1")
        .replace("{beats}", "3")
        .replace("{theme}", " · cover"),
    );
    expect(firstStimulusPairs(["A", "B"], { A: "0" })).toEqual([
      { key: "A", value: "0" },
      { key: "B", value: "?" },
    ]);
    expect(lockedPredValue("Y", { Y: "1" }, { Y: "0" })).toBe("1");
    expect(lockedPredValue("Y", {}, { Y: "0" })).toBe("0");
    expect(lockedPredValue("Y", {}, null)).toBe("?");
    expect(distinctMasteryBarPct(1, 4)).toBe(25);
    expect(staticResultLabel(true, 80, "en")).toBe(
      t("mission.staticPass", "en").replace("{score}", "80"),
    );
    expect(staticResultLabel(false, 20, "en")).toBe(
      t("mission.staticNotYet", "en").replace("{score}", "20"),
    );
  });

  it("resolves prediction lock from document, global, gate, prop, and session", () => {
    expect(resolvePredictionLocked({ gateLocked: false })).toBe(false);
    expect(resolvePredictionLocked({ documentLocked: true, gateLocked: false })).toBe(true);
    expect(resolvePredictionLocked({ globalLocked: true, gateLocked: false })).toBe(true);
    expect(resolvePredictionLocked({ gateLocked: true })).toBe(true);
    expect(resolvePredictionLocked({ gateLocked: false, propLocked: true })).toBe(true);
    expect(
      resolvePredictionLocked({
        gateLocked: false,
        requirePrediction: true,
        sessionLocked: true,
      }),
    ).toBe(true);
  });

  it("resolves live mission, completed set, check pick, and rail copy", () => {
    const missions = [{ id: "sf.and" }, { id: "sf.blink" }];
    expect(resolveLiveMission("sf.and", missions, missions[1]!)).toEqual(missions[0]);
    expect(resolveLiveMission("missing", missions, missions[1]!)).toEqual(missions[1]);
    expect([...completedIdSet(["a"], ["b"])]).toEqual(["a"]);
    expect([...completedIdSet([], ["b"])]).toEqual(["b"]);
    expect(pickEffectiveCheck(null, undefined, { ok: true })).toEqual({ ok: true });
    expect(panelLayout(true)).toBe("embedded");
    expect(panelLayout(false)).toBe("full");
    expect(showAssessmentPanel("assessment", "sf.x")).toBe(true);
    expect(showAssessmentPanel("living", "path-quiz")).toBe(true);
    expect(showAssessmentPanel("living", "sf.and")).toBe(false);
    expect(showNextAction(true, false, false)).toBe(true);
    expect(showNextAction(false, false, false)).toBe(false);
    expect(truthProgressLabel(3, 4, 75)).toBe("3/4 · 75%");
    expect(skillsLine(2, 5, "en")).toBe(
      t("mission.skillsLine", "en").replace("{ready}", "2").replace("{total}", "5"),
    );
    expect(ownedBorrowedLine(1, 4, 2, "en")).toBe(
      t("mission.ownedBorrowed", "en")
        .replace("{owned}", "1")
        .replace("{total}", "4")
        .replace("{borrowed}", "2"),
    );
    expect(distinctMasteryLine(1, 3, "en")).toBe(
      t("mission.distinctMasteryLine", "en").replace("{done}", "1").replace("{total}", "3"),
    );
  });

  it("resolves cert ids, search unlock, and presentation flags", () => {
    expect(certCompletedIds(["a"], ["b"], ["c"])).toEqual(["a"]);
    expect(certCompletedIds([], ["b"], ["c"])).toEqual(["b"]);
    expect(certCompletedIds([], undefined, ["c"])).toEqual(["c"]);
    expect(
      unlockedForSearch("", new Set(["sf.blink"]), (ids) => new Set([...ids, "sf.and"])),
    ).toEqual(new Set(["sf.blink", "sf.and"]));
    expect(
      unlockedForSearch("and", new Set(["sf.blink"]), (ids) => new Set([...ids, "sf.and"])),
    ).toEqual(new Set(["sf.blink"]));
    expect(showPredLocked({ locked: true, requirePrediction: true, blueprint: false })).toBe(true);
    expect(showPredLocked({ locked: true, requirePrediction: true, blueprint: true })).toBe(false);
    expect(showFillHint({ ok: false })).toBe(true);
    expect(showFillHint({ ok: true })).toBe(false);
    expect(checkDisabled(true, false)).toBe(true);
    expect(checkDisabled(true, true)).toBe(false);
    expect(safeScaffoldHint(() => "hint")).toBe("hint");
    expect(
      safeScaffoldHint(() => {
        throw new Error("x");
      }),
    ).toBe("");
    expect(missionCopyFallback({ title: "T", goal: "G", blurb: "B" })).toEqual({
      title: "T",
      goal: "G",
      blurb: "B",
    });
    expect(missionCopyFallback({ title: "T", desire: "D", goal: "G", blurb: "B" }).desire).toBe(
      "D",
    );
    expect(blueprintScoreCard({ ok: true, score: 1 })).toEqual({ ok: true, hits: [], score: 1 });
    const gated: { ok?: boolean }[] = [];
    applyCheckGate({ ok: true }, (next) => gated.push(next));
    applyCheckGate(undefined, (next) => gated.push(next));
    expect(gated).toEqual([{ ok: true }]);
    expect(shouldResetPredDesk("", "sf.and")).toBe(true);
    expect(shouldResetPredDesk("sf.and", "sf.and")).toBe(false);
    expect(shouldResetPredDesk("sf.and", "sf.blink")).toBe(true);
  });
});
