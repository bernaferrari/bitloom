#!/usr/bin/env node
/**
 * Headless-ish seed pack check: resolves every starter seed → mission id.
 * Run: node apps/web/scripts/smoke-seeds.mjs
 */
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
// Parse starters + curriculum from source text (no TS loader required)
const starters = readFileSync(new URL("../src/lib/starters.ts", import.meta.url), "utf8");
const foundry = readFileSync(new URL("../src/lib/foundryCurriculum.ts", import.meta.url), "utf8");
const seedRe = /seed:\s*"([^"]+)"/g;
const idRe = /id:\s*"(sf\.[^"]+)"/g;
const seeds = new Set();
let m;
while ((m = seedRe.exec(starters))) seeds.add(m[1]);
const missions = new Set();
while ((m = idRe.exec(foundry))) missions.add(m[1]);

const map = {
  inverter: "sf.blink",
  and: "sf.and",
  "half-add": "sf.half-add",
  "rv32i-core": "sf.rv32i-sum",
  sr: "sf.fsm-door",
  "reg-hold": "sf.reg-hold",
  "timing-not": "sf.timing-delay",
  mux21: "sf.mux21",
  "fsm-toggle": "sf.fsm-toggle",
  "alu-bit": "sf.alu-bit",
  "rv-decode": "sf.rv-decode",
  "full-add": "sf.full-add",
  "cmp-eq": "sf.cmp-eq",
  "shift-reg": "sf.shift-reg",
  "rom-lut": "sf.rom-lut",
  counter2: "sf.counter2",
  "seq-10": "sf.seq-10",
  traffic: "sf.traffic",
  "edge-rise": "sf.edge-rise",
  "cmp-gt": "sf.cmp-gt",
  "setup-live": "sf.setup-live",
  "pri-enc": "sf.pri-enc",
  "sr-nor": "sf.sr-nor",
  "jk-ff": "sf.jk-ff",
  dec24: "sf.dec24",
  ring3: "sf.ring3",
  add2: "sf.add2",
  "mem-bit": "sf.mem-bit",
  counter4: "sf.counter4",
  "alu-or": "sf.alu-or",
  "branch-pc": "sf.branch-pc",
  regfile2: "sf.regfile2",
  "mutex-light": "sf.mutex-light",
  "uart-shift": "sf.uart-shift",
  gray2: "sf.gray2",
  "pla-sop": "sf.pla-sop",
  shift2: "sf.shift2",
  "alu-w4": "sf.alu-w4",
  "add-w4": "sf.add-w4",
  "reg-w4": "sf.reg-w4",
  "alu-w8": "sf.alu-w8",
  "rv32i-build": "sf.rv32i-build",
  blank: null,
};

let fail = 0;
for (const s of [...seeds].sort()) {
  if (s === "blank" || s === "or") continue;
  const mid = map[s];
  if (!mid) {
    console.error("FAIL unmapped seed", s);
    fail++;
    continue;
  }
  if (!missions.has(mid)) {
    console.error("FAIL missing mission", s, "→", mid);
    fail++;
  } else {
    console.log("ok", s, "→", mid);
  }
}
if (fail) {
  console.error(fail, "failure(s)");
  process.exit(1);
}
console.log("smoke-seeds: all", seeds.size, "starters mapped");
