import { describe, expect, it } from "vitest";
import { achievementCopy } from "./achievementCopy";
import { localizeCoachFace } from "./coachFaceCopy";
import { componentCopy } from "./componentCopy";
import { notTipForMission } from "./notTip";

describe("coach face, not-tip, achievement, and LED copy name Living Device", () => {
  it("teaching sentences and first-light tips keep Living Device vocabulary", () => {
    const faceEn = localizeCoachFace(
      "Forwarding is not magic — some producer→consumer gaps are structural.",
      "en",
    );
    expect(faceEn).toMatch(/Living Device/i);
    const facePt = localizeCoachFace(
      "Forwarding is not magic — some producer→consumer gaps are structural.",
      "pt-BR",
    );
    expect(facePt).toMatch(/Dispositivo Vivo/i);

    // tiny tokens stay tiny
    expect(localizeCoachFace("ok", "en")).toBe("ok");

    const tip = notTipForMission("sf.blink", "en");
    expect(tip).toBeTruthy();
    expect(tip!.place + " " + tip!.blurb).toMatch(/Living Device/i);
    const tipPt = notTipForMission("sf.blink", "pt-BR");
    expect(tipPt!.place + " " + tipPt!.blurb).toMatch(/Dispositivo Vivo/i);

    const ach = achievementCopy("first_light", "en", {
      title: "First light",
      blurb: "Clear the inverter mission.",
    });
    expect(ach.blurb).toMatch(/Living Device/i);
    const achPt = achievementCopy("first_light", "pt-BR", {
      title: "First light",
      blurb: "Clear the inverter mission.",
    });
    expect(achPt.blurb).toMatch(/Dispositivo Vivo/i);

    const led = componentCopy("C-LED", "en", { name: "LED", description: "Lamp" });
    expect(led.description).toMatch(/Living Device/i);
    const ledPt = componentCopy("C-LED", "pt-BR", { name: "LED", description: "Lamp" });
    expect(ledPt.description).toMatch(/Dispositivo Vivo/i);
  });
});
