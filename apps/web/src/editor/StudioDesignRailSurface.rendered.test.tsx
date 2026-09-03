import { afterEach, describe, expect, it, vi } from "vitest";
import { createSignal } from "solid-js";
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
        architecture={{} as never}
        share={{} as never}
        debug={{} as never}
        code={{} as never}
        properties={{} as never}
      />
    ));

    expect(rendered.container.querySelector("[data-research-panel]")).not.toBeNull();
    expect(rendered.container.querySelector("[data-arch-panel]")).toBeNull();
    (rendered.container.querySelector("[data-research-support-faq]") as HTMLButtonElement).click();
    expect(onOpenSupport).toHaveBeenCalledOnce();
  });

  it("reacts when the owning editor selects the mission tab", () => {
    const [active, setActive] = createSignal<"mission" | "research">("research");
    rendered = renderSolid(() => (
      <StudioDesignRailSurface
        tabs={[
          { id: "mission", label: "Quest" },
          { id: "research", label: "Research" },
        ]}
        active={active()}
        focusClamped={false}
        collapseTitle="Collapse"
        collapseLabel="Collapse design rail"
        onSelect={setActive}
        onCollapse={vi.fn()}
        beforePanels={<div data-mission-slot>Mission</div>}
        research={{
          locale: "en",
          unlocks: loadUnlocks(),
          research: loadResearchProgress(),
          onOpenSupport: vi.fn(),
          onCrystallize: vi.fn(),
          onResearch: vi.fn(),
        }}
        architecture={{} as never}
        share={{} as never}
        debug={{} as never}
        code={{} as never}
        properties={{} as never}
      />
    ));

    expect(
      rendered.container.querySelector('[role="tab"][aria-selected="true"]')?.textContent,
    ).toBe("Research");
    expect(rendered.container.querySelector("[data-research-panel]")).not.toBeNull();

    setActive("mission");

    expect(
      rendered.container.querySelector('[role="tab"][aria-selected="true"]')?.textContent,
    ).toBe("Quest");
    expect(rendered.container.querySelector("[data-research-panel]")).toBeNull();
    expect(rendered.container.querySelector("[data-mission-slot]")).not.toBeNull();
  });
});
