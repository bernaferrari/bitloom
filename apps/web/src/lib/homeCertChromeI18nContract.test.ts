import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("home Learn optional Classroom chrome i18n", () => {
  it("localizes the shared-artifact copy", () => {
    const keys = [
      "learn.optionalClassroom",
      "learn.classroomTitle",
      "learn.classroomSummary",
      "learn.classroomAction",
      "learn.classroomMeta",
      "learn.sharedArtifact",
      "learn.sharedArtifactSummary",
      "learn.playAction",
      "learn.playMeta",
      "learn.studioAction",
      "learn.studioMeta",
    ] as const;

    for (const key of keys) {
      expect(t(key, "pt-BR")).not.toBe(t(key, "en"));
      expect(t(key, "pt-BR").length).toBeGreaterThan(2);
    }
  });

  it("keeps the Classroom action primary and alternatives explicit", () => {
    expect(t("learn.classroomAction", "en")).toMatch(/intro assignment/i);
    expect(t("learn.playAction", "en")).toMatch(/Play/i);
    expect(t("learn.studioAction", "en")).toMatch(/Studio/i);
    expect(t("learn.classroomSummary", "en")).toMatch(/same artifact/i);
    expect(t("learn.classroomSummary", "pt-BR")).toMatch(/mesmo artefato/i);
  });
});
