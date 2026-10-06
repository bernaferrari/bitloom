import { describe, expect, it, vi } from "vitest";
import { Route, Router } from "@solidjs/router";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { ExperienceChrome } from "./ExperienceChrome";
import { recordFirstHourEvent } from "./firstHourCampaignOwner";
import { FIRST_HOUR_CAMPAIGN_ID, loadFirstHourCampaign } from "../lib/firstHourCampaign";
import { createEmptyProject } from "@signal-foundry/project-model";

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

  it("replaces the intro campaign with the chosen machine's actual stage", () => {
    const project = createEmptyProject({ name: "My score" });
    const circuitId = project.circuits[0]!.id;
    project.metadata = {
      experience: "play",
      playCampaign: FIRST_HOUR_CAMPAIGN_ID,
      playMachine: "score",
      playDirection: "visual",
      playDirectionCircuitId: circuitId,
      [`playMission:${circuitId}`]: "sf.counter4",
    };
    rendered = renderSolid(() => (
      <ExperienceChrome
        experience="play"
        locale="en"
        project={project}
        projectId={project.id}
        circuitId={circuitId}
        playCampaign={FIRST_HOUR_CAMPAIGN_ID}
      />
    ));
    expect(rendered.container.querySelector("[data-play-machine-progress]")?.textContent).toContain(
      "1/3 · Build the counter",
    );
    expect(rendered.container.querySelector("[data-play-campaign-progress]")).toBeNull();
    expect(rendered.container.querySelector("[data-play-direction-chooser]")).toBeNull();
    expect(rendered.container.querySelector("[data-experience-goal]")).toBeNull();
    rendered.dispose();
  });

  it("keeps the chosen machine journey when a player inspects a custom chip sheet", () => {
    const project = createEmptyProject({ name: "My score" });
    const circuitId = project.circuits[0]!.id;
    project.metadata = {
      experience: "play",
      playCampaign: FIRST_HOUR_CAMPAIGN_ID,
      playMachine: "score",
      playDirection: "visual",
      playDirectionCircuitId: circuitId,
      [`playMission:${circuitId}`]: "sf.counter4",
    };
    rendered = renderSolid(() => (
      <ExperienceChrome
        experience="play"
        locale="en"
        project={project}
        projectId={project.id}
        circuitId="custom-chip-sheet"
        playCampaign={FIRST_HOUR_CAMPAIGN_ID}
      />
    ));
    expect(rendered.container.querySelector("[data-play-machine-progress]")?.textContent).toContain(
      "1/3 · Build the counter",
    );
    expect(rendered.container.querySelector("[data-play-campaign-progress]")).toBeNull();
    expect(rendered.container.querySelector('[aria-current="step"]')).toBeNull();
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

  it("makes display pressure reachable from the goal without granting progress for opening it", () => {
    localStorage.clear();
    const openDemand = vi.fn();
    rendered = renderSolid(() => (
      <ExperienceChrome
        experience="play"
        locale="en"
        projectId="demand-goal"
        playCampaign={FIRST_HOUR_CAMPAIGN_ID}
        onOpenPlayDemand={openDemand}
      />
    ));
    const recorder = {
      projectId: "demand-goal",
      experience: "play" as const,
      campaignId: FIRST_HOUR_CAMPAIGN_ID,
      storage: localStorage,
    };
    expect(rendered.container.querySelector("[data-play-campaign-action]")).toBeNull();
    for (const event of [
      "direct-wire",
      "inversion-wired",
      "prediction-made",
      "pattern-repeated",
      "chip-made",
      "workload-run",
    ] as const) {
      recordFirstHourEvent(recorder, event);
    }
    const action = rendered.container.querySelector<HTMLButtonElement>(
      '[data-play-campaign-action="display-pressure"]',
    );
    expect(action?.textContent).toContain("6/8 · Raise display demand");
    action?.click();
    expect(openDemand).toHaveBeenCalledOnce();
    expect(action?.textContent).toContain("6/8 · Raise display demand");
    recordFirstHourEvent(recorder, "display-pressure-observed");
    expect(rendered.container.querySelector("[data-play-campaign-action]")).toBeTruthy();
    recordFirstHourEvent(recorder, "display-pressure");
    expect(rendered.container.querySelector("[data-play-campaign-action]")).toBeNull();
    expect(
      rendered.container.querySelector("[data-play-campaign-progress]")?.textContent,
    ).toContain("7/8");
    rendered.dispose();
  });

  it("routes the current workload goal separately from pressure without advancing its record", () => {
    localStorage.clear();
    const openWorkload = vi.fn(),
      openDemand = vi.fn();
    const recorder = {
      projectId: "workload-goal",
      experience: "play" as const,
      campaignId: FIRST_HOUR_CAMPAIGN_ID,
      storage: localStorage,
    };
    rendered = renderSolid(() => (
      <ExperienceChrome
        experience="play"
        locale="en"
        projectId={recorder.projectId}
        playCampaign={FIRST_HOUR_CAMPAIGN_ID}
        onOpenPlayWorkload={openWorkload}
        onOpenPlayDemand={openDemand}
      />
    ));
    for (const event of [
      "direct-wire",
      "inversion-wired",
      "prediction-made",
      "pattern-repeated",
      "chip-made",
    ] as const)
      recordFirstHourEvent(recorder, event);
    const before = loadFirstHourCampaign(recorder.projectId, localStorage);
    const workload = rendered.container.querySelector<HTMLButtonElement>(
      '[data-play-campaign-action="display-workload"]',
    )!;
    expect(workload.textContent).toContain("5/8 · Run a real display workload");
    workload.click();
    expect(openWorkload).toHaveBeenCalledOnce();
    expect(openDemand).not.toHaveBeenCalled();
    expect(loadFirstHourCampaign(recorder.projectId, localStorage)).toEqual(before);

    recordFirstHourEvent(recorder, "workload-run");
    const pressure = rendered.container.querySelector<HTMLButtonElement>(
      '[data-play-campaign-action="display-pressure"]',
    )!;
    pressure.click();
    expect(openDemand).toHaveBeenCalledOnce();
    expect(openWorkload).toHaveBeenCalledOnce();
    expect(loadFirstHourCampaign(recorder.projectId, localStorage).current).toBe(
      "display-pressure",
    );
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
