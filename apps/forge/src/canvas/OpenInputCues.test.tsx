import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { buildHalfAdder } from "../game/examples";
import { placedPins } from "../model/geometry";
import { OpenInputCues } from "./OpenInputCues";
import { buildScene } from "./scene";

it("distinguishes touching pads from a connected wire and clears the cue when wired", () => {
  const p = buildHalfAdder();
  const c = p.circuits[p.main]!;
  const wire = c.wires.find((w) => c.parts.find((part) => part.id === w.to.part)?.kind === "led")!;
  const light = c.parts.find((part) => part.id === wire.to.part)!;
  const gate = c.parts.find((part) => part.id === wire.from.part)!;
  const output = placedPins(gate, p).find((pin) => pin.spec.dir === "out")!.pos;
  const input = placedPins(light, p)[0]!.pos;
  const render = () => renderToStaticMarkup(<svg><OpenInputCues scene={buildScene(c, p)} locale="en" zoom={2} /></svg>);
  c.wires = c.wires.filter((w) => w !== wire);
  expect(render()).toContain('data-open-input="' + light.id + ':i"');
  expect(render()).not.toContain("Move apart");
  light.x += output.x - input.x;
  light.y += output.y - input.y;
  expect(render()).toContain("Move apart to wire");
  c.wires.push(wire);
  expect(render()).not.toContain("data-open-input");
});
