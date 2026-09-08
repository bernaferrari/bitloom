import { afterEach, describe, expect, it, vi } from "vitest";
import { createSignal } from "solid-js";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { missionById } from "../lib/missions";
import type { MissionPanelCheck } from "./missionPanelTypes";
import { MissionPredLocked } from "./MissionPredLocked";
let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});
describe("saved prediction feedback", () => {
  it("reveals measured comparison after checking without marking an untested guess correct", () => {
    const mission = missionById("sf.blink")!;
    const [check, setCheck] = createSignal<MissionPanelCheck | null>(null);
    rendered = renderSolid(() => (
      <MissionPredLocked
        locale="en"
        mission={mission}
        predLocal={{ Y: "0" }}
        canLock
        locked
        showLocked
        showFull={false}
        showLite={false}
        showFillHint={false}
        onPredChange={vi.fn()}
        onLock={vi.fn()}
        check={check()}
      />
    ));
    expect(rendered.container.querySelector("[data-pred-review]")).toBeNull();
    expect(rendered.container.textContent).toContain("Prediction saved");
    const first = mission.rows[0]!;
    setCheck({
      passed: 2,
      total: 2,
      ok: true,
      rows: [{ in: first.in, expected: first.out, actual: { Y: "1" } }],
    });
    expect(
      rendered.container
        .querySelector("[data-pred-review-state]")
        ?.getAttribute("data-pred-review-state"),
    ).toBe("revised");
    expect(rendered.container.querySelector("[data-pred-observed]")?.textContent).toBe("1");
    expect(rendered.container.querySelector("[data-pred-review-feedback]")?.textContent).toContain(
      "does not block a working circuit",
    );
    setCheck({
      passed: 0,
      total: 2,
      ok: false,
      rows: [{ in: first.in, expected: first.out, actual: { Y: "0" } }],
    });
    expect(
      rendered.container
        .querySelector("[data-pred-review-state]")
        ?.getAttribute("data-pred-review-state"),
    ).toBe("circuit");
    expect(rendered.container.querySelector("[data-pred-review-feedback]")?.textContent).toContain(
      "change the circuit",
    );
  });
});
