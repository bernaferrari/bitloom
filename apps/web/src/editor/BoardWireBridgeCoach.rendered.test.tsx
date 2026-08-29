import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { BoardWireBridgeCoach } from "./BoardWireBridgeCoach";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("BoardWireBridgeCoach", () => {
  it("exposes the executable bridge action and support path", () => {
    const onRun = vi.fn();
    const onOpenSupport = vi.fn();
    rendered = renderSolid(() => (
      <BoardWireBridgeCoach
        locale="en"
        missionId="sf.and"
        scaffold="living"
        kind={null}
        bossStatic={false}
        cmosOpen={false}
        visible
        tip={{ missionId: "sf.and", goal: "Build AND", place: "Wire inputs" }}
        onRun={onRun}
        onOpenSupport={onOpenSupport}
      />
    ));
    expect(rendered.container.querySelector("[data-wire-bridge-tip]")).not.toBeNull();
    (rendered.container.querySelector("[data-wire-bridge]") as HTMLButtonElement).click();
    (
      rendered.container.querySelector("[data-wire-bridge-support-faq]") as HTMLButtonElement
    ).click();
    expect(onRun).toHaveBeenCalledOnce();
    expect(onOpenSupport).toHaveBeenCalledOnce();
  });
});
