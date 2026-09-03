import { describe, expect, it } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { ExperienceChrome } from "./ExperienceChrome";
import { recordFirstHourEvent } from "./firstHourCampaignOwner";

describe("ExperienceChrome", () => {
  let rendered: RenderedSolid;
  it.each([
    ["play", "data-experience-goal", "data-experience-evidence"],
    ["studio", null, "data-experience-evidence"],
    ["classroom", "data-experience-evidence", "data-experience-goal"],
  ] as const)("renders the %s promise and only its foreground cue", (experience, cue, absent) => {
    rendered = renderSolid(() => <ExperienceChrome experience={experience} locale="en" />);
    expect(rendered.container.querySelector("[data-experience-chrome]")).toBeTruthy();
    if (cue) expect(rendered.container.querySelector(`[${cue}]`)).toBeTruthy();
    if (absent) expect(rendered.container.querySelector(`[${absent}]`)).toBeNull();
    rendered.dispose();
  });

  it("shows and updates the durable Play campaign goal", () => {
    localStorage.clear();
    rendered = renderSolid(() => <ExperienceChrome experience="play" locale="en" projectId="p1" />);
    expect(rendered.container.querySelector("[data-play-campaign-progress]")?.textContent).toContain(
      "0/8 · Connect A to Y",
    );
    recordFirstHourEvent({ projectId: "p1", experience: "play", storage: localStorage }, "direct-wire");
    expect(rendered.container.querySelector("[data-play-campaign-progress]")?.textContent).toContain(
      "1/8 · Add NOT and prove inversion",
    );
    rendered.dispose();
  });
});
