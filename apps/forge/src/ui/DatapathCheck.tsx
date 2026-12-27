import { useLabText } from "./labText";
import { connections, pinTitle, pinKey } from "../game/mipsWorkbench";
import { showDatapath } from "../canvas/pathFocus";
import { useMemo, useState } from "react";
import { buildScene } from "../canvas/scene";
import { wiringStats } from "../canvas/wiringStats";
import { buildMipsDatapath } from "../game/mipsDatapath";
import { checkDatapath, explainMismatch } from "../game/checkDatapath";
import type { Project } from "../model/types";

function measure(p: Project) {
  return wiringStats(buildScene(p.circuits[p.main]!, p, null, true));
}

let original: ReturnType<typeof measure> | undefined;
const delta = (n: number) => (n > 0 ? "+" + n : String(n).replace("-", "−"));

export function DatapathCheck({
  project,
  replay,
}: {
  project: Project;
  replay: (cycle: number) => void;
}) {
  const { say } = useLabText();
  const stats = useMemo(() => measure(project), [project]);
  const start = (original ??= measure(buildMipsDatapath()));
  const length = stats.length - start.length,
    crossings = stats.crossings - start.crossings;
  const [last, setLast] = useState<{
    project: Project;
    result: ReturnType<typeof checkDatapath>;
  }>();
  const check = last?.project === project ? last.result : null;
  const changes = useMemo(() => connections(project).filter((c) => c.changed), [project]);
  return (
    <section data-datapath-check="">
      <div>
        <strong>{say("Full circuit")}</strong>
        <button
          type="button"
          onClick={() => setLast({ project, result: checkDatapath(project) })}
          title={say("Compare the PC, instructions, registers and RAM with Mini MIPS from reset for up to 128 cycles")}
        >{say("Check program")}</button>
      </div>
      {check?.error && changes.map(({ expected, current }) => (
          <button
            type="button"
            data-check-input=""
            key={pinKey(expected.to)}
            onClick={() => showDatapath("input/" + pinKey(expected.to))}
          >
            {current ? say("Inspect changed input") : say("Inspect missing input")} · {pinTitle(project, expected.to)}
          </button>
        ))}
      <details data-wire-stats="">
        <summary>{say("Wiring details")}</summary>
        <span title={say("Length in grid units. Shared sections count once.")}>{say("{length} grid units · {crossings} crossings", { length: stats.length, crossings: stats.crossings })}</span>
        {(length !== 0 || crossings !== 0) && (
          <div title={say("Compared with the original MIPS datapath")}>{say("From start · {n} units · {n2} crossings", { n: delta(length), n2: delta(crossings) })}</div>
        )}
      </details>
      <div role="status">
        {check && (check.error ? (
            <button type="button" onClick={() => replay(check.cycle)}>{say("Cycle {cycle} · {n} →", { cycle: check.cycle, n: explainMismatch(check.error) })}</button>
          ) : (say("Matches Mini MIPS through cycle {n}", { n: check.cycle })))}
      </div>
    </section>
  );
}
