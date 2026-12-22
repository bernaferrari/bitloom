import { useState, useSyncExternalStore } from "react";
import { arrayExamples, coreCounts, coreWord, faultCycle, taps } from "../game/coreArray";
import type { Project } from "../model/types";
import { clockCycles, editor, engine, enterChip, stepClock, timeline } from "../state/editor";
import { openCoreArray } from "../state/starter";
import { selectLayer } from "../canvas/reveal";
import { I } from "./icons";
import "./coreLab.css";

const pause = () => editor.set({ running: false, slowmo: false });

export function CoreLab({ project }: { project: Project }) {
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const [chosen, choose] = useState("");
  const [notice, report] = useState<{ tick: number; text: string }>();
  const cores = project.circuits[project.main]!.parts.filter(
    (p) => p.kind === "chip" && p.props.circuit === "main",
  );
  const example = arrayExamples.get(project);
  const ports = taps.map((t) => cores.map((c) => engine.netAt(c.id, t.id, "out")));
  const values = ports.map((nets) => nets.map((n) => coreWord(engine, n)));
  const different = cores.filter((_, i) => values.some((row) => row[i] !== row[0]));
  const target = cores.find((c) => c.id === chosen) ?? different[0] ?? cores.at(-1)!;
  const index = cores.indexOf(target);
  const find = () => {
    pause();
    const hit = timeline.firstDifference(ports, engine.v.length);
    if (!hit) {
      report({ tick: engine.ticks, text: "No output differences in the recorded history." });
      return;
    }
    timeline.seek(engine, hit.index);
    choose("");
    report({
      tick: engine.ticks,
      text:
        "First recorded difference at cycle " +
        clockCycles() +
        " in " +
        taps[hit.group]!.label +
        ".",
    });
  };
  const ramKey = target.id + "/memory/mem/ram";
  const source = engine.nodeByKey.get(cores[0]!.id + "/memory/mem/ram")?.state.mem?.[0];
  const current = engine.nodeByKey.get(ramKey)?.state.mem?.[0];
  const repair = () => {
    pause();
    if (source === undefined || !engine.pokeMemory(ramKey, 0, source)) return;
    stepClock();
    report({ tick: engine.ticks, text: "Copied word 0 from Core 1 and advanced one cycle." });
  };
  const inspect = (stage: string) => {
    pause();
    enterChip(target.id);
    enterChip(stage);
  };
  const inspectRam = () => {
    inspect("memory");
    enterChip("mem");
    const ram = project.circuits[editor.get().active]?.parts.find(
      (p) => p.id === "ram" && p.kind === "ram",
    );
    if (ram) selectLayer(ram);
  };
  return (
    <div data-core-lab="">
      {example && (
        <>
          <div data-scale-cores="" aria-label="Number of cores">
            {coreCounts.map((count) => (
              <button
                type="button"
                key={count}
                aria-label={count + " cores"}
                aria-pressed={example === count}
                onClick={() => openCoreArray(count)}
              >
                {count}
              </button>
            ))}
          </div>
          <p>
            Each core runs the same program. One bit was flipped in one copy of RAM. Where does it
            first show up?
          </p>
        </>
      )}
      <div data-compare-head="">
        <strong>Cycle {clockCycles()}</strong>
        <span>
          {different.length === 1
            ? (different[0]!.label || different[0]!.id) + " differs"
            : different.length
              ? different.length + " cores differ"
              : "Outputs match"}
        </span>
      </div>
      <select
        className="field"
        aria-label="Compare with first core"
        value={target.id}
        onChange={(e) => choose(e.target.value)}
      >
        {cores.slice(1).map((core) => (
          <option value={core.id} key={core.id}>
            {core.label || core.id}
            {different.includes(core) ? " · different" : ""}
          </option>
        ))}
      </select>
      <div data-compare-table="">
        <div>
          <span>Stage</span>
          <span>{cores[0]?.label || cores[0]?.id}</span>
          <span>{target.label || target.id}</span>
          <span />
        </div>
        {taps.map((tap, i) => (
          <button
            type="button"
            key={tap.id}
            onClick={() => inspect(tap.stage)}
            title={"Open " + tap.label + " in " + (target.label || target.id)}
          >
            <span>{tap.label}</span>
            <code>{values[i]![0]}</code>
            <code data-mismatch={values[i]![index] !== values[i]![0] || undefined}>
              {values[i]![index]}
            </code>
            <I.chevron size={13} />
          </button>
        ))}
      </div>
      {notice?.tick === engine.ticks && <p role="status">{notice.text}</p>}
      {example &&
      clockCycles() === faultCycle + 1 &&
      current !== source &&
      current !== undefined &&
      source !== undefined ? (
        <button type="button" data-find-difference="" onClick={repair}>
          Restore RAM[0] to {source} and retry
        </button>
      ) : (
        <button type="button" data-find-difference="" onClick={find}>
          Find first difference
        </button>
      )}
      <button type="button" onClick={inspectRam}>
        Inspect {target.label || target.id} RAM <I.chevron size={13} />
      </button>

      {example && <a href="#/computer" data-link="">Trace a pixel from CPU to GPU <I.chevron size={14}/></a>}
      {example && (
        <button type="button" onClick={() => openCoreArray(example)}>
          Restart experiment
        </button>
      )}
    </div>
  );
}
