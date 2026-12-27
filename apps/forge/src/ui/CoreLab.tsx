import { useState, useSyncExternalStore } from "react";
import { arrayExamples, coreCounts, coreWord, faultCycle, taps } from "../game/coreArray";
import type { Project } from "../model/types";
import { clockCycles, editor, engine, enterChip, stepClock, timeline } from "../state/editor";
import { openCoreArray } from "../state/starter";
import { selectLayer } from "../canvas/reveal";
import { I } from "./icons";
import { useLabText } from "./labText";
import "./coreLab.css";

const pause = () => editor.set({ running: false, slowmo: false });

export function CoreLab({ project }: { project: Project }) {
  const { t, data } = useLabText();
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
      report({ tick: engine.ticks, text: t("No output differences in the recorded history.") });
      return;
    }
    timeline.seek(engine, hit.index);
    choose("");
    report({
      tick: engine.ticks,
      text:
        t("First recorded difference at cycle {n} in {stage}.", {
          n: clockCycles(),
          stage: taps[hit.group]!.label,
        }),
    });
  };
  const ramKey = target.id + "/memory/mem/ram";
  const source = engine.nodeByKey.get(cores[0]!.id + "/memory/mem/ram")?.state.mem?.[0];
  const current = engine.nodeByKey.get(ramKey)?.state.mem?.[0];
  const repair = () => {
    pause();
    if (source === undefined || !engine.pokeMemory(ramKey, 0, source)) return;
    stepClock();
    report({ tick: engine.ticks, text: t("Copied word 0 from Core 1 and advanced one cycle.") });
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
          <div data-scale-cores="" aria-label={t("Number of cores")}>
            {coreCounts.map((count) => (
              <button
                type="button"
                key={count}
                aria-label={t("{n} cores", { n: count })}
                aria-pressed={example === count}
                onClick={() => openCoreArray(count)}
              >
                {count}
              </button>
            ))}
          </div>
          <p>
            {t(
              "Each core runs the same program. One bit was flipped in one copy of RAM. Where does it first show up?",
            )}
          </p>
        </>
      )}
      <div data-compare-head="">
        <strong>{t("Cycle {n}", { n: clockCycles() })}</strong>
        <span>
          {different.length === 1
            ? t("{name} differs", { name: different[0]!.label || different[0]!.id })
            : different.length
              ? t("{n} cores differ", { n: different.length })
              : t("Outputs match")}
        </span>
      </div>
      <select
        className="field"
        aria-label={t("Compare with first core")}
        value={target.id}
        onChange={(e) => choose(e.target.value)}
      >
        {cores.slice(1).map((core) => (
          <option value={core.id} key={core.id}>
            {data(core.label) || core.id}
            {different.includes(core) ? " · " + t("different") : ""}
          </option>
        ))}
      </select>
      <div data-compare-table="">
        <div>
          <span>{t("Stage")}</span>
          <span>{data(cores[0]?.label) || cores[0]?.id}</span>
          <span>{data(target.label) || target.id}</span>
          <span />
        </div>
        {taps.map((tap, i) => (
          <button
            type="button"
            key={tap.id}
            onClick={() => inspect(tap.stage)}
            title={t("Open {tap} in {core}", { tap: tap.label, core: target.label || target.id })}
          >
            <span>{data(tap.label)}</span>
            <code>{values[i]![0]}</code>
            <code data-mismatch={values[i]![index] !== values[i]![0] || undefined}>
              {values[i]![index]}
            </code>
            <I.chevron size={13} />
          </button>
        ))}
      </div>
      {notice?.tick === engine.ticks && <p role="status">{data(notice.text)}</p>}
      {example &&
      clockCycles() === faultCycle + 1 &&
      current !== source &&
      current !== undefined &&
      source !== undefined ? (
        <button type="button" data-find-difference="" onClick={repair}>
          {t("Restore RAM[0] to {n} and retry", { n: source })}
        </button>
      ) : (
        <button type="button" data-find-difference="" onClick={find}>
          {t("Find first difference")}
        </button>
      )}
      <button type="button" onClick={inspectRam}>
        {t("Inspect {name} RAM", { name: target.label || target.id })} <I.chevron size={13} />
      </button>

      {example && <a href="#/computer" data-link="">{t("Trace a pixel from CPU to GPU")} <I.chevron size={14}/></a>}
      {example && (
        <button type="button" onClick={() => openCoreArray(example)}>
          {t("Restart experiment")}
        </button>
      )}
    </div>
  );
}
