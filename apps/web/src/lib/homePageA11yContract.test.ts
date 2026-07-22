import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

describe("home page a11y", () => {
  it("exposes a labelled main landmark around the home shell", () => {
    const page = readFileSync(join(__dirname, "../pages/HomePage.tsx"), "utf8");
    expect(page).toMatch(/<main[\s\S]*data-home-page/);
    expect(page).toContain('aria-labelledby="home-page-title"');
    expect(page).toContain('id="home-page-title"');
    expect(page).toContain("</main>");
    expect(page).toContain('data-home-hero');
  });
});
