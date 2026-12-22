import { dualFixture, dualAnswers } from "./dual";
import { buildPipelineCpu, prefixProgram } from "../../src/game/pipelineCpu";
import { changeDepth, setFlush } from "../../src/game/depth";
import { wrongPath } from "../../src/game/architecture";
import { assemblePipeline } from "../../src/game/isaBridge";
import { hardwareTrace } from "../../src/game/pipelineSignals";
import type { Task } from "./results";
export function fixture(dual: boolean, task: Task, b: boolean, solved = false) {
  if (dual) return dualFixture(task, b, solved);
  const code =
    task === "build"
      ? prefixProgram
      : assemblePipeline(
          task === "debug"
            ? b
              ? wrongPath.replace(", 7", ", 13").replace(" 0($0)", " 20($0)")
              : wrongPath
            : `addiu $1, $0, ${b ? 4 : 3}
addiu $2, $0, ${b ? 5 : 7}
addu $2, $2, $1
addiu $1, $1, -1
bne $1, $0, -3
sw $2, ${b ? 24 : 28}($0)
beq $0, $0, -1`,
        );
  let p = changeDepth(buildPipelineCpu(code), 6);
  if (task === "debug" && !solved) p = setFlush(p, false);
  const c = p.circuits[p.main]!;
  const wire = (part: string, pin: string, to: string, input = "i") =>
    c.wires.push({
      id: "tap_" + to + "_" + input,
      from: { part, pin },
      to: { part: to, pin: input },
    });
  function tap(id: string, x: number, y: number, part: string, pin: string, bits = 32) {
    c.parts.push({ id, kind: "probe", label: id, props: { bits }, rot: 0, x, y });
    wire(part, pin, id);
  }
  tap("Tick", 19, 38, "ifetch", "TICK", 1);
  tap("Execute", 115, 38, "alu", "Y");
  tap("Address", 149, 38, "memory", "ADDR");
  tap("Store", 149, 49, "memory", "STORE", 1);
  tap("Result", 181, 38, "commit", "WV");
  if (task === "build" && solved) {
    c.parts.push({ id: "delay", kind: "reg", props: { bits: 32 }, rot: 0, x: 154, y: 67 });
    wire(b ? "commit" : "alu", b ? "WV" : "Y", "delay", "d");
    wire("ifetch", "TICK", "delay", "clk");
    tap("Delayed", 178, 68, "delay", "q");
  }
  return p;
}
export function answers(dual: boolean, b: boolean) {
  if (dual) return dualAnswers(b);
  const trace = hardwareTrace(fixture(dual, "understand", b));
  const store = trace.find((f) => f.store)!;
  return [
    store.address,
    store.value,
    trace.slice(0, trace.indexOf(store)).filter((f) => f.events.includes("redirect")).length,
  ].join(" ");
}
