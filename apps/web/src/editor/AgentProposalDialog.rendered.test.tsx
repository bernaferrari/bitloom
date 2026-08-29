import { createSignal } from "solid-js";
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

    expect(rendered.container.querySelector('[role="dialog"]')?.textContent).toContain(
      "Add one inverter",
    );
    (rendered.container.querySelector("[data-share-draft-ai]") as HTMLButtonElement).click();
    (
      rendered.container.querySelector("[data-agent-panel-support-faq]") as HTMLButtonElement
    ).click();
    expect(onDraft).toHaveBeenCalledOnce();
    expect(onSupport).toHaveBeenCalledOnce();
  });

  it("owns modal focus and restores the invoking control after Escape", async () => {
    const [open, setOpen] = createSignal(false);
    const onDismiss = vi.fn(() => setOpen(false));
    rendered = renderSolid(() => (
      <>
        <button type="button" data-agent-trigger onClick={() => setOpen(true)}>
          Open assistant
        </button>
        <AgentProposalDialog
          open={open()}
          locale="en"
          status="idle"
          diff={null}
          draft={null}
          log={[]}
          onDismiss={onDismiss}
          onOpenSupport={vi.fn()}
          onDraft={vi.fn()}
          onAcceptAll={vi.fn()}
          onAcceptSelected={vi.fn()}
          onReject={vi.fn()}
        />
      </>
    ));
    const trigger = rendered.container.querySelector("[data-agent-trigger]") as HTMLButtonElement;
    trigger.focus();
    trigger.click();
    await Promise.resolve();

    const dialog = rendered.container.querySelector('[role="dialog"]') as HTMLElement;
    const draft = rendered.container.querySelector("[data-share-draft-ai]") as HTMLButtonElement;
    const close = rendered.container.querySelector("[data-agent-close]") as HTMLButtonElement;
    const first = dialog.querySelector<HTMLElement>("button")!;
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(document.activeElement).toBe(draft);
    close.focus();
    close.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
    expect(document.activeElement).toBe(first);

    dialog.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await Promise.resolve();
    expect(onDismiss).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(trigger);
  });
});
