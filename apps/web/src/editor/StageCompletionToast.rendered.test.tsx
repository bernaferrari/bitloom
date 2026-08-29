import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { StageCompletionToast } from "./StageCompletionToast";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("StageCompletionToast", () => {
  it("presents unlocks and routes support and progression", () => {
    const onOpenProgressSupport = vi.fn();
    const onStartNext = vi.fn();
    rendered = renderSolid(() => (
      <StageCompletionToast
        visible
        locale="en"
        title="Boolean foundations complete"
        unlocks={["MUX", "Decoder"]}
        nextMissionTitle="Build an ALU"
        nextBeat={{ beat: 2, beats: 4, theme: "datapath" }}
        onOpenProgressSupport={onOpenProgressSupport}
        onStartNext={onStartNext}
      />
    ));

    expect(rendered.container.querySelectorAll("[data-stage-toast-unlock]")).toHaveLength(2);
    expect(
      rendered.container
        .querySelector("[data-stage-toast-beat]")
        ?.getAttribute("data-stage-toast-beat-n"),
    ).toBe("2");
    (
      rendered.container.querySelector("[data-stage-toast-tip-support-faq]") as HTMLButtonElement
    ).click();
    (rendered.container.querySelector("[data-stage-toast-go]") as HTMLButtonElement).click();
    expect(onOpenProgressSupport).toHaveBeenCalledOnce();
    expect(onStartNext).toHaveBeenCalledOnce();
  });

  it("stays absent when another completion toast owns the canvas", () => {
    rendered = renderSolid(() => (
      <StageCompletionToast
        visible={false}
        locale="en"
        title="Complete"
        unlocks={[]}
        nextMissionTitle={null}
        nextBeat={null}
        onOpenProgressSupport={vi.fn()}
        onStartNext={vi.fn()}
      />
    ));
    expect(rendered.container.querySelector("[data-stage-toast]")).toBeNull();
  });
});
