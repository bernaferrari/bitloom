import { describe, expect, it } from "vitest";
import { encodeShare } from "../state/share";
import { counter4, fullAdder, ringOscillator } from "./fixtures";
import {
  SpecError,
  SubmissionError,
  grade,
  gradeInBrowser,
  loadSubmission,
  parseLogisimVectors,
  parseSpec,
  parseValue,
  toGradescope,
  type GradeSpec,
} from "./index";

const ADDER_VECTORS = `# full adder, Logisim-evolution format
A B Cin S Cout
0 0 0 0 0
0 0 1 1 0
0 1 0 1 0
0 1 1 0 1
1 0 0 1 0
1 0 1 0 1
1 1 0 0 1
1 1 1 1 1
`;

const COUNTER: GradeSpec = parseSpec(JSON.stringify({
  title: "4-bit counter",
  tests: [
    { name: "Reset", points: 2, steps: [{ set: { RST: 1, EN: 1 }, tick: 1, expect: { Q: 0 } }] },
    {
      name: "Counts and wraps", points: 3, steps: [
        { set: { RST: 1 }, tick: 1 },
        { set: { RST: 0, EN: 1 }, tick: 1, expect: { Q: 1 } },
        { tick: 4, expect: { Q: "0x5" } },
        { tick: 10, expect: { Q: 15 } },
        { tick: 1, expect: { Q: "0000" }, note: "wraps" },
      ],
    },
    { name: "Holds", points: 1, steps: [{ set: { RST: 1 }, tick: 1 }, { set: { RST: 0, EN: 1 }, tick: 2 }, { set: { EN: 0 }, tick: 5, expect: { Q: 2 } }] },
  ],
}));

describe("values", () => {
  it("reads binary, hex, octal, decimal and don't-cares", () => {
    expect(parseValue("1010", 4)).toEqual({ v: 10, care: 15 });
    expect(parseValue("0xA", 4)).toEqual({ v: 10, care: 15 });
    expect(parseValue("0o12", 4)).toEqual({ v: 10, care: 15 });
    expect(parseValue("0d10", 4)).toEqual({ v: 10, care: 15 });
    expect(parseValue(10, 4)).toEqual({ v: 10, care: 15 });
    expect(parseValue(-1, 4)).toEqual({ v: 15, care: 15 });
    expect(parseValue("x", 8)).toEqual({ v: 0, care: 0 });
    expect(parseValue("1x0x", 4)).toEqual({ v: 8, care: 10 });
    expect(parseValue("0xx1", 8)).toEqual({ v: 1, care: 15 });
    expect(parseValue("0xFFFFFFFF", 32)).toEqual({ v: 0xffffffff, care: 0xffffffff });
  });

  it("refuses values that don't fit or are ambiguous", () => {
    expect(() => parseValue(16, 4)).toThrow(/does not fit in 4 bits/);
    expect(() => parseValue("10101", 4)).toThrow(/5 binary digits/);
    expect(() => parseValue("12", 4)).toThrow(/0d12 for decimal/);
  });
});

describe("Logisim test vectors", () => {
  it("parses a header with widths, comments and rows", () => {
    const table = parseLogisimVectors("# c\nA[4] B[4] Sum[5]\n0x3 0d4 0b00111 # row\n");
    expect(table.pins).toEqual([{ name: "A", width: 4 }, { name: "B", width: 4 }, { name: "Sum", width: 5 }]);
    expect(table.rows).toEqual([{ values: { A: "0x3", B: "0d4", Sum: "0b00111" }, line: 3 }]);
  });

  it("points at the line of a broken row", () => {
    expect(() => parseLogisimVectors("A B\n0 1\n0 1 1\n")).toThrow(/line 3: row has 3 values, but the header names 2 pins/);
    expect(() => parseLogisimVectors("A[2]\n111\n")).toThrow(SpecError);
  });
});

describe("combinational grading", () => {
  it("passes a correct full adder with full marks and real metrics", () => {
    const result = grade(fullAdder(), parseSpec(ADDER_VECTORS));
    expect(result.score).toBe(8);
    expect(result.maxScore).toBe(8);
    expect(result.tests[0]).toMatchObject({ passed: true, points: 8, checks: { passed: 8, total: 8 } });
    expect(result.metrics.gates).toBe(5);
    expect(result.metrics.ps).toBeGreaterThan(0);
    expect(result.metrics.um2).toBeGreaterThan(0);
  });

  it("explains a failing row and gives partial credit for vectors", () => {
    const result = grade(fullAdder({ carryBug: true }), parseSpec(ADDER_VECTORS));
    const test = result.tests[0]!;
    expect(test.passed).toBe(false);
    expect(test.points).toBe(6);
    expect(test.message).toBe("Row A=0 B=1 Cin=1 (line 6): expected Cout=1, got 0");
    expect(test.expected).toEqual({ S: "0", Cout: "1" });
    expect(test.got).toEqual({ S: "0", Cout: "0" });
  });

  it("is all-or-nothing unless a test asks for partial credit", () => {
    const spec = parseSpec(JSON.stringify({ tests: [{ name: "Adder", points: 4, inputs: ["A", "B", "Cin"], outputs: ["S", "Cout"], rows: [[0, 1, 1, 0, 1], [1, 1, 1, 1, 1]] }] }));
    expect(grade(fullAdder({ carryBug: true }), spec).score).toBe(0);
    expect(grade(fullAdder(), spec).score).toBe(4);
  });

  it("ignores don't-care outputs", () => {
    const spec = parseSpec("A B Cin S Cout\n0 1 1 x 1\n1 1 1 1 x\n");
    expect(grade(fullAdder(), spec).score).toBe(2);
    // The buggy carry only shows when Cout is checked.
    expect(grade(fullAdder({ carryBug: true }), parseSpec("A B Cin S Cout\n0 1 1 0 x\n")).score).toBe(1);
  });

  it("reads rows as objects and set/expect pairs", () => {
    const spec = parseSpec(JSON.stringify({ tests: [
      { name: "flat", rows: [{ A: 1, B: 1, Cin: 0, Cout: 1 }] },
      { name: "pairs", rows: [{ set: { A: 1, B: 0, Cin: 0 }, expect: { S: 1 } }] },
    ] }));
    expect(grade(fullAdder(), spec).tests.map((t) => t.passed)).toEqual([true, true]);
  });
});

describe("pins", () => {
  it("suggests the label a student probably meant", () => {
    const result = grade(fullAdder({ carryLabel: "cout" }), parseSpec(ADDER_VECTORS));
    expect(result.tests[0]!.message).toBe("Pin 'Cout' not found. Did you name it 'cout'? Names must match exactly, capitals included.");
    expect(result.problems).toHaveLength(1);
  });

  it("lists the circuit's pins when nothing is close", () => {
    const result = grade(fullAdder(), parseSpec("A B Overflow\n0 0 0\n"));
    expect(result.tests[0]!.message).toBe("Pin 'Overflow' not found. Your circuit's pins: 'A', 'B', 'Cin', 'S', 'Cout'.");
  });

  it("reports a wrong width with the fix", () => {
    const result = grade(fullAdder(), parseSpec("A B Cin S[4] Cout\n0 0 0 0 0\n"));
    expect(result.tests[0]!.message).toBe("Pin 'S' is 1 bit wide, but the tests expect 4 bits. Use a Display with Bits = 4.");
  });

  it("reports a pin used the wrong way round", () => {
    const spec = parseSpec(JSON.stringify({ tests: [{ name: "t", inputs: ["S"], outputs: ["Cout"], rows: [[0, 0]] }] }));
    expect(grade(fullAdder(), spec).tests[0]!.message).toMatch(/^Pin 'S' is an output in your circuit, but the tests use it as an input\. Use a Switch named 'S'\./);
  });

  it("names a missing circuit and lists the ones there are", () => {
    const spec = parseSpec(JSON.stringify({ circuit: "Adder4", tests: [{ name: "t", rows: [{ A: 0 }] }] }));
    const result = grade(fullAdder(), spec);
    expect(result.score).toBe(0);
    expect(result.problems[0]).toBe("Circuit 'Adder4' not found. Your circuits: 'Full adder'. Rename the circuit the tests are for to 'Adder4'.");
  });
});

describe("sequential grading", () => {
  it("passes a counter on its Clock part", () => {
    const result = grade(counter4(), COUNTER);
    expect(result.tests.map((t) => [t.name, t.passed])).toEqual([["Reset", true], ["Counts and wraps", true], ["Holds", true]]);
    expect(result.score).toBe(6);
  });

  it("drives a clock input named CLK the same way", () => {
    expect(grade(counter4({ clockPart: false }), COUNTER).score).toBe(6);
  });

  it("says which step went wrong", () => {
    const result = grade(counter4({ stepBy: 2 }), COUNTER);
    expect(result.tests[1]!.message).toBe("Step 2, after 2 clock cycles with RST=0 EN=1: expected Q=1 (0001), got 2 (0010)");
    expect(result.tests[0]!.passed).toBe(true);
  });

  it("explains a missing clock", () => {
    const result = grade(fullAdder(), parseSpec(JSON.stringify({ tests: [{ name: "t", steps: [{ tick: 1, expect: { S: 0 } }] }] })));
    expect(result.tests[0]!.message).toMatch(/no Clock part and no input named 'CLK'/);
  });

  it("stops at the clock-cycle budget", () => {
    const spec = parseSpec(JSON.stringify({ tests: [{ name: "long", timeout: { ticks: 10 }, steps: [{ set: { EN: 1 }, tick: 50, expect: { Q: 2 } }] }] }));
    expect(grade(counter4(), spec).tests[0]!.message).toBe("Stopped after 10 clock cycles, the limit for this test.");
  });

  it("stops at the time budget", () => {
    let t = 0;
    const spec = parseSpec(JSON.stringify({ tests: [{ name: "slow", timeout: { ms: 5 }, steps: [{ tick: 1 }, { tick: 1 }, { tick: 1, expect: { Q: 0 } }] }] }));
    const result = grade(counter4(), spec, { now: () => (t += 3) });
    expect(result.tests[0]!.message).toMatch(/^Stopped after 5 ms/);
  });
});

describe("oscillation", () => {
  it("fails with a clear message instead of hanging", () => {
    const spec = parseSpec(JSON.stringify({ tests: [{ name: "Loop", rows: [{ EN: 0, Y: 1 }, { EN: 1, Y: 0 }] }] }));
    const test = grade(ringOscillator(), spec).tests[0]!;
    expect(test.passed).toBe(false);
    expect(test.message).toMatch(/^After setting EN=1: The circuit never settles/);
  });
});

describe("bonus and Gradescope", () => {
  const spec = parseSpec(JSON.stringify({
    title: "Full adder",
    tests: [{ name: "Truth table", points: 8, partial: true, vectors: ADDER_VECTORS, visibility: "after_due_date" }],
    bonus: { maxGates: { limit: 5, points: 1 }, maxPs: { limit: 1, points: 1 } },
  }));

  it("adds bonus points beyond the maximum", () => {
    const result = grade(fullAdder(), spec);
    expect(result.maxScore).toBe(8);
    expect(result.score).toBe(9);
    expect(result.tests.slice(1).map((t) => [t.name, t.passed])).toEqual([["Bonus: at most 5 gates", true], ["Bonus: at most 1 ps", false]]);
  });

  it("writes Gradescope's results.json shape", () => {
    const json = toGradescope(grade(fullAdder({ carryBug: true }), spec), { executionTime: 12, leaderboard: true });
    expect(json).toMatchObject({ score: 6, execution_time: 12, output_format: "text" });
    expect(json.tests[0]).toEqual({
      name: "Truth table", number: "1", score: 6, max_score: 8, status: "failed", visibility: "after_due_date",
      output: "Row A=0 B=1 Cin=1: expected Cout=1, got 0\nRow A=1 B=0 Cin=1: expected Cout=1, got 0",
    });
    expect(json.tests[1]).toMatchObject({ name: "Bonus: at most 5 gates", score: 0, max_score: 1, tags: ["bonus"] });
    expect(json.leaderboard?.map((l) => l.name)).toEqual(["Gates", "Clock period (ps)", "Area (µm²)"]);
    for (const t of json.tests) expect(Object.keys(t).sort()).toEqual(expect.arrayContaining(["max_score", "name", "output", "score", "visibility"]));
  });
});

describe("specs", () => {
  it("refuses broken specs with a path to the problem", () => {
    expect(() => parseSpec('{"tests": []}')).toThrow(/non-empty "tests"/);
    expect(() => parseSpec('{"tests": [{"name": "a", "rows": [[1]]}]}')).toThrow(/tests\[0\] \("a"\)\.rows\[0\]: a positional row needs "inputs" and "outputs"/);
    expect(() => parseSpec('{"tests": [{"name": "a", "steps": [{"tock": 1}]}]}')).toThrow(/unknown key tock/);
    expect(() => parseSpec('{"tests": [{"name": "a", "inputs": ["A[2]"], "outputs": ["Y"], "rows": [[7, 0]]}]}')).toThrow(/does not fit in 2 bits/);
  });

  it("gradeInBrowser returns the same result as grade, and spec errors as text", () => {
    const browser = gradeInBrowser(fullAdder(), ADDER_VECTORS);
    expect(browser.ok && browser.result).toEqual(grade(fullAdder(), parseSpec(ADDER_VECTORS)));
    expect(browser.ok && browser.text).toMatch(/^8\/8 points/);
    const broken = gradeInBrowser(fullAdder(), "A B\n0\n");
    expect(broken).toEqual({ ok: false, error: expect.stringMatching(/line 2: row has 1 value/) });
  });
});

describe("submissions", () => {
  it("opens .forge.json files and share links", async () => {
    const project = fullAdder();
    const file = await loadSubmission(JSON.stringify(project, null, 2));
    expect(file.format).toBe("forge-json");
    expect(grade(file.project, parseSpec(ADDER_VECTORS)).score).toBe(8);
    const body = await encodeShare({ kind: "circuit", project });
    for (const text of [`https://forge.example/#/s/${body}`, `#/s/${body}`, body]) {
      const shared = await loadSubmission(text);
      expect(shared.format).toBe("share-link");
      expect(grade(shared.project, parseSpec(ADDER_VECTORS)).score).toBe(8);
    }
  });

  it("says what is wrong with an unreadable submission", async () => {
    await expect(loadSubmission("{ nope")).rejects.toThrow(/not valid JSON/);
    await expect(loadSubmission('{"circuits": {}}')).rejects.toThrow(/damaged or incomplete/);
    await expect(loadSubmission("#/s/AAAA")).rejects.toThrow(SubmissionError);
    await expect(loadSubmission("<project/>")).rejects.toThrow(/\.circ files can't be graded here/);
  });

  it("passes a .circ to the importer it is given", async () => {
    const loaded = await loadSubmission("<?xml version='1.0'?><project/>", { importCirc: () => () => ({ project: fullAdder(), report: { warnings: ["Dropped a Tunnel"] } }) });
    expect(loaded).toMatchObject({ format: "logisim-circ", notes: ["Dropped a Tunnel"] });
  });
});

it("refuses to grade an incomplete Logisim conversion", async () => {
  await expect(loadSubmission("<project/>", { importCirc: () => () => ({ project: fullAdder(), report: { errors: ["RAM mode is unsupported"], warnings: [] } }) })).rejects.toThrow("cannot be graded completely");
});
