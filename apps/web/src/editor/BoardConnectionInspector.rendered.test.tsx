import { afterEach, describe, expect, it, vi } from "vitest";
import { createSignal } from "solid-js";
import { createBoardCrossingExample, type BoardDocument } from "@signal-foundry/project-model";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { BoardConnectionInspector } from "./BoardConnectionInspector";
import { assistBoardRoute, boardRouteCandidate } from "./boardRouting";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});
function expand() {
  const details = rendered!.container.querySelector("details")!;
  details.open = true;
  details.dispatchEvent(new Event("toggle"));
}

describe("progressive physical connection inspection", () => {
  it("starts as a compact disclosure, exposes measured facts and invokes the layer view action", () => {
    const inspect = vi.fn();
    rendered = renderSolid(() => (
      <BoardConnectionInspector
        board={createBoardCrossingExample()}
        netId="east-west"
        locale="en"
        onInspectLayers={inspect}
      />
    ));
    expect(rendered.container.querySelector("details")!.open).toBe(false);
    expect(rendered.container.querySelector("summary")!.textContent).toBe("Connection details");
    expect(rendered.container.querySelector("[data-island-count]")).toBeNull();
    expand();
    expect(
      rendered.container.querySelector("[data-island-count]")!.getAttribute("data-island-count"),
    ).toBe("1");
    expect(rendered.container.textContent).toContain("J1.1 · J2.1");
    expect(rendered.container.textContent).toContain("Track length · 32.00 mm");
    expect(rendered.container.textContent).toContain("Top copper24.00 mm");
    expect(rendered.container.querySelectorAll("[data-connection-via]")).toHaveLength(1);
    expect(
      rendered.container
        .querySelector("[data-connection-via]")!
        .getAttribute("data-connection-via"),
    ).toBe("via-west,via-east");
    expect(rendered.container.textContent).toContain("2 × Top copper ↔ Bottom copper");
    expect(rendered.container.textContent).toContain("Drill ⌀0.30 mm");
    expect(rendered.container.textContent).toContain("Physical span 1.60 mm");
    const button = rendered.container.querySelector("button")!;
    expect(button.textContent).toBe("Inspect layers");
    button.click();
    expect(inspect).toHaveBeenCalledOnce();
  });

  it("reacts to saved geometry and labels a transient preview separately in Portuguese", () => {
    const example = createBoardCrossingExample();
    const unrouted = {
      ...example,
      tracks: example.tracks.filter((track) => track.netId !== "east-west"),
      vias: [],
    };
    const [board, setBoard] = createSignal<BoardDocument>(unrouted);
    const candidate = boardRouteCandidate(
      unrouted,
      assistBoardRoute(unrouted, "east-west", "top")!,
    );
    const [preview, setPreview] = createSignal<BoardDocument | undefined>(candidate);
    rendered = renderSolid(() => (
      <BoardConnectionInspector
        board={board()}
        netId="east-west"
        locale="pt-BR"
        preview={preview()}
      />
    ));
    expand();
    expect(rendered.container.querySelector("summary")!.textContent).toBe("Detalhes da conexão");
    expect(rendered.container.textContent).toContain("2 ilhas de cobre · desconectada");
    expect(rendered.container.textContent).toContain("Comprimento das trilhas · 0,00 mm");
    expect(rendered.container.querySelector("[data-connection-preview]")!.textContent).toContain(
      "1 ilha de cobre",
    );
    expect(rendered.container.querySelector("button")).toBeNull();
    setBoard(candidate);
    setPreview(undefined);
    expect(
      rendered.container.querySelector("[data-island-count]")!.getAttribute("data-island-count"),
    ).toBe("1");
    expect(rendered.container.querySelector("[data-connection-preview]")).toBeNull();
    expect(rendered.container.textContent).toContain("Comprimento das trilhas · 32,00 mm");
  });

  it("keeps different drill dimensions separate and preserves their physical precision", () => {
    const example = createBoardCrossingExample();
    const board = {
      ...example,
      vias: example.vias.map((via, index) =>
        index === 0 ? { ...via, drillDiameterMm: 0.254, padDiameterMm: 0.803 } : via,
      ),
    };
    rendered = renderSolid(() => (
      <BoardConnectionInspector board={board} netId="east-west" locale="en" />
    ));
    expand();
    expect(rendered.container.querySelectorAll("[data-connection-via]")).toHaveLength(2);
    expect(rendered.container.textContent).toContain("Drill ⌀0.254 mm · Pad ⌀0.803 mm");
    expect(rendered.container.textContent).toContain("Drill ⌀0.30 mm · Pad ⌀0.80 mm");
  });

  it("shows an honest empty inventory and hides when selection no longer refers to a net", () => {
    const example = createBoardCrossingExample();
    const board = { ...example, nets: [...example.nets, { id: "empty", name: "Empty", pins: [] }] };
    const [net, setNet] = createSignal("empty");
    rendered = renderSolid(() => (
      <BoardConnectionInspector board={board} netId={net()} locale="en" />
    ));
    expand();
    expect(rendered.container.textContent).toContain("No assigned copper yet.");
    expect(rendered.container.textContent).toContain("No assigned pads.");
    expect(rendered.container.textContent).not.toContain("1 copper island");
    setNet("missing");
    expect(rendered.container.querySelector("details")).toBeNull();
  });
});
