/**
 * Interactive FSM coach — state as memory, inputs as edges.
 * Pedagogical machines for door / toggle / seq-10 / traffic labs.
 */

import type { LocaleId } from "./i18n";

export type FsmMachineId = "door" | "toggle" | "seq10" | "traffic";

export type FsmNode = {
  id: string;
  label: string;
  /** Output / meaning while sitting here (Moore-ish tip) */
  out?: string;
};

export type FsmSnap = {
  machine: FsmMachineId;
  title: string;
  nodes: FsmNode[];
  stateId: string;
  input: "0" | "1";
  lastY: string;
  blurb: string;
  whyState: string;
  trace: string[];
};

type StepResult = { stateId: string; y: string; note: string };

function doorNodes(pt: boolean): FsmNode[] {
  return [
    { id: "S0", label: "S0", out: pt ? "trancado" : "locked" },
    { id: "S1", label: pt ? "S1 · viu1" : "S1 · saw1", out: pt ? "trancado" : "locked" },
    { id: "S2", label: pt ? "S2 · viu10" : "S2 · saw10", out: pt ? "trancado" : "locked" },
    { id: "U", label: pt ? "U · aberto" : "U · open", out: pt ? "destrava" : "unlock" },
  ];
}

function stepDoor(state: string, a: "0" | "1", pt: boolean): StepResult {
  // secret pattern 1,0,1
  if (state === "U") {
    return {
      stateId: "U",
      y: "1",
      note: pt
        ? "Permanece destrancado nesta máquina-brinquedo."
        : "Stays unlocked in this toy machine.",
    };
  }
  if (state === "S0") {
    return a === "1"
      ? {
          stateId: "S1",
          y: "0",
          note: pt
            ? "Primeiro 1 lembrado — lógica combinacional sozinha esqueceria."
            : "First 1 remembered — combo logic alone would forget.",
        }
      : {
          stateId: "S0",
          y: "0",
          note: pt ? "Ainda esperando o 1 inicial." : "Still waiting for leading 1.",
        };
  }
  if (state === "S1") {
    return a === "0"
      ? {
          stateId: "S2",
          y: "0",
          note: pt ? "Viu 10 — mais um 1 abre." : "Saw 10 — one more 1 opens.",
        }
      : {
          stateId: "S1",
          y: "0",
          note: pt ? "Outro 1; ainda em 'viu 1'." : "Another 1; still in 'saw 1'.",
        };
  }
  if (state === "S2") {
    return a === "1"
      ? {
          stateId: "U",
          y: "1",
          note: pt
            ? "Padrão 101 completo — o estado conquistou o unlock."
            : "Pattern 101 complete — state earned the unlock.",
        }
      : {
          stateId: "S0",
          y: "0",
          note: pt ? "0 quebra o 101 — volta ao início." : "0 breaks 101 — back to start.",
        };
  }
  return { stateId: "S0", y: "0", note: pt ? "Reset." : "Reset." };
}

function stepToggle(state: string, t: "0" | "1", pt: boolean): StepResult {
  // edge implied by step button = rising CLK; T chooses toggle
  if (t === "0") {
    return {
      stateId: state,
      y: state === "Q1" ? "1" : "0",
      note: pt
        ? "T=0 hold — Q é memória das bordas anteriores."
        : "T=0 hold — Q is memory of previous edges.",
    };
  }
  if (state === "Q0") {
    return {
      stateId: "Q1",
      y: "1",
      note: pt
        ? "T=1 · borda de subida: Q ← ¬Q (era 0)."
        : "T=1 · rising edge: Q ← ¬Q (was 0).",
    };
  }
  return {
    stateId: "Q0",
    y: "0",
    note: pt
      ? "T=1 · borda de subida: Q ← ¬Q (era 1)."
      : "T=1 · rising edge: Q ← ¬Q (was 1).",
  };
}

function stepSeq10(state: string, a: "0" | "1", pt: boolean): StepResult {
  // Mealy: Y=1 when prev was 1 and now 0
  if (state === "S0") {
    if (a === "1")
      return {
        stateId: "S1",
        y: "0",
        note: pt
          ? "Lembrou 1 (Mealy ainda Y=0)."
          : "Remembered 1 (Mealy still Y=0).",
      };
    return {
      stateId: "S0",
      y: "0",
      note: pt ? "Idle em 0s." : "Idle on 0s.",
    };
  }
  // S1
  if (a === "0") {
    return {
      stateId: "S0",
      y: "1",
      note: pt
        ? "Mealy: prev=1, agora=0 → Y=1 na transição."
        : "Mealy hit: prev=1, now=0 → Y=1 on the transition.",
    };
  }
  return {
    stateId: "S1",
    y: "0",
    note: pt
      ? "Ainda alto; espere o 0 de descida."
      : "Still high; wait for falling 0.",
  };
}

function stepTraffic(state: string, _en: "0" | "1", pt: boolean): StepResult {
  // each step = phase tick
  if (state === "G") {
    return {
      stateId: "Y",
      y: "Y",
      note: pt
        ? "Verde → Amarelo. A fase binária avança como estado."
        : "Green → Yellow. Binary phase advances as state — Living Device lamps stay one-hot.",
    };
  }
  if (state === "Y") {
    return {
      stateId: "R",
      y: "R",
      note: pt
        ? "Amarelo → Vermelho. Nunca dois verdes no Dispositivo Vivo — códigos multi-hot ilegais evitados."
        : "Yellow → Red. Never two greens on Living Device — illegal multi-hot codes avoided.",
    };
  }
  return {
    stateId: "G",
    y: "G",
    note: pt
      ? "Vermelho → Verde. Lâmpadas decodificam dos bits de estado no Dispositivo Vivo."
      : "Red → Green. Lamps decode from state bits on Living Device.",
  };
}

export function initialFsmState(machine: FsmMachineId): string {
  if (machine === "toggle") return "Q0";
  if (machine === "traffic") return "G";
  if (machine === "seq10") return "S0";
  return "S0";
}

export function fsmNodes(machine: FsmMachineId, locale: LocaleId = "en"): FsmNode[] {
  const pt = locale === "pt-BR";
  if (machine === "door") return doorNodes(pt);
  if (machine === "toggle") {
    return [
      { id: "Q0", label: "Q=0", out: "0" },
      { id: "Q1", label: "Q=1", out: "1" },
    ];
  }
  if (machine === "seq10") {
    return [
      { id: "S0", label: "S0", out: "—" },
      { id: "S1", label: pt ? "S1 · teve1" : "S1 · had1", out: "—" },
    ];
  }
  return [
    { id: "G", label: "G", out: pt ? "verde" : "green" },
    { id: "Y", label: "Y", out: pt ? "amarelo" : "yellow" },
    { id: "R", label: "R", out: pt ? "vermelho" : "red" },
  ];
}

export function fsmTitle(machine: FsmMachineId, locale: LocaleId = "en"): string {
  const pt = locale === "pt-BR";
  if (machine === "door") return pt ? "Porta · padrão 101" : "Door · pattern 101";
  if (machine === "toggle") return pt ? "Flip-flop T" : "T flip-flop";
  if (machine === "seq10") return pt ? "Mealy · pegar 10" : "Mealy · catch 10";
  return pt ? "Fases do semáforo" : "Traffic phases";
}

export function stepFsm(
  machine: FsmMachineId,
  stateId: string,
  input: "0" | "1",
  locale: LocaleId = "en",
): StepResult {
  const pt = locale === "pt-BR";
  if (machine === "door") return stepDoor(stateId, input, pt);
  if (machine === "toggle") return stepToggle(stateId, input, pt);
  if (machine === "seq10") return stepSeq10(stateId, input, pt);
  return stepTraffic(stateId, input, pt);
}

export function buildFsmSnap(opts: {
  machine: FsmMachineId;
  stateId: string;
  input: "0" | "1";
  lastY: string;
  trace: string[];
  locale?: LocaleId;
}): FsmSnap {
  const locale = opts.locale ?? "en";
  const pt = locale === "pt-BR";
  const nodes = fsmNodes(opts.machine, locale);
  const cur = nodes.find((n) => n.id === opts.stateId) ?? nodes[0]!;
  let whyState = pt
    ? "Estado são o(s) bit(s) que lembram o que a lógica combinacional esquece — leia no Dispositivo Vivo."
    : "State is the bit(s) that remember what combinational logic forgets — read them on Living Device.";
  if (opts.machine === "door") {
    whyState = pt
      ? "Só o estado sabe 'já vimos 10' — portas só em A não conseguem. O Dispositivo Vivo carrega o histórico."
      : "Only state can know 'we already saw 10' — gates on A alone cannot. Living Device carries the history bits.";
  } else if (opts.machine === "toggle") {
    whyState = pt
      ? "Q é estado: próximo Q = T⊕Q na borda; hold entre bordas. Edge step no Dispositivo Vivo amostra Q."
      : "Q is state: next Q = T⊕Q at the clock edge; hold between edges. Edge step on Living Device samples Q.";
  } else if (opts.machine === "seq10") {
    whyState = pt
      ? "Mealy: Y depende de entrada+estado no mesmo ciclo; Moore atrasaria Y. Olhe Y no Dispositivo Vivo ao mudar entrada."
      : "Mealy: Y depends on input+state same cycle; Moore would delay Y. Watch Living Device Y as input changes.";
  } else {
    whyState = pt
      ? "Estado de fase decodifica lâmpadas mutuamente exclusivas no Dispositivo Vivo — nunca dois verdes."
      : "Phase state decodes mutually exclusive lamps on Living Device — never two greens.";
  }
  const blurb = pt
    ? `${cur.label}${cur.out ? ` · ${cur.out}` : ""} · in=${opts.input} · Y=${opts.lastY} · Dispositivo Vivo`
    : `${cur.label}${cur.out ? ` · ${cur.out}` : ""} · in=${opts.input} · Y=${opts.lastY} · Living Device`;
  return {
    machine: opts.machine,
    title: fsmTitle(opts.machine, locale),
    nodes,
    stateId: opts.stateId,
    input: opts.input,
    lastY: opts.lastY,
    blurb,
    whyState,
    trace: opts.trace.slice(-6),
  };
}

export function machineForMission(missionId: string | null | undefined): FsmMachineId | null {
  if (!missionId) return null;
  if (missionId === "sf.fsm-door") return "door";
  if (missionId === "sf.fsm-toggle") return "toggle";
  if (missionId === "sf.seq-10") return "seq10";
  if (missionId === "sf.traffic" || missionId === "sf.mutex-light") return "traffic";
  return null;
}

export function isFsmCoachMission(missionId: string | null | undefined): boolean {
  return machineForMission(missionId) != null;
}

export function inputLabel(machine: FsmMachineId, locale: LocaleId = "en"): string {
  if (machine === "toggle") return "T";
  if (machine === "traffic") return locale === "pt-BR" ? "tick" : "tick";
  return "A";
}
