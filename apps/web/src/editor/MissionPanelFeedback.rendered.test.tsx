import { afterEach, expect, it, vi } from "vitest";
import { createSignal } from "solid-js";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { missionById } from "../lib/missions";
import { MissionPanelTruthBlock } from "./MissionPanelTruthBlock";
import { MissionPanelFooter } from "./MissionPanelFooter";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

it("shows repair guidance only for failures and announces measured progress", () => {
  const [ok, setOk] = createSignal(false);
  rendered = renderSolid(() => (
    <MissionPanelTruthBlock
      locale="en"
      mission={missionById("sf.blink")!}
      check={{ ok: ok(), passed: ok() ? 2 : 1, total: 2 }}
      pct={ok() ? 100 : 50}
      failCoach={ok() ? "" : "Check the output wire"}
      readiness={null}
      frontier={null}
      completed={new Set()}
      primaryCoachOwns={false}
      capsules={[]}
    />
  ));
  expect(rendered.container.querySelector("[data-mission-fail-rebuild]")).not.toBeNull();
  const progress = rendered.container.querySelector('[role="progressbar"]')!;
  expect(progress.getAttribute("aria-valuenow")).toBe("1");
  expect(progress.getAttribute("aria-valuemax")).toBe("2");
  setOk(true);
  expect(rendered.container.querySelector("[data-mission-fail-rebuild]")).toBeNull();
  expect(rendered.container.querySelector("[data-fail-coach]")).toBeNull();
  expect(progress.getAttribute("aria-valuenow")).toBe("2");
});

it("does not invite learners to a next lesson without a continuation action", () => {
  const onCheck = vi.fn();
  rendered = renderSolid(() => (
    <MissionPanelFooter
      locale="en"
      isBlueprint={false}
      checkDisabled={false}
      checkOk
      completed
      onCheck={onCheck}
    />
  ));
  const buttons = rendered.container.querySelectorAll("button");
  expect(buttons).toHaveLength(1);
  buttons[0]!.click();
  expect(onCheck).toHaveBeenCalledOnce();
});
