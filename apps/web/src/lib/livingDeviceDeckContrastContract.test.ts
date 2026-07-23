import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { livingDeviceGuide } from "./livingDeviceGuide";
import { demandProfile } from "./demandDial";
import { sampleLivingDevice } from "./livingDevice";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(here, "../app.css"), "utf8");

describe("Living Device Deck contrast + i18n guide", () => {
  it("empty sockets stay readable; guide copy comes from i18n; reduced motion kills cell transition", () => {
    expect(css).toMatch(/\.cs-living-cell\.is-empty/);
    expect(css).toMatch(/opacity:\s*0\.9/);
    expect(css).toMatch(/min-height:\s*5\.5rem/);
    expect(css).toMatch(/prefers-reduced-motion:[\s\S]*\.cs-living-cell/);
    const tip = livingDeviceGuide({
      locale: "en",
      living: sampleLivingDevice({
        profile: demandProfile(0),
        emitters: [{ id: "led0", typeId: "C-LED", x: 0, y: 0, nodeKey: "led0.a" }],
        values: { "led0.a": "1" },
        simRunning: true,
        cps: 10,
      }),
      demandLevel: 0,
      simRunning: true,
      missionId: "sf.blink",
      seen: new Set(),
    });
    expect(tip?.kind).toBe("first_glow");
    expect(tip?.goal).toBe(t("living.coachFirstGlowGoal", "en"));
    expect(tip?.blurb).toBe(t("living.coachFirstGlowBlurb", "en"));
    expect(t("living.stampGuideBlurb", "en")).toMatch(/Living Device|stamp/i);
    expect(t("living.raiseDemandGuideBlurb", "pt-BR")).toMatch(/Dispositivo Vivo|demanda/i);
  });
});
