import { createSignal } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { BoardDecisionOverlays } from "./BoardDecisionOverlays";
import { CanvasCollaborationOverlay } from "./CanvasCollaborationOverlay";
import { InspectorTabBar } from "./InspectorTabBar";
import {
  PostBossCoachCard,
  postBossCoachStage,
  shouldShowPostBossCoach,
} from "./PostBossCoachCard";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("studio shell surfaces", () => {
  it("routes board decision actions", () => {
    const onContinuePath = vi.fn();
    const onOpenSupport = vi.fn();
    rendered = renderSolid(() => (
      <BoardDecisionOverlays
        wall={null}
        path={{
          kicker: "Complete",
          title: "Choose",
          description: "Paths",
          goal: "Pick",
          blurb: "Specialize",
          tipSupport: "Why",
          continueLabel: "Continue",
          allPathsLabel: "All paths",
          support: "Help",
        }}
        tip={null}
        onStamp={vi.fn()}
        onChain={vi.fn()}
        onContinuePath={onContinuePath}
        onShowPaths={vi.fn()}
        onOpenSupport={onOpenSupport}
      />
    ));
    (rendered.container.querySelector("[data-path-continue]") as HTMLButtonElement).click();
    (
      rendered.container.querySelector("[data-path-choice-support-faq]") as HTMLButtonElement
    ).click();
    expect(onContinuePath).toHaveBeenCalledOnce();
    expect(onOpenSupport).toHaveBeenCalledWith("pathChoice");
  });

  it("routes inspector tabs and collapse", () => {
    const onSelect = vi.fn();
    const onCollapse = vi.fn();
    rendered = renderSolid(() => (
      <InspectorTabBar
        tabs={[
          { id: "mission", label: "Quest" },
          { id: "props", label: "Design" },
        ]}
        active="mission"
        focusClamped={false}
        collapseTitle="Collapse"
        collapseLabel="Collapse inspector"
        onSelect={onSelect}
        onCollapse={onCollapse}
      />
    ));
    (rendered.container.querySelector("[role=tab]") as HTMLButtonElement).click();
    const tools = rendered.container.querySelector<HTMLSelectElement>(".cs-inspector-tools")!;
    tools.value = "mission";
    tools.dispatchEvent(new Event("change", { bubbles: true }));
    (
      rendered.container.querySelector("[aria-label='Collapse inspector']") as HTMLButtonElement
    ).click();
    expect(onSelect).toHaveBeenCalledWith("props");
    expect(onSelect).toHaveBeenCalledWith("mission");
    expect(onCollapse).toHaveBeenCalledOnce();
  });

  it("keeps one inspector tab tabbable and activates tabs from the keyboard", () => {
    const [active, setActive] = createSignal<"mission" | "props" | "code">("mission");
    rendered = renderSolid(() => (
      <InspectorTabBar
        tabs={[
          { id: "mission", label: "Quest" },
          { id: "props", label: "Design" },
          { id: "code", label: "Code" },
        ]}
        active={active()}
        focusClamped={false}
        collapseTitle="Collapse"
        collapseLabel="Collapse inspector"
        onSelect={setActive}
        onCollapse={vi.fn()}
      />
    ));

    const tabs = [...rendered.container.querySelectorAll<HTMLButtonElement>("[role=tab]")];
    expect(tabs.map((tab) => tab.tabIndex)).toEqual([0, -1]);
    expect(tabs[0]?.hasAttribute("aria-controls")).toBe(false);

    tabs[0]?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    expect(active()).toBe("code");
    expect(document.activeElement).toBe(tabs[1]);
    expect(tabs.map((tab) => tab.tabIndex)).toEqual([-1, 0]);

    tabs[1]?.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
    expect(active()).toBe("props");
    expect(document.activeElement).toBe(tabs[0]);

    tabs[0]?.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
    expect(active()).toBe("code");
    expect(document.activeElement).toBe(tabs[1]);
    const tools = rendered.container.querySelector<HTMLSelectElement>(".cs-inspector-tools")!;
    tools.value = "mission";
    tools.dispatchEvent(new Event("change", { bubbles: true }));
    expect(active()).toBe("mission");
    expect(tools.value).toBe("mission");
    expect(tabs.map((tab) => tab.tabIndex)).toEqual([0, -1]);
    expect(tabs.every((tab) => tab.getAttribute("aria-selected") === "false")).toBe(true);
  });

  it("renders collaboration state and opens a thread", () => {
    const onOpenThread = vi.fn();
    rendered = renderSolid(() => (
      <CanvasCollaborationOverlay
        peers={[{ id: 1, name: "Ada", color: "#fff", tool: "wire", left: "10px", top: "20px" }]}
        threads={[{ id: "thread", label: "Comment", replyCount: 2, left: "20px", top: "30px" }]}
        onOpenThread={onOpenThread}
      />
    ));
    expect(rendered.container.textContent).toContain("Ada");
    (rendered.container.querySelector("[aria-label=Comment]") as HTMLButtonElement).click();
    expect(onOpenThread).toHaveBeenCalledWith("thread");
  });

  it("characterizes post-boss visibility and action", () => {
    const onAction = vi.fn();
    expect(shouldShowPostBossCoach("sf.rv32i-sum", new Set(), false, true)).toBe(false);
    expect(postBossCoachStage("sf.pipe-hazard")).toBe(6);
    rendered = renderSolid(() => (
      <PostBossCoachCard
        visible
        kicker="Stage 6"
        title="Pipeline"
        action="Build"
        onAction={onAction}
      />
    ));
    const action = rendered.container.querySelector("[data-postboss-cta]") as HTMLButtonElement;
    expect(action.classList.contains("cs-btn--secondary")).toBe(true);
    action.click();
    expect(onAction).toHaveBeenCalledOnce();
  });
});
