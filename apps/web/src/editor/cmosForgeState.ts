import { createMemo, createSignal } from "solid-js";
import {
  type CmosNetwork,
  type Fet,
  type ImplementationLevel,
  checkCmosNetwork,
  evalCmosCell,
  pushGatesTowardCmos,
} from "../lib/implementationDepth";
import {
  CMOS_EXPR_KINDS,
  forgeStimInputs,
  resolveActiveCell,
  resolveElaboratedNet,
} from "./cmosForgeModel";

export function createCmosForgeState(opts: {
  typeId: () => string;
  level: () => ImplementationLevel;
  code: () => string | undefined;
}) {
  const [stimA, setStimA] = createSignal<"0" | "1">("0");
  const [stimB, setStimB] = createSignal<"0" | "1">("0");
  const [exprKind, setExprKind] = createSignal<(typeof CMOS_EXPR_KINDS)[number]>("nand");
  const [customFets, setCustomFets] = createSignal<Fet[] | null>(null);

  const activeCell = createMemo<CmosNetwork | null>(() =>
    resolveActiveCell({ typeId: opts.typeId(), level: opts.level(), code: opts.code() }),
  );
  const y = createMemo(() => {
    const c = activeCell();
    if (!c) return "X";
    return evalCmosCell(c, forgeStimInputs(c.inputs, stimA(), stimB()));
  });
  const check = createMemo(() => {
    const c = activeCell();
    return c ? checkCmosNetwork(c) : null;
  });
  const elab = createMemo(() =>
    resolveElaboratedNet({ typeId: opts.typeId(), code: opts.code(), exprKind: exprKind() }),
  );
  const pushed = createMemo(() => {
    const e = elab();
    return e ? pushGatesTowardCmos(e) : null;
  });

  return {
    stimA,
    setStimA,
    stimB,
    setStimB,
    exprKind,
    setExprKind,
    customFets,
    setCustomFets,
    activeCell,
    y,
    check,
    elab,
    pushed,
  };
}
