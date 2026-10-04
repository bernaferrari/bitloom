import { createSignal } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { missionById } from "../lib/missions";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { StudioRecoveryPostBoss } from "./StudioRecoveryPostBoss";

describe("StudioRecoveryPostBoss owned Score guidance", () => {
  let rendered: RenderedSolid | undefined;
  afterEach(() => rendered?.dispose());

  it("replaces repeated Score stage identity with explicit build help and Make Chip actions", () => {
    const [metadata, setMetadata] = createSignal<Readonly<Record<string, string>>>({
      experience: "play",
    });
    const onAction = vi.fn();
    const onFoldModule = vi.fn();
    rendered = renderSolid(() => (
      <StudioRecoveryPostBoss
        locale="en"
        mission={() => missionById("sf.counter4")!}
        playMetadata={metadata()}
        storedCompletedMissions={() => []}
        completedMissions={() => []}
        stuckOpen={() => false}
        clearedToast={() => null}
        coreLabPassed={() => false}
        bossPhase={() => "living"}
        actions={{ onAction, onFoldModule }}
      />
    ));
    const card = () => rendered!.container.querySelector<HTMLElement>("[data-postboss-coach]")!;
    expect(card().querySelector(".cs-toast-kicker")?.textContent).toContain("Stage 2");
    setMetadata({ experience: "play", playMachine: "score" });
    expect(card().querySelector(".cs-toast-kicker")).toBeNull();
    expect(card().querySelector(".cs-toast-title")).toBeNull();
    const helper = card().querySelector<HTMLButtonElement>("[data-postboss-cta]")!;
    expect(helper.textContent).toBe("Build helper");
    expect(helper.title).toContain("Assemble and wire an example");
    helper.click();
    expect(onAction).toHaveBeenCalledOnce();
    card().querySelector<HTMLButtonElement>("[data-score-make-chip]")!.click();
    expect(onFoldModule).toHaveBeenCalledOnce();
    setMetadata({ experience: "play" });
    expect(card().querySelector(".cs-toast-kicker")?.textContent).toContain("Stage 2");
    expect(card().querySelector(".cs-toast-title")?.textContent).toContain("Count 0→15→0");
  });
});
