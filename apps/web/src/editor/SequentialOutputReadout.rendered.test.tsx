import { createSignal } from "solid-js";
import { afterEach, describe, expect, it } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { SequentialOutputReadout } from "./SequentialOutputReadout";
let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});
describe("measured sequential output", () => {
  it("orders bits by significance and updates only from supplied values", () => {
    const [values, setValues] = createSignal({ Q0: "1", Q2: "1", Q1: "0", Q3: "1", CLK: "0" });
    rendered = renderSolid(() => <SequentialOutputReadout values={values()} />);
    expect(rendered.container.querySelector("[data-sequential-output-bits]")?.textContent).toBe(
      "1101",
    );
    expect(rendered.container.querySelector("[data-sequential-output-decimal]")?.textContent).toBe(
      "13",
    );
    setValues({ Q0: "0", Q1: "0", Q2: "0", Q3: "0", CLK: "1" });
    expect(rendered.container.querySelector("[data-sequential-output-decimal]")?.textContent).toBe(
      "0",
    );
  });
  it.each([
    { Q0: "X", Q1: "1" },
    { Q0: "0", Q2: "1" },
  ])("does not invent a decimal value for unknown or missing bits", (values) => {
    rendered = renderSolid(() => <SequentialOutputReadout values={values} />);
    expect(rendered.container.querySelector("[data-sequential-output-decimal]")?.textContent).toBe(
      "—",
    );
  });
});
