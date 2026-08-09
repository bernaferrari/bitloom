import { createSignal } from "solid-js";
import { afterEach, describe, expect, it } from "vitest";
import { renderSolid, type RenderedSolid } from "./renderSolid";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("renderSolid", () => {
  it("renders and updates a Solid interaction", () => {
    function Counter() {
      const [count, setCount] = createSignal(0);
      return <button onClick={() => setCount((value) => value + 1)}>Count {count()}</button>;
    }

    rendered = renderSolid(() => <Counter />);
    const button = rendered.container.querySelector("button");
    expect(button?.textContent).toBe("Count 0");
    button?.click();
    expect(button?.textContent).toBe("Count 1");
  });
});
