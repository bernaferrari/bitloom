import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("root README Steam + MIT honesty", () => {
  it("surfaces ship-check, support FAQ, floors, and refuses automated 90%+ claims", () => {
    const readme = readFileSync(join(root, "README.md"), "utf8");
    expect(readme).toMatch(/steam:ship-check/);
    expect(readme).toMatch(/SHIP_CHECKLIST/);
    expect(readme).toMatch(/90%\+/);
    expect(readme).toMatch(/not claimable|not claimable from automation|AppID/i);
    expect(readme).toMatch(/STRANGER_PANEL|stranger/i);
    expect(readme).toMatch(/38\/38|locale/);
    expect(readme).toMatch(/SUPPORT_FAQ|Support FAQ/);
    expect(readme).toMatch(/In-app|in-app|collapsed|Show answers/i);
    expect(readme).toMatch(/#support/);
    expect(readme).toMatch(/294\+|stranger-quality/);
    expect(readme).toMatch(/838\+|gate1:smoke/);
    expect(readme).toMatch(/apps\/desktop\/steam\/README/);
    const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
    expect(pkg.scripts?.["steam:ship-check"]).toMatch(/gate1-smoke/);
  });
});
