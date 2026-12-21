// @vitest-environment jsdom
import { afterEach, expect, it } from "vitest";
import {
  checks,
  playPatch,
  rotate,
  nudge,
  packMix,
  unpackMix,
  readLoops,
  saveLoops,
  freshMix,
  loopKey,
  steps,
} from "./logicLoops";
import { ops } from "./bitArt";
import { renderBar, loopWav, loopRate } from "./loopAudio";
afterEach(() => localStorage.clear());
it("rotates a delayed hit into the next bar", () => {
  expect(rotate(32768, 1)).toBe(1);
  expect(rotate(5, 0)).toBe(5);
  expect(rotate(rotate(49153, 7), 9)).toBe(49153);
});
it("makes every track audible and every exercise reachable from every allowed starting state", () => {
  for (const [i, c] of checks.entries()) {
    for (const [k, p] of c.start.tracks.entries()) {
      const goal = c.goal[k]!;
      expect(goal, [i, k].join("/")).not.toBe(0);
      if (!c.edit.includes(k)) {
        expect(playPatch(p)).toBe(goal);
        continue;
      }
      expect(playPatch(p), [i, k].join("/")).not.toBe(goal);
      if (c.shift)
        expect(
          ops.some((op) => playPatch({ ...p, op }) === goal),
          [i, k].join("/"),
        ).toBe(false);
      for (const op of ops)
        for (const offset of c.shift ? steps : [0]) {
          let trial = { ...p, op, offset };
          for (let j = 0; j < 9 && playPatch(trial) !== goal; j++)
            trial = { ...trial, ...nudge(trial, goal, c.shift) };
          expect(playPatch(trial)).toBe(goal);
        }
    }
  }
});
it("round trips live patches and rejects invalid codes", () => {
  const mix = freshMix();
  mix.tracks[1] = { op: "xor", offset: 15, a: 65535, b: 0 };
  expect(unpackMix(packMix(mix))).toEqual(mix);
  for (const s of ["", "LG1-", "LG1-" + "f".repeat(32), "LG1-70" + "4".repeat(30)])
    expect(unpackMix(s)).toBeUndefined();
});
it("persists edits without letting a shared patch rewrite a challenge", () => {
  const data = readLoops();
  data.level = -1;
  data.wins = [2, 2, 500];
  data.drafts[0] = freshMix();
  data.mix.bpm = 144;
  saveLoops(data);
  const restored = readLoops();
  expect(restored.level).toBe(-1);
  expect(restored.wins).toEqual([2]);
  expect(restored.mix.bpm).toBe(144);
  expect(restored.drafts[0]!.tracks[1]).toEqual(checks[0]!.start.tracks[1]);
  localStorage.setItem(loopKey, "{");
  expect(readLoops().level).toBe(0);
});
it("renders mono PCM at the right tempo, wrapping cymbal tails and avoiding clipping", () => {
  const pcm = renderBar([65535, 65535, 65535], 120);
  expect(pcm.length).toBe(2 * loopRate);
  expect(pcm.every((n) => Math.abs(n) < 1)).toBe(true);
  expect(renderBar([0, 0, 0], 120).some(Boolean)).toBe(false);
  expect(renderBar([32768, 0, 0], 120).slice(0, 1000).some(Boolean)).toBe(true);
  const wav = new DataView(loopWav(pcm));
  expect(wav.getUint32(24, true)).toBe(loopRate);
  expect(wav.getUint32(40, true)).toBe(pcm.length * 2);
  expect(wav.byteLength).toBe(44 + pcm.length * 2);
});
