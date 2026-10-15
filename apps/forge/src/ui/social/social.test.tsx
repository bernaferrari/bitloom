// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import type { Project } from "../../model/types";
import { CloudSave } from "./CloudSave";
import { Gallery } from "./Gallery";
import { HistogramChart, Leaderboard } from "./Leaderboard";
import { ShareBlueprint } from "./ShareBlueprint";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function renderToString(node: ReactNode): string {
  const el = document.createElement("div");
  const root = createRoot(el);
  act(() => root.render(node));
  const html = el.innerHTML;
  act(() => root.unmount());
  return html;
}

const project: Pick<Project, "circuits"> = {
  circuits: {
    x: {
      id: "x",
      name: "My XOR",
      parts: [{ id: "g", kind: "nand", x: 0, y: 0, rot: 0, props: {} }],
      wires: [],
      notes: [],
      isChip: true,
    },
  },
};

describe("social components render (SSR smoke)", () => {
  it("renders without a server", () => {
    expect(
      renderToString(<Leaderboard order="xor" mine={{ gatesPerLane: 4, critical: 2, lanes: 1 }} />),
    ).toContain("soc-board");
    expect(renderToString(<Gallery order="xor" onImport={() => {}} />)).toContain("soc-gallery");
    const share = renderToString(<ShareBlueprint project={project} onClose={() => {}} />);
    expect(share).toContain("My XOR");
    expect(renderToString(<CloudSave auto={false} />)).toContain("soc-pill");
  });

  it("marks the player's bin", () => {
    const html = renderToString(
      <HistogramChart
        youLabel="You"
        mark={12}
        hist={{
          min: 1,
          max: 30,
          overflow: true,
          bins: [
            { lo: 1, hi: 10, count: 3 },
            { lo: 11, hi: 20, count: 5 },
            { lo: 21, hi: 30, count: 1 },
          ],
        }}
      />,
    );
    expect(html.match(/soc-bar forge-me/g)).toHaveLength(1);
    expect(html).toContain("30+");
  });
});
