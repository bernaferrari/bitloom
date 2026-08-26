import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { weeklySyllabusPlan } from "./syllabusHours";

describe("home syllabus + weekly plan i18n", () => {
  it("home teaching blurbs and week titles use t()/weekCopy", () => {
    expect(weeklySyllabusPlan([]).length).toBe(4);
    expect(t("syllabus.week1Title", "pt-BR")).toMatch(/Booleano|portas/);
    expect(t("home.certSpineBlurb", "pt-BR")).toMatch(/meio-somador|half-adder|NOT/);
  });
});
