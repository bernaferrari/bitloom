import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("in-app supportFaq pt-BR uses Missão / Arq / área livre", () => {
  it("avoids bare Quest/Arch/sandbox leftovers", () => {
    const items = supportFaqItems("pt-BR");
    const blob = items.map((x) => `${x.q} ${x.a}`).join("\n");
    expect(blob).toMatch(/trava\/softlock|Teste a estrutura|Preveja|Início|Ajustes/i);
    expect(blob).not.toMatch(/\bQuest\b/);
    expect(blob).not.toMatch(/\bArch\b/);
    expect(blob).not.toMatch(/\bsandbox\b/i);
    expect(blob).not.toMatch(/\bCore lab\b/);
    const soft = items.find((x) => x.id === "softlock")!;
    expect(soft.a).toMatch(/Missão|placa inicial/i);
    const end = items.find((x) => x.id === "emptyEndgame")!;
    expect(end.a).toMatch(/área livre|Arq/i);
    const en = supportFaqItems("en");
    expect(en.map((x) => x.a).join(" ")).toMatch(/Quest|Settings|sandbox/i);
  });
});
