import { useEffect, useRef, useState } from "react";
import type { Locale } from "../i18n";
import { MiniBeta } from "./sim";
import { describeStep } from "./machine";
import type { LastStep } from "./FrontPanel";

/**
 * Drives one Mini-Beta for the screen: Step runs one line, Run plays the program (slowly at first,
 * then faster, so a long loop doesn't take a minute), Reset puts it back. `key` resets everything.
 */
export function useMachine(words: number[], lines: number[], src: string, inputs: number[], locale: Locale, key: string) {
  const [m, setM] = useState<MiniBeta | null>(null);
  const [last, setLast] = useState<LastStep | null>(null);
  const [playing, setPlaying] = useState(false);
  const [, bump] = useState(0);
  const live = useRef<MiniBeta | null>(null);
  const srcLines = src.split("\n");

  useEffect(() => {
    live.current = null;
    setM(null);
    setLast(null);
    setPlaying(false);
  }, [key]);

  const machine = () => {
    if (live.current && !live.current.halted) return live.current;
    const fresh = new MiniBeta(words, inputs);
    live.current = fresh;
    setM(fresh);
    return fresh;
  };

  const once = (mm: MiniBeta) => {
    const step = mm.step();
    const line = lines[step.pc];
    const code = line ? (srcLines[line - 1] ?? "").replace(/(\/\/|\|).*$/, "").replace(/^[A-Za-z_]\w*\s*:\s*/, "").trim() : "";
    setLast({
      line,
      code,
      effect: describeStep(step, mm.pc, lines, locale),
      reg: step.wrote?.reg,
      addr: step.mem?.kind === "write" ? step.mem.addr : undefined,
    });
    return step;
  };

  const step = () => {
    setPlaying(false);
    once(machine());
    bump((n) => n + 1);
  };

  useEffect(() => {
    if (!playing) return;
    const mm = live.current;
    if (!mm) return;
    const iv = setInterval(() => {
      // 1 line per tick for the first 12 steps, then more and more per tick
      const n = 1 + Math.floor(mm.steps / 12);
      for (let i = 0; i < n && !mm.halted && !mm.starved && mm.steps < 10_000; i++) once(mm);
      bump((k) => k + 1);
      if (mm.halted || mm.starved || mm.steps >= 10_000) setPlaying(false);
    }, 140);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing]);

  const play = () => {
    if (playing) return setPlaying(false);
    machine();
    setPlaying(true);
  };

  /** Run to the end at once (after a failed check, to show what came out). */
  const finish = () => {
    const mm = machine();
    while (!mm.halted && !mm.starved && mm.steps < 10_000) once(mm);
    setPlaying(false);
    bump((n) => n + 1);
  };

  const reset = () => {
    live.current = null;
    setM(null);
    setLast(null);
    setPlaying(false);
  };

  return { m, last, playing, step, play, reset, finish };
}
