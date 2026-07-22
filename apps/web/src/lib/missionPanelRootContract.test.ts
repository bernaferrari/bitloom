
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const panel = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");

describe("MissionPanel root attrs", () => {
  it("exposes mission id/domain without broken JSX attrs", () => {
    expect(panel).toMatch(/data-mission-panel/);
    expect(panel).toMatch(/data-mission-id=\{liveMission\(\)\.id\}/);
    expect(panel).toMatch(/data-mission-domain=\{liveMission\(\)\.domainId\}/);
    expect(panel).toMatch(/data-layout=\{props\.embedded \? "embedded" : "full"\}/);
    expect(panel).not.toMatch(/domainId\}=\{/);
    expect(panel).not.toMatch(/undefined\}=/);
  });
});
