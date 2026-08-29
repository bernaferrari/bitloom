import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { glossaryEntryCopy, GLOSSARY } from "./glossary";

describe("syllabus leftovers + glossary lookup name Living Device", () => {
  it("remaining syllabus chrome and glossary defs point at Living Device", () => {
    for (const k of [
      "syllabus.certLine",
      "syllabus.pathHours",
      "syllabus.pathTrack",
      "syllabus.week1Title",
      "syllabus.week4Title",
      "syllabus.pathNamed",
    ] as const) {
      expect(t(k, "en"), k).toMatch(/Living Device/i);
      expect(t(k, "pt-BR"), k).toMatch(/Dispositivo Vivo/i);
    }

    expect(Object.keys(GLOSSARY).length).toBeGreaterThan(20);
    for (const term of [
      "mux",
      "setup time",
      "hold time",
      "hazard",
      "forwarding",
      "critical path",
    ]) {
      const en = glossaryEntryCopy(term, "en");
      expect(en, term).toBeTruthy();
      expect(en!.def + " " + (en!.example || ""), term).toMatch(/Living Device/i);
      const pt = glossaryEntryCopy(term, "pt-BR");
      expect(pt!.def + " " + (pt!.example || ""), term).toMatch(/Dispositivo Vivo/i);
    }
  });
});
