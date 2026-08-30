import { describe, expect, it } from "vitest";
import { uiText as t } from "../lib/i18n";
import {
  PATH_QUIZ_HREF,
  beatThemeBit,
  formatBeatTemplate,
  labStepPrefix,
  nextRailChromeMode,
  stageChipState,
  stageLabCoach,
  supportFaqSelector,
  labBeatChunkClasses,
  labStepClasses,
  stageChipClasses,
  coachAttrSpread,
  labBeatDoneAttr,
  labHintBeatN,
  labPathArrowGlyph,
  labPathHasChunks,
  labPathStepArrow,
  remainingBeatAttr,
  spineSupportTopic,
} from "./curriculumSpineModel";
import {
  nextLabHintTip,
  spineChromeTitle,
  spineChromeToggle,
  trackKindLabel,
} from "./curriculumSpineCopy";

describe("curriculum spine model — chrome and unlock ports", () => {
  it("toggles compact/full the way the rail button already does", () => {
    expect(nextRailChromeMode(true)).toBe("compact");
    expect(nextRailChromeMode(false)).toBe("full");
  });

  it("maps stage chips to done/now/locked from cleared vs current index", () => {
    expect(stageChipState(1, 2, 3)).toBe("done");
    expect(stageChipState(3, 2, 3)).toBe("now");
    expect(stageChipState(4, 2, 3)).toBe("locked");
    expect(stageChipState(1, 0, 99)).toBe("locked");
  });

  it("formats beat titles with the same {beat}/{beats}/{theme} contract", () => {
    expect(beatThemeBit(null)).toBe("");
    expect(beatThemeBit("cover")).toBe(" · cover");
    expect(formatBeatTemplate("Beat {beat}/{beats}{theme}", 2, 4, "encode")).toBe(
      "Beat 2/4 · encode",
    );
    expect(formatBeatTemplate(t("rail.requiredBeat", "en"), 1, 3, null)).toBe(
      t("rail.requiredBeat", "en")
        .replace("{beat}", "1")
        .replace("{beats}", "3")
        .replace("{theme}", ""),
    );
  });

  it("keeps lab-step prefixes and the path-quiz href", () => {
    expect(labStepPrefix(true, 4)).toBe("✓ ");
    expect(labStepPrefix(false, 4)).toBe("4. ");
    expect(PATH_QUIZ_HREF).toBe("/quiz?mode=path");
    expect(supportFaqSelector("progress")).toBe('[data-support-faq="progress"]');
    expect(labBeatChunkClasses(true, false)["border-emerald-500/30 bg-emerald-500/5"]).toBe(true);
    expect(labStepClasses(false, true)["border-primary/50 bg-primary/15 text-primary"]).toBe(true);
    expect(stageChipClasses("locked")["border-border/50 bg-black/20 text-muted-foreground"]).toBe(
      true,
    );
    expect(remainingBeatAttr(2)).toBe("2");
    expect(remainingBeatAttr(null)).toBeUndefined();
    expect(labBeatDoneAttr(true)).toBe("1");
    expect(labBeatDoneAttr(false)).toBe("0");
    expect(coachAttrSpread("data-seq-lab-coach")).toEqual({ "data-seq-lab-coach": "" });
  });

  it("exposes one coach port per staged lab coach banner", () => {
    expect(stageLabCoach("sequential")?.attr).toBe("data-seq-lab-coach");
    expect(stageLabCoach("boolean")?.attr).toBe("data-bool-lab-coach");
    expect(stageLabCoach("width")?.attr).toBe("data-width-lab-coach");
    expect(stageLabCoach("structure")?.attr).toBe("data-struct-lab-coach");
    expect(stageLabCoach("rv32i_build")?.attr).toBe("data-rv-lab-coach");
    expect(stageLabCoach("pipeline")?.attr).toBe("data-pipe-lab-coach");
    expect(stageLabCoach("pipeline")?.className).toContain("rose-500");
    expect(stageLabCoach("unknown")).toBeNull();
  });

  it("routes remaining/lab-path support and step arrows", () => {
    expect(spineSupportTopic()).toBe("progress");
    expect(labPathStepArrow(0, 3)).toBe(true);
    expect(labPathStepArrow(2, 3)).toBe(false);
    expect(labHintBeatN(4)).toBe("4");
    expect(labHintBeatN(undefined)).toBeUndefined();
    expect(labPathHasChunks(0)).toBe(false);
    expect(labPathHasChunks(2)).toBe(true);
    expect(labPathArrowGlyph()).toBe("→");
  });
});

describe("curriculum spine copy — titles and track tips", () => {
  it("keeps compact vs full chrome wording", () => {
    expect(spineChromeTitle(true, "en")).toBe(t("rail.curriculumSpine", "en"));
    expect(spineChromeTitle(false, "en")).toBe(t("rail.certPath", "en"));
    expect(spineChromeToggle(true, "en")).toBe(t("rail.less", "en"));
    expect(spineChromeToggle(false, "pt-BR")).toBe(t("rail.details", "pt-BR"));
  });

  it("maps mission tracks to the existing label and next-lab tip", () => {
    expect(trackKindLabel("run", "en")).toBe(t("track.run", "en"));
    expect(trackKindLabel("explain", "en")).toBe(t("track.explain", "en"));
    expect(trackKindLabel("build", "en")).toBe(t("track.build", "en"));
    expect(trackKindLabel(undefined, "en")).toBe(t("track.build", "en"));
    expect(nextLabHintTip("explain", "en")).toBe(t("spine.nextExplainTip", "en"));
    expect(nextLabHintTip("run", "en")).toBe(t("spine.nextRunTip", "en"));
    expect(nextLabHintTip("build", "en")).toBe(t("spine.nextBuildTip", "en"));
  });
});
