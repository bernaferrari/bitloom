
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { missionCheckMessageCopy, missionCheckMessageCoverage } from "./missionCheckCopy";
import { checkMission, missionById } from "./missions";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("mission check message i18n", () => {
  it("localizes structure fails at display time; checker stays EN", () => {
    expect(missionCheckMessageCoverage().length).toBeGreaterThanOrEqual(40);
    const m = missionById("sf.blink")!;
    const r = checkMission(
      m,
      [
        { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
        { id: "y", typeId: "C-OUTPUT", x: 80, y: 0, label: "Y" },
      ] as never[],
      [] as never[],
    );
    expect(r.ok).toBe(false);
    expect(r.message).toBeTruthy();
    // EN preserved for contracts / coach matching
    expect(r.message!.toLowerCase()).toMatch(/not|place|wire|label/);
    const pt = missionCheckMessageCopy(r.message, "pt-BR");
    expect(pt.length).toBeGreaterThan(10);
    // known static map should flip language for place NOT
    const placeNot = missionCheckMessageCopy(
      "Place a NOT between A and LED Y (first light is yours to build)",
      "pt-BR",
    );
    expect(placeNot).toMatch(/Coloque|NOT|LED/);
    expect(placeNot).not.toBe(
      "Place a NOT between A and LED Y (first light is yours to build)",
    );
    expect(app).toMatch(/missionCheckMessageCopy\(/);
  });

  it("localizes dynamic budget/spine/timing fail tails", () => {
    expect(
      missionCheckMessageCopy("Holds, but over budget — gates 12>8", "pt-BR"),
    ).toMatch(/orçamento|acima/);
    expect(
      missionCheckMessageCopy(
        "Structure works but over budget — gates 9>6. Trim the bridge.",
        "pt-BR",
      ),
    ).toMatch(/Enxugue|orçamento/);
    expect(
      missionCheckMessageCopy("3/8 DC vectors pass — fix the inverter first", "pt-BR"),
    ).toMatch(/vetores DC|inversor/);
    expect(
      missionCheckMessageCopy(
        "Timed probe failed — Y 0/1 (want 1/0) delay=10/40 ps",
        "pt-BR",
      ),
    ).toMatch(/Sonda temporizada|atraso/);
    expect(
      missionCheckMessageCopy(
        "Delay felt · NOT settled in 42 ps · structure holds",
        "pt-BR",
      ),
    ).toMatch(/Atraso sentido|estabilizou/);
    expect(
      missionCheckMessageCopy(
        "Wire the datapath spine on Living Device (near block bodies): need PC→IMEM",
        "pt-BR",
      ),
    ).toMatch(/eixo|espinha|datapath/);
    // EN unchanged
    expect(
      missionCheckMessageCopy("Holds, but over budget — gates 12>8", "en"),
    ).toMatch(/Holds, but over budget/);
  });
});
