import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import {
  CLASSROOM_ALLOWED_COMPONENTS_META_KEY,
  EXPERIENCES,
  encodeClassroomAllowedComponents,
  experienceById,
  experienceFromMetadata,
  filterPaletteGroupsForWorkspace,
  workloadSliceFromMetadata,
  workspacePolicyFor,
  workspacePolicyFromMetadata,
} from "./experience";

describe("experience boundary", () => {
  it("keeps Play, Studio, and Classroom presentation policies distinct", () => {
    expect(workspacePolicyFor(experienceById("play")).foreground).toBe("goal-workload");
    expect(workspacePolicyFor(experienceById("play")).showHdlTools).toBe(false);
    expect(workspacePolicyFor(experienceById("studio")).foreground).toBe("engineering");
    expect(workspacePolicyFor(experienceById("studio")).showHdlTools).toBe(true);
    expect(workspacePolicyFor(experienceById("classroom")).foreground).toBe("tests-evidence");
    expect(workspacePolicyFor(experienceById("classroom")).allowedComponentTypes).toEqual([]);
  });

  it("defines distinct promises over shared capabilities", () => {
    expect(EXPERIENCES.map((experience) => experience.id)).toEqual(["play", "studio", "classroom"]);
    expect(new Set(EXPERIENCES.map((experience) => experience.promiseKey)).size).toBe(3);
    expect(experienceById("classroom").capabilities.assessment).toBe(true);
    expect(experienceById("play").capabilities.assessment).toBe(false);
  });

  it("keeps malformed or absent experience state in unrestricted Studio", () => {
    expect(experienceById(undefined).id).toBe("studio");
    expect(experienceById("legacy").id).toBe("studio");
  });

  it("round-trips the typed marker through project metadata", () => {
    expect(experienceFromMetadata({}).id).toBe("studio");
    const metadata = { experience: "studio" };
    expect(experienceFromMetadata(metadata).id).toBe("studio");
  });

  it("opts transactions into Play while preserving the legacy default", () => {
    expect(workloadSliceFromMetadata(undefined)).toBe("legacy");
    expect(workloadSliceFromMetadata({})).toBe("legacy");
    expect(workloadSliceFromMetadata({ experience: "legacy" })).toBe("legacy");
    expect(workloadSliceFromMetadata({ experience: "studio" })).toBe("legacy");
    expect(workloadSliceFromMetadata({ experience: "classroom" })).toBe("legacy");
  });

  it("derives Classroom palette constraints from each assignment project", () => {
    const groups = [
      { id: "io", items: [{ typeId: "C-INPUT" }, { typeId: "C-OUTPUT" }] },
      { id: "gates", items: [{ typeId: "C-NOT" }, { typeId: "C-AND" }] },
    ];
    const metadataFor = (allowed: readonly string[]) => ({
      experience: "classroom",
      [CLASSROOM_ALLOWED_COMPONENTS_META_KEY]: encodeClassroomAllowedComponents(allowed),
    });

    expect(
      filterPaletteGroupsForWorkspace(groups, metadataFor(["C-INPUT", "C-NOT"])).flatMap((group) =>
        group.items.map((item) => item.typeId),
      ),
    ).toEqual(["C-INPUT", "C-NOT"]);
    expect(
      filterPaletteGroupsForWorkspace(groups, metadataFor(["C-OUTPUT", "C-AND"])).flatMap((group) =>
        group.items.map((item) => item.typeId),
      ),
    ).toEqual(["C-OUTPUT", "C-AND"]);
  });

  it("fails closed when Classroom constraint metadata is missing or malformed", () => {
    expect(workspacePolicyFromMetadata({ experience: "classroom" }).allowedComponentTypes).toEqual(
      [],
    );
    expect(
      workspacePolicyFromMetadata({
        experience: "classroom",
        [CLASSROOM_ALLOWED_COMPONENTS_META_KEY]: "not-json",
      }).allowedComponentTypes,
    ).toEqual([]);
  });

  it("renders localized presentation keys", () => {
    expect(t(EXPERIENCES[0]!.labelKey, "pt-BR")).toBe("Jogar");
    expect(t(EXPERIENCES[2]!.promiseKey, "pt-BR")).toMatch(/Aprenda/);
  });
});
