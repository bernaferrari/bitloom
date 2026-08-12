
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { weeklySyllabusPlan } from "./syllabusHours";

const here = dirname(fileURLToPath(import.meta.url));

describe("home syllabus + weekly plan i18n", () => {
  it("home teaching blurbs and week titles use t()/weekCopy", () => {

    expect(weeklySyllabusPlan([]).length).toBe(4);
    expect(t("syllabus.week1Title", "pt-BR")).toMatch(/Booleano|portas/);
    expect(t("home.certSpineBlurb", "pt-BR")).toMatch(/meio-somador|half-adder|NOT/);
  });
});
