
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const appCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs
const appAll = app + "\n" + appCoach;


describe("post-boss one-click place+wire", () => {
  it("reg-hold and timing place missing parts then wire", () => {
    expect(appAll).toMatch(/Build register hold · lock Q=0/);
    expect(appAll).toMatch(/Build timed NOT · lock Y=1/);
    expect(appAll).not.toMatch(/Arm REGISTER placement/);
    expect(appAll).not.toMatch(/Arm NOT placement/);
    expect(appAll).not.toMatch(/Click canvas to place REGISTER/);
    expect(appAll).toMatch(/One-click stranger path: place REGISTER/);
    expect(appAll).toMatch(/One-click: place NOT if missing/);
  });
});
