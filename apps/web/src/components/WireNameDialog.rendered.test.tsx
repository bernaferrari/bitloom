import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { WireNameDialog } from "./WireNameDialog";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("WireNameDialog", () => {
  it("focuses the current name and submits a trimmed value", async () => {
    const onSave = vi.fn();
    rendered = renderSolid(() => (
      <WireNameDialog open locale="en" initialName="data" onCancel={vi.fn()} onSave={onSave} />
    ));
    await Promise.resolve();
    const input = rendered.container.querySelector("input") as HTMLInputElement;
    expect(document.activeElement).toBe(input);
    input.value = "  address  ";
    rendered.container
      .querySelector("form")!
      .dispatchEvent(new SubmitEvent("submit", { bubbles: true, cancelable: true }));
    expect(onSave).toHaveBeenCalledWith("address");
  });

  it("cancels on Escape with localized labeling", () => {
    const onCancel = vi.fn();
    rendered = renderSolid(() => (
      <WireNameDialog open locale="pt-BR" initialName="" onCancel={onCancel} onSave={vi.fn()} />
    ));
    expect(rendered.container.querySelector("label")?.textContent).toBe("Nome da rede");
    rendered.container
      .querySelector("form")!
      .dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it("contains Tab focus and cancels from the backdrop", async () => {
    const onCancel = vi.fn();
    rendered = renderSolid(() => (
      <WireNameDialog open locale="en" initialName="" onCancel={onCancel} onSave={vi.fn()} />
    ));
    await Promise.resolve();
    const input = rendered.container.querySelector("input") as HTMLInputElement;
    const save = rendered.container.querySelector('button[type="submit"]') as HTMLButtonElement;
    save.focus();
    save.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true }),
    );
    expect(document.activeElement).toBe(input);
    input.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Tab", shiftKey: true, bubbles: true, cancelable: true }),
    );
    expect(document.activeElement).toBe(save);
    const backdrop = rendered.container.querySelector(".cs-command-backdrop") as HTMLElement;
    backdrop.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
    expect(onCancel).toHaveBeenCalledOnce();
  });
});
