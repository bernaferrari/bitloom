import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { AgentProposalDialog } from "./AgentProposalDialog";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("AgentProposalDialog", () => {
  it("renders a typed proposal and exposes draft and support actions", () => {
    const onDraft = vi.fn();
    const onSupport = vi.fn();
    rendered = renderSolid(() => (
      <AgentProposalDialog
        open
        locale="en"
        status="draft"
        diff={{ summary: "Add one inverter", added: [{ typeId: "C-NOT", x: 20, y: 40 }] }}
        draft={{ components: [{ typeId: "C-NOT", x: 20, y: 40 }], wires: [] }}
        log={["proposal ready"]}
        onDismiss={vi.fn()}
        onOpenSupport={onSupport}
        onDraft={onDraft}
        onAcceptAll={vi.fn()}
        onAcceptSelected={vi.fn()}
        onReject={vi.fn()}
      />
    ));

    expect(rendered.container.querySelector('[role="dialog"]')?.textContent).toContain("Add one inverter");
    (rendered.container.querySelector("[data-share-draft-ai]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-agent-panel-support-faq]") as HTMLButtonElement).click();
    expect(onDraft).toHaveBeenCalledOnce();
    expect(onSupport).toHaveBeenCalledOnce();
  });
});
