import { afterEach, describe, expect, it } from "vitest";
import { Button } from "@signal-foundry/ui";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
  document.documentElement.classList.remove("dark");
});

describe("product visual system", () => {
  it("renders one vocabulary for buttons, cards, inputs, tabs, and menus", () => {
    rendered = renderSolid(() => (
      <section class="cs-panel" aria-label="Visual system example">
        <div role="tablist" class="tab-row">
          <button role="tab" aria-selected="true">
            Build
          </button>
          <button role="tab" aria-selected="false">
            Test
          </button>
        </div>
        <label>
          Project name
          <input class="mt-2 min-h-10 rounded-[var(--radius-control)] border bg-background px-3" />
        </label>
        <div role="menu" class="cs-float">
          <button role="menuitem" class="cs-btn cs-btn--ghost">
            Open
          </button>
        </div>
        <Button>Continue</Button>
        <Button variant="secondary">New project</Button>
      </section>
    ));

    const container = rendered.container;
    expect(container.querySelectorAll(".cs-btn")).toHaveLength(3);
    expect(container.querySelector(".cs-btn--primary")?.textContent).toBe("Continue");
    expect(container.querySelector(".cs-panel input")).not.toBeNull();
    expect(container.querySelector("[role='tab'][aria-selected='true']")).not.toBeNull();
    expect(container.querySelector("[role='menu'] [role='menuitem']")).not.toBeNull();
  });
});
