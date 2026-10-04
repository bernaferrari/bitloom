import { afterEach, expect, it, vi } from "vitest";
import { createSignal } from "solid-js";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { missionById, type Mission } from "../lib/missions";
import { MissionPanelCapsuleList } from "./MissionPanelCapsuleList";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

it("keeps a single search match actionable even during the first lesson", () => {
  const match = missionById("sf.and")!;
  const [results, setResults] = createSignal<Mission[]>([match]);
  const onSelect = vi.fn();
  rendered = renderSolid(() => (
    <MissionPanelCapsuleList
      locale="en"
      mission={missionById("sf.blink")!}
      searchActive
      check={null}
      pct={0}
      failCoach=""
      readiness={null}
      frontier={null}
      completed={new Set()}
      primaryCoachOwns
      capsules={results()}
      onSelect={onSelect}
    />
  ));
  const button = rendered.container.querySelector<HTMLButtonElement>("[data-capsule-list] button")!;
  expect(button).not.toBeNull();
  button.click();
  expect(onSelect).toHaveBeenCalledWith(match);
  setResults([]);
  expect(rendered.container.querySelector("[data-capsule-list] button")).toBeNull();
  expect(rendered.container.querySelector("[data-lab-empty]")?.getAttribute("role")).toBe("status");
});
