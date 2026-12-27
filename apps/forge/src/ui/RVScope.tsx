import { useLabText } from "./labText";
import { useEffect, useRef, useState } from "react";
import { samplePipeline, hardwareTrace } from "../game/pipelineSignals";
import type { Project } from "../model/types";
import { engine } from "../state/editor";
import { settings, sizes } from "../game/rvHardware";
import { rvLine } from "../game/rvProgram";

// Read the three RAMs at the displayed edge, including when rewinding.
// Only the response edge changes the resident word.
export function RVScope({
  p,
  t,
  seek,
  signals,
  timing,
}: {
  p: Project;
  t: number;
  seek: (cycle: number) => void;
  signals: () => void;
  timing: () => void;
}) {
  const { say } = useLabText();
  const [kind, choose] = useState<"fetch" | "data">("data");
  const frame = samplePipeline(engine);
  const access = frame[kind];
  const instruction = kind === "fetch";
  const prefix = instruction ? "ifetch/cache/" : "memory/mem/cache/";
  const ram = (id: string) => engine.nodeByKey.get(prefix + id)?.state.mem;
  const tags = ram("tag"),
    valid = ram("valid"),
    data = ram("data");
  const lines = settings(p).lines;
  const history = hardwareTrace(p);
  const strip = useRef<HTMLDivElement>(null);
  const selected = access?.line;
  useEffect(() => {
    const child = strip.current?.querySelector<HTMLElement>("[aria-current=step]");
    if (child) child.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [selected, kind]);
  const label = instruction ? "PC " : "Byte ";
  const width = Math.log2(lines);
  const bits = access?.address.toString(2).padStart(10, "0");
  const paths = Array.from({ length: sizes.includes(lines) ? lines : 0 }, (_, i) =>
    history.flatMap((f, c) =>
      f[kind]?.line === i && !(instruction ? f.fetchAge : f.dataAge) ? [c] : [],
    ),
  );
  const wait = instruction
    ? access?.miss
      ? frame.fetchDelay - frame.fetchAge
      : 0
    : frame.blocked
      ? frame.dataDelay - frame.dataAge
      : 0;
  return (
    <section data-scope="" data-rv-scope="" aria-label={say("Cache contents")}>
      <div data-rv-scope-head="">
        <button type="button" aria-pressed={!instruction} onClick={() => choose("data")}>{say("Data cache")}</button>
        <button type="button" aria-pressed={instruction} onClick={() => choose("fetch")}>{say("Instruction cache")}</button>
        <span>{say("Cycle {n}", { n: t })}</span>
        <button type="button" onClick={signals}>{say("Signals")}</button>
        <button type="button" onClick={timing}>{say("Timing")}</button>
      </div>
      <div data-rv-contents="">
        <div data-rv-address="">
          {bits && access && sizes.includes(lines) && bits.length === 10 ? (
            <>
              <strong>{say("{label}{address} → line {line}", { label, address: access.address, line: access.line })}</strong>
              <div data-rv-bits="">
                <span>
                  <code>{bits.slice(0, 8 - width)}</code>{say("Tag")}</span>
                <span>
                  <code>{bits.slice(8 - width, 8)}</code>{say("Line")}</span>
                <span>
                  <code>{bits.slice(8)}</code>{say("Byte")}</span>
              </div>
            </>
          ) : (
            <strong>{instruction ? say("Fetch paused") : say("No data access")}</strong>
          )}
        </div>
        <div data-rv-strip="" ref={strip}>
          {paths.map((visits, i) => {
            const active = selected === i;
            const resident = valid?.[i] ? tags?.[i] : undefined;
            const v = data?.[i];
            const addr = resident == null ? "Empty" : label + resident * 4;
            const next = visits.find((c) => c > t) ?? visits[0];
            const value = resident == null || v == null ? "—" : instruction ? rvLine(v) : String(v);
            return (
              <button
                type="button"
                key={i}
                aria-current={active ? "step" : undefined}
                disabled={next == null}
                onClick={() => next != null && seek(next)}
                title={say("Line {i} · {addr} · {value}{n}", { i, addr, value, n: (next == null ? "" : " " + say("· Go to cycle {n}", { n: next })) })}
              >
                <span>{say("Line {n}", { n: i })}</span>
                <b>{addr}</b>
                <code>{value}</code>
              </button>
            );
          })}
        </div>
      </div>
      <span data-rv-note="">
        {access ? (!instruction && frame.storing ? "Store" : access.hit ? "Hit" : "Miss") +
            (wait ? " · " + wait + " cycles left" : "") +
            (access.hit
              ? " · The address matches the resident word."
              : access.resident == null
                ? " · This line is empty."
                : " · " +
                  label +
                  (access.address & ~3) +
                  " replaces " +
                  label.toLowerCase() +
                  access.resident +
                  (wait ? "." : " on the next clock.")) : say("Select a used line to jump to its next access.")}
      </span>
    </section>
  );
}
