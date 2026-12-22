import { strict as assert } from "node:assert";
import { buildDuo, changeBus } from "../../src/game/duo";
import { duoProgram } from "../../src/game/duoPrograms";
import { duoTrace } from "../../src/game/duoTrace";

type Task = "build" | "understand" | "debug";
export function dualFixture(task: Task, b: boolean, solved = false) {
  const offset = b ? 16 : 0;
  const write = (value: number, address: number) => `addi t0,zero,${value}
sw t0,${address}(zero)
addi t0,t0,1
sw t0,${address + 4}(zero)
ebreak`;
  const increment = (n: number) => `lw t0,${offset}(zero)
addi t0,t0,${n}
sw t0,${offset}(zero)
ebreak`;
  const pair =
    task === "build"
      ? {
          A: write(b ? 19 : 11, 0),
          B: write(b ? 35 : 27, 16),
        }
      : task === "understand"
        ? {
            A: increment(b ? 4 : 3),
            B: increment(b ? 5 : 7),
          }
        : {
            A: `lw t0,${offset}(zero)
addi t1,zero,5
wait:
addi t1,t1,-1
bne t1,zero,wait
lw t2,${offset}(zero)
sw t2,${offset + 8}(zero)
ebreak`,
            B: `addi t0,zero,${b ? 57 : 42}
nop
nop
sw t0,${offset}(zero)
ebreak`,
          };
  const p = changeBus(duoProgram(buildDuo(), pair), { coherent: task !== "debug" || solved });
  const c = p.circuits.duo!;
  p.name = "Shared memory · " + task + " " + (b ? "B" : "A");
  const connect = (part: string, pin: string, to: string, input = "i") => {
    c.wires.push({
      id: "study_" + to + "_" + input,
      from: { part, pin },
      to: { part: to, pin: input },
    });
  };
  function tap(label: string, part: string, pin: string, bits: number, x: number, y: number) {
    c.parts.push({ id: label, label, kind: "probe", rot: 0, x, y, props: { bits } });
    connect(part, pin, label);
  }
  // Taps are identical on both editors. Data is the selected RAM word.
  tap("Tick", "ram", "CLKA", 1, 90, 27);
  tap("Data", "ram", "QA", 32, 90, 21);
  for (const side of ["A", "B"]) {
    const y = side === "A" ? 3 : 36;
    tap("Ack" + side, "ram", "ACK" + side, 1, 90, y + 6);
    tap("Request" + side, "L1" + side, "REQ", 15, 90, y);
    tap("Read" + side, "L1" + side, "Q", 32, 90, y + 12);
  }
  if (task === "build" && solved) {
    c.parts.push({ id: "capture", kind: "reg", rot: 0, x: 110, y: 14, props: { bits: 32 } });
    connect("ram", "QA", "capture", "d");
    connect("ram", "CLKA", "capture", "clk");
    connect("ram", b ? "ACKB" : "ACKA", "capture", "en");
    tap("LastWord", "capture", "q", 32, 128, 14);
  }
  return p;
}

// Derive the answer from actual memory responses, never from the prompt.
export function dualAnswers(b: boolean) {
  const t = duoTrace(dualFixture("understand", b));
  const [first, last] = t.events.filter((v) => v.store);
  assert(t.complete && first && last && first.address === last.address);
  assert(t.events.filter((v) => !v.store && v.value === 0 && v.cycle < first.cycle).length === 2);
  return [last.address, last.after, first.value + last.value].join(" ");
}
