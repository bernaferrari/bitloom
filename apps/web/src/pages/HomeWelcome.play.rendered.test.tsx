import { afterEach, describe, expect, it } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { HomeWelcome } from "./HomeWelcome";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("HomeWelcome Play launch", () => {
  it("shows concrete machine actions instead of course language", async () => {
    rendered = renderSolid(() => (
      <HomeWelcome
        open
        locale="en"
        inertTarget={() => null}
        restoreFocus={() => null}
        onDismiss={() => undefined}
        onStartPlay={() => undefined}
        onOpenSupport={() => undefined}
      />
    ));
    await Promise.resolve();
    await Promise.resolve();
    const copy = document.body.textContent ?? "";
    expect(copy).toContain("Connect the switch");
    expect(copy).toContain("Predict the light");
    expect(copy).toContain("Run the machine");
    expect(copy).not.toMatch(/certification|lesson|curriculum|Gate-1|MIT loop/i);
    expect(document.querySelector("[data-welcome-tip-goal]")?.textContent).not.toMatch(/NOT/i);
    expect(document.querySelector("[data-welcome-tip-blurb]")?.textContent).not.toMatch(/NOT/i);
    expect(document.querySelector(".cs-welcome-gate")).toBeNull();
  });
});
