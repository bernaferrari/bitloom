import { describe, expect, it } from "vitest";
import { uiText as t } from "../lib/i18n";
import {
  applyMissionBoardSeed,
  armRecommendedOrEditCode,
  firstOpenElective,
  missionGlossarySource,
} from "./studioBoardActions";

describe("studio Living Device actions", () => {
  it("arms a recommended part before falling back to code", () => {
    const events: string[] = [];
    expect(
      armRecommendedOrEditCode({
        recommended: "C-AND",
        choosePlaceType: (typeId) => events.push(typeId),
        setStatus: (message) => events.push(message),
        locale: "en",
        findCode: () => ({ id: "code" }),
        editCode: (id) => events.push(`edit:${id}`),
      }),
    ).toBe(true);
    expect(events[0]).toBe("C-AND");
    expect(events[1]).toContain("AND");
  });

  it("edits the first code block when no part is recommended", () => {
    const events: string[] = [];
    expect(
      armRecommendedOrEditCode({
        recommended: null,
        choosePlaceType: () => events.push("place"),
        setStatus: () => undefined,
        locale: "en",
        findCode: () => ({ id: "code-1" }),
        editCode: (id) => events.push(id),
      }),
    ).toBe(true);
    expect(events).toEqual(["code-1"]);
  });

  it("applies a forced seed and reports failure when both attempts throw", () => {
    const events: string[] = [];
    applyMissionBoardSeed({
      mission: { id: "sf.and" } as never,
      seed: () => {
        throw new Error("no");
      },
      setStatus: (message) => events.push(message),
      locale: "en",
    });
    expect(events).toEqual([t("status.seedApplyFailed", "en")]);
  });

  it("joins glossary copy and picks the first open elective", () => {
    expect(
      missionGlossarySource(
        { id: "sf.and", hint: "wire A" },
        { title: "AND", blurb: "both", goal: "light", desire: "prove" },
      ),
    ).toContain("wire A");
    expect(firstOpenElective([{ id: "sf.and" }, { id: "sf.ring3" }], ["sf.and"])).toBe("sf.ring3");
  });
});
