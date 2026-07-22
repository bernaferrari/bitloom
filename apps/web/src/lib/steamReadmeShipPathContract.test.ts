import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("desktop steam README ship path", () => {
  it("points at ship-check, in-app FAQ, and human 90% gates", () => {
    const readme = readFileSync(join(root, "apps/desktop/steam/README.md"), "utf8");
    expect(readme).toMatch(/steam:ship-check/);
    expect(readme).toMatch(/SHIP_CHECKLIST/);
    expect(readme).toMatch(/data-home-support|In-app FAQ/i);
    expect(readme).toMatch(/data-settings-support|Settings/);
    expect(readme).toMatch(/STRANGER_PANEL/);
    expect(readme).toMatch(/readyForNinetyPlusClaim/);
    expect(readme).toMatch(/false/);
    expect(readme).toMatch(/appid: 0|AppID 0/i);
    expect(readme).toMatch(/SIGNING\.md|notarize/i);
    expect(readme).not.toMatch(/90%\+.*auto|auto.*90%\+/i);
  });
});
