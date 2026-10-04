import { createSignal } from "solid-js";
import { afterEach, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { InspectorTabBar } from "./InspectorTabBar";

let rendered: RenderedSolid | undefined;
afterEach(() => rendered?.dispose());

it("keeps editing tabs visible and opens specialist tools on demand", () => {
  const [active, setActive] = createSignal("props");
  rendered = renderSolid(() => (
    <InspectorTabBar
      tabs={[
        { id: "props", label: "Design" },
        { id: "code", label: "Code" },
        { id: "debug", label: "Debug" },
        { id: "arch", label: "Examples" },
      ]}
      active={active()}
      focusClamped={false}
      collapseTitle="Collapse"
      collapseLabel="Collapse inspector"
      onSelect={setActive}
      onCollapse={vi.fn()}
    />
  ));
  expect(
    [...rendered.container.querySelectorAll('[role="tab"]')].map((el) => el.textContent),
  ).toEqual(["Design", "Code"]);
  const tools = rendered.container.querySelector("select")!;
  tools.value = "debug";
  tools.dispatchEvent(new Event("change", { bubbles: true }));
  expect(active()).toBe("debug");
  const design = rendered.container.querySelector<HTMLButtonElement>('[role="tab"]')!;
  expect(design.tabIndex).toBe(0);
  design.click();
  expect(active()).toBe("props");
  expect(tools.value).toBe("");
});
