import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { quizPromptCopy, quizPromptCoverageIds } from "./quizCopy";

const here = dirname(fileURLToPath(import.meta.url));
const bank = readFileSync(join(here, "quiz1Bank.ts"), "utf8");

const MUST = [
  "hold.q1.01",
  "hold.q1.02",
  "hold.q1.03",
  "hold.q1.04",
  "hold.q1.05",
  "hold.q1.06",
  "hold.q1.07",
  "hold.q1.08",
  "hold.q1.abs01",
  "hold.q1.abs02",
  "hold.q1.fsm01",
  "hold.q1.fsm02",
  "hold.q1.cmos01",
  "hold.q1.seq01",
  "hold.q1.seq02",
  "hold.q1.comb01",
  "hold.q1.comb02",
  "hold.q1.bool01",
  "hold.q1.comb03",
  "hold.q1.fsm03",
  "hold.q1.seq03",
  "hold.q1.abs03",
  "hold.q1.bool02",
  "hold.q1.cmos02",
  "hold.q1.cmos03",
  "hold.q1.cmos04",
  "hold.q1.cmos07",
  "hold.q1.cmos08",
  "hold.q1.cmos09",
  "hold.q1.cmos10",
  "hold.q1.bool03",
  "hold.q1.bool04",
  "hold.q1.bool07",
  "hold.q1.bool08",
  "hold.q1.bool09",
  "hold.q1.bool10",
  "hold.q1.abs04",
  "hold.q1.abs05",
  "hold.q1.abs07",
  "hold.q1.abs08",
  "hold.q1.abs09",
  "hold.q1.abs10",
  "hold.q1.seq04",
  "hold.q1.seq05",
  "hold.q1.seq07",
  "hold.q1.seq08",
  "hold.q1.seq09",
  "hold.q1.seq10",
  "hold.q1.fsm04",
  "hold.q1.fsm05",
  "hold.q1.fsm07",
  "hold.q1.fsm08",
  "hold.q1.fsm09",
  "hold.q1.fsm10",
  "hold.q1.comb04",
  "hold.q1.comb05",
  "hold.q1.comb07",
  "hold.q1.comb08",
  "hold.q1.comb09",
  "hold.q1.comb10",
  "hold.q1.org01",
  "hold.q1.org02",
  "hold.q1.org03",
  "hold.q1.org04",
  "hold.q1.org05",
  "hold.q1.org06",
  "hold.q1.org07",
  "hold.q1.org08",
  "hold.q1.org09",
  "hold.q1.org10",
  "hold.q1.mem01",
  "hold.q1.mem02",
  "hold.q1.mem03",
  "hold.q1.mem04",
  "hold.q1.mem05",
  "hold.q1.mem06",
  "hold.q1.mem07",
  "hold.q1.mem08",
  "hold.q1.mem09",
  "hold.q1.mem10",
  "hold.q1.uarch01",
  "hold.q1.uarch02",
  "hold.q1.uarch03",
  "hold.q1.uarch04",
  "hold.q1.uarch05",
  "hold.q1.uarch06",
  "hold.q1.uarch07",
  "hold.q1.uarch08",
  "hold.q1.uarch09",
  "hold.q1.uarch10",
  "hold.q1.ic01",
  "hold.q1.ic02",
  "hold.q1.ic03",
  "hold.q1.ic04",
  "hold.q1.ic05",
  "hold.q1.ic06",
  "hold.q1.ic07",
  "hold.q1.ic08",
  "hold.q1.ic09",
  "hold.q1.ic10",
] as const;

describe("gate1 held-out depth", () => {
  it("covers ten Gate-1 domains with localized held-out items", () => {
    const re = /id:\s*"(hold\.q1\.[^"]+)"[\s\S]{0,160}?domainId:\s*"([^"]+)"/g;
    const items: { id: string; domainId: string }[] = [];
    let m: RegExpExecArray | null;
    while ((m = re.exec(bank))) items.push({ id: m[1]!, domainId: m[2]! });
    expect(items.length).toBeGreaterThanOrEqual(100);
    const domains = new Set(items.map((i) => i.domainId));
    for (const d of ["cmos", "boolean_algebra", "digital_abstraction", "sequential_timing", "fsm", "combinational_hdl", "computer_org", "memory_systems", "microarchitecture", "interconnect"]) {
      expect(domains.has(d), d).toBe(true);
      expect(items.filter((i) => i.domainId === d).length).toBeGreaterThanOrEqual(6);
    }
    const cov = new Set(quizPromptCoverageIds());
    for (const id of MUST) {
      expect(cov.has(id), id).toBe(true);
      expect(quizPromptCopy({ id, domainId: "cmos", prompt: "x", keyPhrases: ["x"], minPhrases: 1 }, "pt-BR").length).toBeGreaterThan(8);
    }
  });
});
