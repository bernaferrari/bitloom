/**
 * Core Lab run coach — execute demo programs on the teaching RV core (MIT RUN track).
 */

import type { LocaleId } from "./i18n";
import {
  checkExpect,
  DEMO_PROGRAMS,
  runProgram,
  type RunMode,
  type RunResult,
} from "./rv32iMini";

export type CoreDemoId = "sum3" | "xor_swap" | "branch_count" | "load_use";

export type CoreRunSnap = {
  demoId: CoreDemoId;
  title: string;
  source: string;
  mode: RunMode;
  result: RunResult | null;
  expectOk: boolean | null;
  expectLine: string;
  blurb: string;
  takeaway: string;
};

const DEMO_TITLE_PT: Record<CoreDemoId, string> = {
  sum3: "Soma 1..3",
  xor_swap: "Swap via XOR",
  branch_count: "Contagem com branch",
  load_use: "Load-use no pipe",
};

function demoById(id: CoreDemoId) {
  return DEMO_PROGRAMS.find((d) => d.id === id) ?? DEMO_PROGRAMS[0]!;
}

export function buildCoreRunSnap(opts: {
  demoId: CoreDemoId;
  mode: RunMode;
  /** when true, execute; otherwise show armed state */
  ran: boolean;
  locale?: LocaleId;
}): CoreRunSnap {
  const pt = opts.locale === "pt-BR";
  const demo = demoById(opts.demoId);
  let result: RunResult | null = null;
  let expectOk: boolean | null = null;
  let expectLine = demo.expect
    ? Object.entries(demo.expect)
        .map(([r, v]) => `x${r}=${v}`)
        .join(" · ")
    : pt
      ? "(sem expect)"
      : "(no expect)";
  if (opts.ran) {
    result = runProgram(demo.source, opts.mode, { maxSteps: 200 });
    if (demo.expect) {
      const c = checkExpect(result, demo.expect);
      expectOk = c.ok;
      if (!c.ok) {
        expectLine = c.mismatches
          .map((m) =>
            pt
              ? `x${m.reg} quer ${m.want} obteve ${m.got}`
              : `x${m.reg} want ${m.want} got ${m.got}`,
          )
          .join(" · ");
      } else {
        expectLine = (pt ? "PASSOU " : "PASS ") + expectLine;
      }
    }
  }
  let blurb = pt
    ? "Core Lab roda um subconjunto minúsculo de RV32I no Dispositivo Vivo — a prova é o estado dos regs, não uma captura de tela."
    : "Core Lab runs a tiny RV32I subset on Living Device — proof is register state, not a screenshot.";
  if (opts.demoId === "sum3") {
    blurb = pt
      ? "Soma 1..3 no Dispositivo Vivo: li três constantes, some em x5. Sucesso é x5=6 após halt."
      : "Sum 1..3 on Living Device: li three constants, add into x5. Success is x5=6 after halt.";
  } else if (opts.demoId === "load_use") {
    blurb = pt
      ? "Modo pipe no Dispositivo Vivo pode stall em load-use — ciclos > instruções, CPI > 1."
      : "Pipe mode on Living Device may stall on load-use — cycles > instructions, CPI > 1.";
  } else if (opts.demoId === "branch_count") {
    blurb = pt
      ? "Branches direcionam o PC — conte voltas do loop em x4."
      : "Branches steer PC on Living Device — count loop trips in x4.";
  } else if (opts.demoId === "xor_swap") {
    blurb = pt
      ? "Swap via XOR sem temp — confira o estado final dos regs."
      : "XOR swap without a temp on Living Device — check final register state.";
  }
  const takeaway = result
    ? pt
      ? `Rodou ${result.instructions} inst · ${result.cycles} cic · CPI ${result.cpi.toFixed(2)}${
          result.stalls ? ` · stalls ${result.stalls}` : ""
        }`
      : `Ran ${result.instructions} inst · ${result.cycles} cyc · CPI ${result.cpi.toFixed(2)}${
          result.stalls ? ` · stalls ${result.stalls}` : ""
        }`
    : pt
      ? "Aperte Run no core de ensino — aritmética no papel não conta."
      : "Press Run on the Living Device teaching core — paper arithmetic doesn't count.";
  const title = pt
    ? (DEMO_TITLE_PT[opts.demoId as CoreDemoId] ?? demo.title)
    : demo.title;
  return {
    demoId: opts.demoId as CoreDemoId,
    title,
    source: demo.source.trim(),
    mode: opts.mode,
    result,
    expectOk,
    expectLine,
    blurb,
    takeaway,
  };
}

export function nextCoreDemo(id: CoreDemoId): CoreDemoId {
  const order: CoreDemoId[] = ["sum3", "xor_swap", "branch_count", "load_use"];
  return order[(order.indexOf(id) + 1) % order.length]!;
}

export function isCoreRunCoachMission(
  missionId: string | null | undefined,
): boolean {
  if (!missionId) return false;
  if (missionId === "sf.rv32i-sum" || missionId === "sf.cpi-reflect") return true;
  return /rv32i-sum|core.?lab|sum.?1/i.test(missionId);
}
