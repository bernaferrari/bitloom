import { expect, it } from "vitest";
import { LOCALES } from "../i18n";
import { TEACH_COPY } from "../ui/teach/teachCopy";
import { CLASSROOM_COPY, classroomText } from "./classroomCopy";

it("keeps the teacher, student and grading messages complete in all six locales", () => {
  const holes = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
  for (const catalog of [TEACH_COPY, CLASSROOM_COPY]) {
    for (const [name, entry] of Object.entries(catalog)) {
      for (const { id } of LOCALES) {
        expect(entry[id], name + " " + id).toBeTruthy();
        expect(holes(entry[id]), name + " " + id).toEqual(holes(entry.en));
      }
    }
  }
  for (const { id } of LOCALES) {
    const t = classroomText(id);
    expect(t("mismatch", { label: "CO", expected: 1, actual: t("unknown") })).toContain(
      t("unknown"),
    );
    expect(t("reference", { bits: 32, exhaustiveBits: 8, sample: 64 })).not.toContain("{");
    expect(t("released", { title: "ALU {code}" })).toContain("ALU {code}");
  }
});
