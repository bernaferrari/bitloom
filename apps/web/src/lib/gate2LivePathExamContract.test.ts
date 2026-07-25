import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pathHeldOutQuiz } from "./quiz1Bank";
import {
  gate2PathHeldOutItems,
  mergePathExamPool,
  timedGate2PathExam,
  pathQuizBankIds,
} from "./quiz2Bank";

describe("Gate-2 path bank is live in timed path exam", () => {
  it("merges PATH_POOL into AssessmentPanel path mode; samples include Gate-2 ids over seeds", () => {
    const gate2 = gate2PathHeldOutItems();
    expect(gate2.length).toBeGreaterThanOrEqual(pathQuizBankIds().length);
    expect(gate2.every((g) => g.id.startsWith("hold.path.gate2."))).toBe(true);
    expect(gate2.some((g) => /MESI|scoreboard|Tomasulo|3C|ROB|TLB/i.test(g.prompt))).toBe(
      true,
    );
    expect(gate2.every((g) => /Living Device/i.test(g.prompt))).toBe(true);

    const merged = mergePathExamPool(pathHeldOutQuiz());
    expect(merged.length).toBeGreaterThan(pathHeldOutQuiz().length);
    expect(merged.some((x) => x.id.startsWith("hold.path.gate2."))).toBe(true);

    const seen = new Set<string>();
    for (let seed = 1; seed <= 40; seed++) {
      for (const it of timedGate2PathExam(20, seed)) seen.add(it.id);
    }
    const gate2Hits = [...seen].filter((id) => id.startsWith("hold.path.gate2."));
    expect(gate2Hits.length).toBeGreaterThan(0);

    // Prefer advanced transfer prompts appear across seeds
    const blob = [...Array.from({ length: 30 }, (_, i) => timedGate2PathExam(20, i + 1))]
      .flat()
      .map((x) => x.prompt)
      .join("\n");
    expect(blob).toMatch(/MESI|scoreboard|Tomasulo|set-associative|ROB|3C|TLB|fence|Living Device/i);

    const ap = readFileSync(join(__dirname, "../editor/AssessmentPanel.tsx"), "utf8");
    expect(ap).toMatch(/timedGate2PathExam/);
    expect(ap).not.toMatch(/if \(m === "path"\) return timedPathExam/);

    const mh = readFileSync(join(__dirname, "../editor/MissionRailHost.tsx"), "utf8");
    expect(mh).toMatch(/data-free-play-path-quiz|\/quiz\?mode=path/);
  });
});
