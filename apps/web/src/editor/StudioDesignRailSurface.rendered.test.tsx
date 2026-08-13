import { afterEach, describe, expect, it, vi } from "vitest";
import { loadResearchProgress } from "../lib/researchTreeMulti";
import { loadUnlocks } from "../lib/unlocks";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { StudioDesignRailSurface } from "./StudioDesignRailSurface";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
  localStorage.clear();
});

describe("Studio design rail surface", () => {
  it("derives panel visibility from the active typed tab and routes the visible panel", () => {
    const onOpenSupport = vi.fn();
    rendered = renderSolid(() => (
      <StudioDesignRailSurface
        tabs={[
          { id: "research", label: "Research" },
          { id: "arch", label: "Architecture" },
        ]}
        active="research"
        focusClamped={false}
        collapseTitle="Collapse"
        collapseLabel="Collapse design rail"
        onSelect={vi.fn()}
        onCollapse={vi.fn()}
        research={{
          locale: "en",
          unlocks: loadUnlocks(),
          research: loadResearchProgress(),
          onOpenSupport,
          onCrystallize: vi.fn(),
          onResearch: vi.fn(),
        }}
        architecture={{ visible: false, props: {} as never }}
        share={{ visible: false, props: {} as never }}
        debug={{ visible: false, props: {} as never }}
        code={{ visible: false, props: {} as never }}
        properties={{ visible: false, props: {} as never }}
      />
    ));

    expect(rendered.container.querySelector("[data-research-panel]")).not.toBeNull();
    expect(rendered.container.querySelector("[data-arch-panel]")).toBeNull();
    (rendered.container.querySelector("[data-research-support-faq]") as HTMLButtonElement).click();
    expect(onOpenSupport).toHaveBeenCalledOnce();
  });
});
