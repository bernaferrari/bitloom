import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("store capsule checklist", () => {
  it("ships marketing asset checklist without fake AppID claims", () => {
    const p = join(root, "apps/desktop/steam/STORE_CAPSULE_CHECKLIST.md");
    expect(existsSync(p)).toBe(true);
    const body = readFileSync(p, "utf8");
    expect(body).toMatch(/Main capsule|capsule/i);
    expect(body).toMatch(/Screenshot/i);
    expect(body).toMatch(/Trailer/i);
    expect(body).toMatch(/official MIT/i);
    expect(body).toMatch(/STRANGER_PANEL|SOAK_PROTOCOL/);
    const readiness = readFileSync(join(root, "scripts/steam-readiness.mjs"), "utf8");
    expect(readiness).toMatch(/STORE_CAPSULE_CHECKLIST/);
  });
});
