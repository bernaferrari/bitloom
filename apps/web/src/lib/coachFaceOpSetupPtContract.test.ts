import { describe, expect, it } from "vitest";
import { localizeCoachFace } from "./coachFaceCopy";

describe("coachFace OP/setup/backpressure PT", () => {
  it("translates OP prompt and steers blurb", () => {
    const q = localizeCoachFace(
      "How does a single OP/control bit choose XOR vs OR on the same A,B wires?",
      "pt-BR",
    );
    expect(q.toLowerCase()).toMatch(/como|escolhe|bit/);
    expect(q).not.toMatch(/^How does/);
    const a = localizeCoachFace(
      "OP steers a mux of function lanes. Same operands fan into XOR and OR; the mux picks which result becomes Y. Decode is control, not a second arithmetic unit.",
      "pt-BR",
    );
    expect(a.toLowerCase()).toMatch(/direciona|faixas|decode é controle/);
    expect(a).not.toMatch(/steers a mux|fan into/);
  });

  it("translates setup prompt/answer and backpressure faces", () => {
    const q = localizeCoachFace(
      "State one setup or hold constraint and what a longer clock period buys you.",
      "pt-BR",
    );
    expect(q.toLowerCase()).toMatch(/setup|hold|período|clock/);
    expect(q).not.toMatch(/^State one/);
    const a = localizeCoachFace(
      "Setup: D must be stable t_su before the rising edge so the FF samples the intended value. A longer period gives combinational logic more time to settle before that edge — it does not relax hold (hold is post-edge).",
      "pt-BR",
    );
    expect(a.toLowerCase()).toMatch(/estável|borda de subida|assentar|pós-borda/);
    expect(a).not.toMatch(/must be stable|does not relax/);
    expect(a.toLowerCase()).not.toMatch(/assentarem/);
    const bp = localizeCoachFace(
      "STALL: VALID without READY — producer must hold data stable (backpressure).",
      "pt-BR",
    );
    expect(bp.toLowerCase()).toMatch(/contrapressão|backpressure|estável/);
    expect(bp.toLowerCase()).toMatch(/contrapressão/);
    expect(bp).not.toMatch(/must hold data stable \(backpressure\)/);
    const xfer = localizeCoachFace(
      "Transfer when VALID∧READY in the same cycle — else backpressure holds data.",
      "pt-BR",
    );
    expect(xfer.toLowerCase()).toMatch(/transferência|contrapressão/);
  });
});
