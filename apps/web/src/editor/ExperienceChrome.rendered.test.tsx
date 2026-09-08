import { describe, expect, it, vi } from "vitest";
import { Route, Router } from "@solidjs/router";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { ExperienceChrome } from "./ExperienceChrome";
import { recordFirstHourEvent } from "./firstHourCampaignOwner";
import { FIRST_HOUR_CAMPAIGN_ID } from "../lib/firstHourCampaign";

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

  it("foregrounds the Classroom evidence handoff instead of campaign progress", () => {
    rendered = renderSolid(() => (
      <Router>
        <Route
          path="/"
          component={() => (
            <ExperienceChrome
              experience="classroom"
              locale="en"
              assignmentId="and-gate-v1"
              projectId="classroom-project"
            />
          )}
        />
      </Router>
    ));
    const handoff = rendered.container.querySelector<HTMLAnchorElement>(
      "[data-classroom-test-submit]",
    );
    expect(handoff?.textContent).toContain("Test & submit");
    expect(handoff?.getAttribute("href")).toContain("assignment=and-gate-v1");
    expect(rendered.container.querySelector("[data-play-campaign-progress]")).toBeNull();
    rendered.dispose();
  });

  it("keeps a generic Play project focused on its workload instead of inventing campaign progress", () => {
    rendered = renderSolid(() => <ExperienceChrome experience="play" locale="en" projectId="p1" />);
    expect(rendered.container.querySelector("[data-experience-goal]")).toBeTruthy();
    expect(rendered.container.querySelector("[data-play-campaign-progress]")).toBeNull();
    rendered.dispose();
  });

  it("shows and updates the durable Play campaign goal for a first-hour project", () => {
    localStorage.clear();
    rendered = renderSolid(() => (
      <ExperienceChrome
        experience="play"
        locale="en"
        projectId="p1"
        playCampaign={FIRST_HOUR_CAMPAIGN_ID}
      />
    ));
    expect(
      rendered.container.querySelector("[data-play-campaign-progress]")?.textContent,
    ).toContain("0/8 · Connect A to Y");
    recordFirstHourEvent(
      {
        projectId: "p1",
        experience: "play",
        campaignId: FIRST_HOUR_CAMPAIGN_ID,
        storage: localStorage,
      },
      "direct-wire",
    );
    expect(
      rendered.container.querySelector("[data-play-campaign-progress]")?.textContent,
    ).toContain("1/8 · Wire and test the inverter");
    rendered.dispose();
  });

  it("completes ownership through an explicit next-machine choice", async () => {
    localStorage.clear();
    let finishSave!: () => void;
    const pendingSave = new Promise<void>((resolve) => {
      finishSave = resolve;
    });
    const onChoose = vi
      .fn()
      .mockImplementationOnce(() => {
        throw new Error("Save failed");
      })
      .mockImplementationOnce(() => pendingSave);
    rendered = renderSolid(() => (
      <ExperienceChrome
        experience="play"
        locale="en"
        projectId="owned"
        playCampaign={FIRST_HOUR_CAMPAIGN_ID}
        onChoosePlayDirection={onChoose}
      />
    ));
    for (const event of [
      "direct-wire",
      "inversion-wired",
      "prediction-made",
      "pattern-repeated",
      "chip-made",
      "workload-run",
      "display-pressure-observed",
      "display-pressure",
    ] as const) {
      recordFirstHourEvent(
        {
          projectId: "owned",
          experience: "play",
          campaignId: FIRST_HOUR_CAMPAIGN_ID,
          storage: localStorage,
        },
        event,
      );
    }
    expect(rendered.container.querySelector("[data-play-direction-trigger]")).toBeTruthy();
    rendered.container.querySelector<HTMLButtonElement>('[data-play-direction="sound"]')?.click();
    expect(rendered.container.querySelector('[role="alert"]')?.textContent).toContain(
      "Could not start the next machine",
    );
    expect(
      rendered.container.querySelector("[data-play-campaign-progress]")?.textContent,
    ).toContain("7/8");
    rendered.container.querySelector<HTMLButtonElement>('[data-play-direction="sound"]')?.click();
    expect(
      rendered.container.querySelector<HTMLButtonElement>('[data-play-direction="sound"]')
        ?.disabled,
    ).toBe(true);
    expect(
      rendered.container.querySelector("[data-play-campaign-progress]")?.textContent,
    ).toContain("7/8");
    finishSave();
    await Promise.resolve();
    expect(onChoose).toHaveBeenCalledTimes(2);
    expect(onChoose).toHaveBeenCalledWith("sound");
    expect(
      rendered.container.querySelector("[data-play-campaign-progress]")?.textContent,
    ).toContain("8/8 · Next: Sound machine");
    rendered.dispose();
  });
});
