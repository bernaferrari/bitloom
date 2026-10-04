import {
  createCircuitDoc,
  createUndoStack,
  listComponents,
  placeComponent,
  restoreSnapshot,
  setComponentFields,
  snapshotCircuit,
  type YComponent,
} from "@signal-foundry/collab";
import { createCircuitId } from "@signal-foundry/core";
import { Show, createSignal } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { MemoryContentsEditor } from "./MemoryContentsEditor";
import { memorySpec } from "./memoryContents";
import { clearMemoryDraft } from "./memoryContentsDrafts";

let rendered: RenderedSolid | undefined;
const draftIds: string[] = [];
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
  draftIds.splice(0).forEach(clearMemoryDraft);
  vi.restoreAllMocks();
  vi.useRealTimers();
});
function component(typeId = "C-BUS8-RAM16"): YComponent {
  const id = `memory-editor-${draftIds.length}-${Math.random()}` as YComponent["id"];
  draftIds.push(id);
  return { id, typeId, x: 0, y: 0, rotation: 0, label: "Startup memory" };
}
function editor(): HTMLTextAreaElement {
  return rendered!.container.querySelector("[data-memory-editor]")!;
}
function button(name: string): HTMLButtonElement {
  return rendered!.container.querySelector(`[data-memory-${name}]`)!;
}
function edit(text: string) {
  editor().value = text;
  editor().dispatchEvent(new InputEvent("input", { bubbles: true }));
}
async function importText(text: string) {
  const input = rendered!.container.querySelector("[data-memory-file]") as HTMLInputElement;
  const file = new File([text], "contents.hex", { type: "text/plain" });
  Object.defineProperty(file, "text", { value: () => Promise.resolve(text) });
  Object.defineProperty(input, "files", { configurable: true, value: [file] });
  input.dispatchEvent(new Event("change", { bubbles: true }));
  await Promise.resolve();
  await Promise.resolve();
}

describe("memory contents editor", () => {
  it("applies one saved seed, preserves its label, and restores through undo and document reload", () => {
    const binding = createCircuitDoc(createCircuitId());
    const id = placeComponent(binding, "C-RAM8", { x: 0, y: 0 }, { label: "Startup memory" });
    const undo = createUndoStack(binding);
    const [selected, setSelected] = createSignal(listComponents(binding)[0]!);
    const onChange = vi.fn((componentId: YComponent["id"], code: string) => {
      setComponentFields(binding, componentId, { code });
      setSelected(listComponents(binding)[0]!);
    });
    rendered = renderSolid(() => (
      <MemoryContentsEditor
        locale="en"
        component={selected()}
        spec={memorySpec("C-RAM8")!}
        onChange={onChange}
      />
    ));
    expect(button("apply").disabled).toBe(true);
    edit("0: 1\n7: 1");
    editor().dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        ctrlKey: true,
        bubbles: true,
        cancelable: true,
      }),
    );
    expect(onChange).toHaveBeenCalledExactlyOnceWith(id, "10000001");
    expect(listComponents(binding)[0]).toMatchObject({ label: "Startup memory", code: "10000001" });
    expect(button("apply").disabled).toBe(true);
    expect(rendered.container.querySelector("[data-memory-status]")?.textContent).toContain(
      "Contents saved",
    );
    const reload = createCircuitDoc(binding.circuitId);
    restoreSnapshot(reload, snapshotCircuit(binding));
    expect(listComponents(reload)[0]?.code).toBe("10000001");
    undo.undo();
    setSelected(listComponents(binding)[0]!);
    expect(editor().value).toContain("0: 0");
    undo.redo();
    setSelected(listComponents(binding)[0]!);
    expect(editor().value).toContain("7: 1");
    undo.destroy();
    binding.doc.destroy();
    reload.doc.destroy();
  });

  it("reports invalid values and duplicate addresses without applying them", () => {
    const onChange = vi.fn();
    const part = component();
    rendered = renderSolid(() => (
      <MemoryContentsEditor
        locale="en"
        component={part}
        spec={memorySpec("C-BUS8-RAM16")!}
        onChange={onChange}
      />
    ));
    edit("0: 100");
    expect(editor().getAttribute("aria-invalid")).toBe("false");
    expect(rendered.container.querySelector("[data-memory-status]")?.textContent).not.toContain(
      "Line 1",
    );
    editor().dispatchEvent(new Event("blur", { bubbles: true }));
    expect(editor().getAttribute("aria-invalid")).toBe("true");
    expect(button("apply").disabled).toBe(true);
    expect(rendered.container.querySelector("[data-memory-status]")?.textContent).toContain(
      "Line 1: Data must be between 0 and FF",
    );
    edit("0: AB\n0: CD");
    expect(rendered.container.querySelector("[data-memory-status]")?.textContent).toContain(
      "Line 2: Each address must appear only once",
    );
    button("apply").click();
    expect(onChange).not.toHaveBeenCalled();
    edit("0: AB");
    expect(editor().getAttribute("aria-invalid")).toBe("false");
    expect(rendered.container.querySelector("[data-memory-status]")?.textContent).not.toContain(
      "Line 2",
    );
    button("discard").click();
    expect(editor().getAttribute("aria-invalid")).toBe("false");
    expect(editor().value).toContain("F: 00");
  });

  it("imports to a validated draft, leaves invalid files out, and exports actual hex values", async () => {
    vi.useFakeTimers();
    const createUrl = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:memory");
    const revoke = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => undefined);
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => undefined);
    const onChange = vi.fn();
    const part = component();
    rendered = renderSolid(() => (
      <MemoryContentsEditor
        locale="en"
        component={part}
        spec={memorySpec("C-BUS8-RAM16")!}
        onChange={onChange}
      />
    ));
    await importText("v2.0 raw\nAB 14*00 3C");
    expect(editor().value).toContain("0: AB");
    expect(editor().value).toContain("F: 3C");
    expect(onChange).not.toHaveBeenCalled();
    expect(rendered.container.querySelector("[data-memory-status]")?.textContent).toContain(
      "Review the values and apply",
    );
    const imported = editor().value;
    await importText("10: FF");
    expect(editor().value).toBe(imported);
    expect(rendered.container.querySelector("[data-memory-status]")?.textContent).toContain(
      "Address is outside",
    );
    button("export").click();
    const blob = createUrl.mock.calls[0]![0] as Blob;
    expect(await blob.text()).toBe("v2.0 raw\nAB 00 00 00 00 00 00 00 00 00 00 00 00 00 00 3C\n");
    expect(click).toHaveBeenCalledOnce();
    expect(revoke).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1000);
    expect(revoke).toHaveBeenCalledWith("blob:memory");
    button("apply").click();
    expect(onChange).toHaveBeenCalledWith(expect.any(String), imported);
  });

  it("retains unapplied edits across unmounts but replaces stale drafts after a saved update", () => {
    const part = component();
    const [shown, setShown] = createSignal(true);
    const [saved, setSaved] = createSignal(part);
    rendered = renderSolid(() => (
      <Show when={shown()}>
        <MemoryContentsEditor
          locale="en"
          component={saved()}
          spec={memorySpec("C-BUS8-RAM16")!}
          onChange={vi.fn()}
        />
      </Show>
    ));
    edit("0: AB");
    setShown(false);
    setShown(true);
    expect(editor().value).toBe("0: AB");
    expect(button("apply").disabled).toBe(false);
    setSaved({ ...part, code: "0: CD" });
    expect(editor().value).toContain("0: CD");
    expect(button("apply").disabled).toBe(true);
  });

  it("locks mutations while retaining accessible read and export controls", () => {
    const [locked, setLocked] = createSignal(false);
    const part = component("C-ROM4");
    const onChange = vi.fn();
    rendered = renderSolid(() => (
      <MemoryContentsEditor
        locale="pt-BR"
        component={{ ...part, locked: locked() }}
        spec={memorySpec("C-ROM4")!}
        onChange={onChange}
      />
    ));
    edit("0: 0");
    setLocked(true);
    expect(editor().readOnly).toBe(true);
    expect(button("apply").disabled).toBe(true);
    expect(button("import").disabled).toBe(true);
    expect(button("export").disabled).toBe(false);
    expect(editor().labels?.[0]?.textContent).toBe("Endereço: dado (hexadecimal)");
    expect(rendered.container.textContent).toContain("Desbloqueie o componente");
    button("apply").click();
    expect(onChange).not.toHaveBeenCalled();
  });
});
