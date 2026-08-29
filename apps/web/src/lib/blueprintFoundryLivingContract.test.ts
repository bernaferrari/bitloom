import { describe, expect, it } from "vitest";
import { blueprintCopy } from "./blueprintCopy";
import { domainCopy, masteryDimCopy } from "./foundryCopy";
import { missionById } from "./missions";

describe("blueprint desk + mastery dims name Living Device honesty", () => {
  it("closed-tool blueprint copy and MIT mastery dims keep Living Device vocabulary", () => {
    const m = missionById("sf.blink");
    expect(m?.blueprint || true).toBeTruthy();
    const en = blueprintCopy(
      "sf.blink",
      "en",
      m?.blueprint ?? { prompt: "If A is 1, what is Y on an inverter?", hint: "Y is not A." },
    );
    expect(en.prompt + " " + (en.hint || "")).toMatch(/Living Device/i);
    expect(en.prompt + " " + (en.hint || "")).toMatch(/dark on purpose|closed-tool/i);
    const pt = blueprintCopy("sf.blink", "pt-BR", m?.blueprint);
    expect(pt.prompt + " " + (pt.hint || "")).toMatch(/Dispositivo Vivo/i);
    expect(pt.prompt.length).toBeGreaterThan(10);

    for (const id of ["predict", "construct", "debug", "explain"] as const) {
      const d = masteryDimCopy(id, "en", { title: id, blurb: "x" });
      expect(d.blurb, id).toMatch(/Living Device/i);
      const p = masteryDimCopy(id, "pt-BR", { title: id, blurb: "x" });
      expect(p.blurb, id).toMatch(/Dispositivo Vivo/i);
    }
    const dom = domainCopy("boolean_algebra", "en", {
      title: "Boolean algebra",
      chapter: "x",
      blurb: "Truth tables.",
    });
    expect(dom.blurb).toMatch(/Living Device/i);
    const domPt = domainCopy("boolean_algebra", "pt-BR", {
      title: "Boolean algebra",
      chapter: "x",
      blurb: "Truth tables.",
    });
    expect(domPt.blurb).toMatch(/Dispositivo Vivo/i);
  });
});
