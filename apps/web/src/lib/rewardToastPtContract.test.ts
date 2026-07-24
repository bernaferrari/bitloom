import { describe, expect, it } from "vitest";
import { missionCopy } from "./missionCopy";

describe("mission unlock rewards PT calm", () => {
  it("avoids bare EN unlock loanwords on stranger-visible rewards", () => {
    const samples: Array<[string, string, RegExp]> = [
      ["sf.mux21", "Datapath select unlocked", /caminho de dados|seletor/i],
      ["sf.branch-pc", "Branch PC unlocked", /pr[oó]x\.-pc|branch/i],
      ["sf.alu-bit", "ALU slice unlocked", /fatia|alu/i],
      ["sf.cmp-eq", "Comparator unlocked", /comparador/i],
      ["sf.dec24", "Decoder unlocked", /decodificador/i],
      ["sf.edge-rise", "Edge detector unlocked", /detector de borda/i],
      ["sf.traffic", "Traffic phases unlocked", /sem[aá]foro|fases|tr[aá]fego|traffic/i],
      ["sf.fsm-door", "State is necessary", /estado é necessário|estado e necessario/i],
      ["sf.setup-live", "Capture window felt", /janela de captura|sentida/i],
      ["sf.meta-sync", "Synchronizer intuition unlocked", /sincronizador|intui/i],
      ["sf.rom-lut", "ROM literacy unlocked", /rom|letramento/i],
      ["sf.x86-micro", "x86 decode humility", /humildade|decode x86|x86/i],
      ["sf.pri-enc", "Priority unlocked", /prioridade/i],
      ["sf.shift-reg", "Shift chain unlocked", /deslocamento|cadeia/i],
      ["sf.timing-delay", "Delay intuition unlocked", /atraso|intui/i],
    ];
    for (const [id, en, re] of samples) {
      const r = missionCopy(id, "pt-BR", {
        title: "t",
        desire: "d",
        goal: "g",
        blurb: "b",
        reward: en,
      }).reward!;
      expect(r, id).toMatch(re);
      expect(r, id).not.toMatch(/\bunlocked\b/i);
      expect(r, id).not.toMatch(/bordaor/i);
      expect(r, id).not.toMatch(/^State is necessary$/i);
      expect(r, id).not.toMatch(/^Capture window felt$/i);
      expect(r, id).not.toMatch(/literacy unlocked|intuition desbloqueado|slice desbloqueado/i);
    }
  });
});
