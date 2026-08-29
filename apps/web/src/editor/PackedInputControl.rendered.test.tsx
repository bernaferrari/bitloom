import { createPackedLogicValue } from "@signal-foundry/core";
import { createSignal } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { PackedInputControl } from "./PackedInputControl";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("PackedInputControl", () => {
  it("commits valid hex on Enter and keeps invalid overflow visible", () => {
    const onChange = vi.fn();
    rendered = renderSolid(() => (
      <PackedInputControl
        locale="en"
        value={createPackedLogicValue([..."00000000"] as never)}
        onChange={onChange}
      />
    ));
    const input = rendered.container.querySelector("input") as HTMLInputElement;
    input.value = "0xA5";
    input.dispatchEvent(new InputEvent("input", { bubbles: true }));
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect(onChange).toHaveBeenCalledWith({ width: 8, bits: [..."10100101"] });
    expect(input.value).toBe("0xA5");

    input.value = "256";
    input.dispatchEvent(new InputEvent("input", { bubbles: true }));
    input.dispatchEvent(new Event("blur", { bubbles: true }));
    expect(rendered.container.querySelector('[role="alert"]')?.textContent).toContain(
      "does not fit",
    );
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("accepts an external value change while focused without a stale blur commit", () => {
    const onChange = vi.fn();
    const [value, setValue] = createSignal(createPackedLogicValue([..."10100101"] as never));
    rendered = renderSolid(() => (
      <PackedInputControl locale="en" value={value()} onChange={onChange} />
    ));
    const input = rendered.container.querySelector("input") as HTMLInputElement;
    input.focus();

    setValue(createPackedLogicValue([..."10100110"] as never));
    expect(input.value).toBe("0xA6");
    input.dispatchEvent(new Event("blur", { bubbles: true }));
    expect(onChange).not.toHaveBeenCalled();
  });
});
