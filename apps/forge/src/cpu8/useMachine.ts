import { useEffect, useRef, useState } from "react";
import type { Locale } from "../i18n";
import { MiniBeta, type Step } from "./sim";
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
    if (live.current && !live.current.finished) return live.current;
    const fresh = new MiniBeta(words, inputs);
    live.current = fresh;
    setM(fresh);
    return fresh;
  };

  // One paint per batch. Fast-forwarding a failed loop can otherwise enqueue
  // thousands of React updates before the player sees the offending line.
  const advance = (mm: MiniBeta, count: number) => {
    let step: Step | undefined;
    for (let i = 0; i < count && !mm.finished; i++) step = mm.step();
    if (!step) return;
    const line = lines[step.pc];
    const code = line ? (srcLines[line - 1] ?? "").replace(/(\/\/|\|).*$/, "").replace(/^[A-Za-z_]\w*\s*:\s*/, "").trim() : "";
    setLast({
      line,
      code,
      effect: describeStep(step, mm.pc, lines, locale),
      reg: step.wrote?.reg,
      addr: step.mem?.kind === "write" ? step.mem.addr : undefined,
    });
  };

  const step = () => {
    setPlaying(false);
    advance(machine(), 1);
    bump((n) => n + 1);
  };

  useEffect(() => {
    if (!playing) return;
    const mm = live.current;
    if (!mm) return;
    const iv = setInterval(() => {
      // 1 line per tick for the first 12 steps, then more and more per tick
      const n = 1 + Math.floor(mm.steps / 12);
      advance(mm, n);
      bump((k) => k + 1);
      if (mm.finished) setPlaying(false);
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
    advance(mm, Infinity);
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
