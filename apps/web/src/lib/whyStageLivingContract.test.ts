import { describe, expect, it } from "vitest";
import { humanizeExplainText } from "../editor/labels";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { stageCopy } from "./stageCopy";

describe("Causal explanation and curriculum stage vocabulary", () => {
  it("keeps causal names readable while curriculum stages retain their own context", () => {
    const en = humanizeExplainText("cs_ab12 drives n_zz99 high", {}, "en");
    expect(en).not.toMatch(/cs_ab12|n_zz99|Living Device/i);
    expect(en).toMatch(/part|drives|high/i);
    const pt = humanizeExplainText("cs_ab12 drives n_zz99 high", {}, "pt-BR");
    expect(pt).not.toMatch(/cs_ab12|n_zz99|Dispositivo Vivo/i);
    expect(pt).toMatch(/peça/i);

    expect(CURRICULUM_STAGES.length).toBeGreaterThanOrEqual(5);
    for (const st of CURRICULUM_STAGES) {
      const enS = stageCopy(st.id, "en", st);
      expect(enS.blurb + " " + enS.narrative, st.id).toMatch(/Living Device/i);
      const ptS = stageCopy(st.id, "pt-BR", st);
      expect(ptS.blurb + " " + ptS.narrative, st.id).toMatch(/Dispositivo Vivo/i);
    }
  });
});
