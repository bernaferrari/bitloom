import { afterEach, describe, expect, it, vi } from "vitest";
import { MISSIONS } from "../lib/missions";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { MissionPredLite } from "./MissionPredLite";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("MissionPredLite", () => {
  it("keeps the compact living coach actionable", () => {
    const onPredChange = vi.fn();
    const onLock = vi.fn();
    const mission = MISSIONS.find(({ id }) => id === "sf.factory-crossroads")!;
    rendered = renderSolid(() => (
      <MissionPredLite
        locale="en"
        mission={mission}
        predLocal={{ Y: "1" }}
        prediction={null}
        canLock
        locked={false}
        showFull={false}
        showLite
        showLocked={false}
        showFillHint={false}
        onPredChange={onPredChange}
        onLock={onLock}
      />
    ));

    const compact = rendered.container.querySelector("[data-pred-coach-lite]");
    expect(compact?.querySelector('[data-pred-out="Y"]')).not.toBeNull();
    (compact?.querySelector("[data-pred-lock]") as HTMLButtonElement).click();
    expect(onLock).toHaveBeenCalledWith({ Y: "1" });
  });
});
