import type { JSX } from "solid-js";
import { render } from "solid-js/web";

export type RenderedSolid = {
  container: HTMLDivElement;
  dispose: () => void;
};

export function renderSolid(view: () => JSX.Element): RenderedSolid {
  const container = document.createElement("div");
  document.body.append(container);
  const dispose = render(view, container);
  return {
    container,
    dispose: () => {
      dispose();
      container.remove();
    },
  };
}
