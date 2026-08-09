import { createMemo, createSignal, For, Show } from "solid-js";
import { t, configuredLocale } from "../lib/i18n";
import {
  type CmosNetwork,
  type Fet,
  type ImplementationLevel,
  IMPLEMENTATION_LEVELS,
  canBeSingleStaticCmosCopy,
  checkCmosNetwork,
  cmosCellById,
  cmosCellForGate,
  elaborateCodeLine,
  elaborateExpr,
  evalCmosCell,
  levelsAvailableForType,
  pushGatesTowardCmos,
} from "../lib/implementationDepth";
import { elaborateMinispec, MINISPEC_EXAMPLES, estimateAreaDelay } from "../lib/minispec";
import { CmosNetworkCanvas } from "./CmosNetworkCanvas";

export function CmosForgePanel(props: {
  typeId: string;
  label?: string;
  code?: string;
  level: ImplementationLevel;
  onLevel: (l: ImplementationLevel) => void;
  /** Place elaborated gate net on the board. */
  onElaboratePlace?: (expr: "not" | "and" | "or" | "nand" | "nor" | "xor" | "xnor") => void;
  minispecSrc?: string;
  onMinispecPlace?: (src: string) => void;
  onCodeToCircuit?: (src: string) => void;
  onAluBitPlace?: () => void;
}) {
  const localeId = configuredLocale;
  const levels = () => levelsAvailableForType(props.typeId);
  const cell = createMemo(() => {
    if (props.typeId === "C-AND") return null; // show push path
    return cmosCellForGate(props.typeId) ?? cmosCellById("cell.inv")!;
  });
  const localeId = () => configuredLocale();
  const [stimA, setStimA] = createSignal<"0" | "1">("0");
  const [stimB, setStimB] = createSignal<"0" | "1">("0");
  const [exprKind, setExprKind] = createSignal<"not" | "and" | "or" | "nand" | "nor" | "xor" | "xnor">("nand");
  const [customFets, setCustomFets] = createSignal<Fet[] | null>(null);

  const activeCell = createMemo<CmosNetwork | null>(() => {
    if (props.level !== "cmos" && props.level !== "gate") return cell();
    const c = cmosCellForGate(props.typeId);
    if (c) return c;
    if (props.typeId === "C-CODE" && props.code) {
      const net = elaborateCodeLine(props.code.split("\n").find((l) => /=/.test(l)) ?? "");
      if (net?.gates[0]) return cmosCellForGate(net.gates[0].typeId) ?? null;
    }
    return cmosCellById("cell.inv") ?? null;
  });

  const y = createMemo(() => {
    const c = activeCell();
    if (!c) return "X";
    const inputs: Record<string, "0" | "1"> = { A: stimA() };
    if (c.inputs.includes("B")) inputs.B = stimB();
    return evalCmosCell(c, inputs);
  });

  const check = createMemo(() => {
    const c = activeCell();
    return c ? checkCmosNetwork(c) : null;
  });

  const elab = createMemo(() => {
    if (props.typeId === "C-CODE" && props.code) {
      const line = props.code.split("\n").map((l) => l.trim()).find((l) => /=/.test(l));
      return line ? elaborateCodeLine(line) : null;
    }
    const k = exprKind();
    if (k === "not") return elaborateExpr({ kind: "not", a: "A" });
    if (k === "and") return elaborateExpr({ kind: "and", a: "A", b: "B" });
    if (k === "or") return elaborateExpr({ kind: "or", a: "A", b: "B" });
    if (k === "nand") return elaborateExpr({ kind: "nand", a: "A", b: "B" });
    if (k === "xor") return elaborateExpr({ kind: "xor", a: "A", b: "B" });
    if (k === "xnor") return elaborateExpr({ kind: "xnor", a: "A", b: "B" });
    return elaborateExpr({ kind: "nor", a: "A", b: "B" });
  });

  const pushed = createMemo(() => {
    const e = elab();
    return e ? pushGatesTowardCmos(e) : null;
  });

  return (
    <div class="space-y-3" data-cmos-forge="1">
      <div>
        <div class="text-[10px] font-700 uppercase tracking-[0.08em] text-muted-foreground">
          {t("cmos.implDepth", localeId())}
        </div>
        <p class="mt-0.5 text-[11px] leading-snug text-muted-foreground" data-cmos-forge-help>
          {t("cmos.samePartDetail", localeId())}
        </p>
        <p class="mt-1 text-[10px] leading-snug text-muted-foreground" data-cmos-forge-tip>
          {t("cmos.forgeTip", localeId())}
        </p>
        <button
          type="button"
          class="cs-btn cs-btn--xs mt-1.5 w-full"
          data-cmos-forge-support-faq
          onClick={() => {
            window.dispatchEvent(
              new CustomEvent("cs:open-support", { detail: { topic: "hierarchy" } }),
            );
          }}
        >
          {t("cmos.forgeSupport", localeId())}
        </button>
        <div class="mt-2 flex flex-wrap gap-1">
          <For each={IMPLEMENTATION_LEVELS.filter((l) => levels().includes(l.id))}>
            {(l) => (
              <button
                type="button"
                class="rounded-lg border px-2 py-1 text-[10px] font-600"
                data-cmos-level={l.id}
                aria-pressed={props.level === l.id}
                classList={{
                  "border-primary/50 bg-primary/15 text-foreground": props.level === l.id,
                  "border-border/70 text-muted-foreground hover:bg-muted/40": props.level !== l.id,
                }}
                onClick={() => props.onLevel(l.id)}
              >
                {l.short}
              </button>
            )}
          </For>
        </div>
      </div>

      <Show when={props.level === "boolean" || props.level === "gate"}>
        <div class="rounded-xl border border-border/70 bg-background/40 p-2.5">
          <div class="text-[10px] font-700 uppercase tracking-[0.08em] text-muted-foreground">
            {t("cmos.elaborate", localeId())}
          </div>
          <div class="mt-1.5 flex flex-wrap gap-1">
            <For each={["not", "and", "or", "nand", "nor", "xor", "xnor"] as const}>
              {(k) => (
                <button
                  type="button"
                  class="rounded-md border border-border/60 px-1.5 py-0.5 font-mono text-[10px]"
                  data-cmos-expr={k}
                  classList={{ "bg-muted/60": exprKind() === k }}
                  onClick={() => setExprKind(k)}
                >
                  {k}
                </button>
              )}
            </For>
          </div>
          <Show when={elab()}>
            {(e) => {
              const ad = () => estimateAreaDelay(e());
              return (
              <div class="mt-2 font-mono text-[11px] text-foreground/90">
                {e().expr}
                <div class="mt-1 text-muted-foreground">
                  gates: {e().gates.map((g) => g.typeId.replace("C-", "")).join(" → ")}
                </div>
                <div class="mt-1 text-[10px] text-violet-200/80">
                  area≈{ad().area} · delay≈{ad().delay} · n={ad().gateCount}
                </div>
              </div>
            );}}
          </Show>
          <Show when={pushed()}>
            {(p) => (
              <div class="mt-2 rounded-lg border border-violet-500/25 bg-violet-500/10 px-2 py-1.5 text-[11px]">
                <div class="font-600 text-violet-100/90">{t("cmos.push", configuredLocale())}</div>
                <div class="mt-0.5 text-muted-foreground">
                  {p().net.gates.map((g) => g.typeId.replace("C-", "")).join(" + ")}
                </div>
                <For each={p().warnings}>{(w) => <div class="mt-0.5 text-[10px] text-amber-100/80">{w}</div>}</For>
              </div>
            )}
          </Show>
          <Show when={props.onElaboratePlace}>
            <button
              type="button"
              class="cs-btn cs-btn--sm mt-2 w-full"
              onClick={() => props.onElaboratePlace?.(exprKind())}
            >
              {t("cmos.placeElaborated", localeId())}
            </button>
          </Show>
          <Show when={props.onCodeToCircuit}>
            <button
              type="button"
              class="cs-btn cs-btn--sm mt-1.5 w-full"
              data-code-to-circuit
              onClick={() =>
                props.onCodeToCircuit?.(
                  props.code ||
                    (exprKind() === "not" ? "y = not a" : `y = a ${exprKind()} b`),
                )
              }
            >
              {t("cmos.codeToCircuit", localeId())}
            </button>
          </Show>
          <Show when={props.onAluBitPlace}>
            <button type="button" class="cs-btn cs-btn--ghost cs-btn--sm mt-1.5 w-full" onClick={() => props.onAluBitPlace?.()}>
              {t("cmos.nestAlu", localeId())}
            </button>
          </Show>
          <div class="mt-2">
            <div class="text-[10px] font-700 uppercase tracking-[0.08em] text-muted-foreground">{t("cmos.minispec", configuredLocale())}</div>
            <For each={MINISPEC_EXAMPLES}>
              {(ex) => (
                <button
                  type="button"
                  class="mt-1 w-full rounded-lg border border-border/50 px-2 py-1 text-left font-mono text-[9px] text-muted-foreground hover:bg-muted/30"
                  onClick={() => {
                    const r = elaborateMinispec(ex);
                    if (r && props.onMinispecPlace) props.onMinispecPlace(ex);
                  }}
                >
                  {ex.split("\n")[0]}
                </button>
              )}
            </For>
          </div>
        </div>
      </Show>

      <Show when={props.level === "cmos" && activeCell()}>
        {(c) => (
          <div class="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-2.5" data-cmos-network>
            <div class="flex items-center justify-between gap-2">
              <div class="text-[10px] font-700 uppercase tracking-[0.08em] text-emerald-200/90">
                CMOS Forge · {c().title}
              </div>
              <span class="font-mono text-[10px] text-muted-foreground">{c().fetCount} FETs</span>
            </div>
            <div class="mt-2">
              <CmosNetworkCanvas
                cell={c()}
                stim={
                  c().inputs.includes("B")
                    ? { A: stimA(), B: stimB() }
                    : { A: stimA() }
                }
                {...(customFets() ? { fets: customFets()! } : {})}
              />
            </div>
            <div class="mt-2 grid grid-cols-2 gap-2 text-[10px]">
              <div class="rounded-lg border border-sky-500/30 bg-sky-500/10 p-2">
                <div class="font-700 text-sky-100/90">{t("cmos.pmos", configuredLocale())}</div>
                <For each={c().fets.filter((f) => f.kind === "pmos")}>
                  {(f) => (
                    <div class="mt-1 font-mono text-muted-foreground">
                      {f.id}: g={f.gate} · {f.a}—{f.b}
                    </div>
                  )}
                </For>
              </div>
              <div class="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2">
                <div class="font-700 text-amber-100/90">{t("cmos.nmos", configuredLocale())}</div>
                <For each={c().fets.filter((f) => f.kind === "nmos")}>
                  {(f) => (
                    <div class="mt-1 font-mono text-muted-foreground">
                      {f.id}: g={f.gate} · {f.a}—{f.b}
                    </div>
                  )}
                </For>
              </div>
            </div>

            <div class="mt-2 flex flex-wrap items-center gap-2">
              <span class="text-[10px] text-muted-foreground">{t("cmos.stimulus", configuredLocale())}</span>
              <button type="button" class="cs-btn cs-btn--sm font-mono" data-cmos-stim-a onClick={() => setStimA(stimA() === "0" ? "1" : "0")}>
                A={stimA()}
              </button>
              <Show when={c().inputs.includes("B")}>
                <button type="button" class="cs-btn cs-btn--sm font-mono" data-cmos-stim-b onClick={() => setStimB(stimB() === "0" ? "1" : "0")}>
                  B={stimB()}
                </button>
              </Show>
              <span class="font-mono text-[12px] font-600">Y = {y()}</span>
            </div>

            <Show when={check()}>
              {(ch) => (
                <div
                  class="mt-2 rounded-lg px-2 py-1.5 text-[11px]"
                  classList={{
                    "border border-emerald-500/30 bg-emerald-500/10": ch().ok,
                    "border border-amber-500/30 bg-amber-500/10": !ch().ok,
                  }}
                >
                  Network check: {ch().ok ? "complementary structure OK" : "issues"}
                  <For each={ch().notes}>{(n) => <div class="text-muted-foreground">{n}</div>}</For>
                </div>
              )}
            </Show>

            <ul class="mt-2 list-disc space-y-0.5 pl-4 text-[11px] text-muted-foreground">
              <For each={c().notes}>{(n) => <li>{n}</li>}</For>
            </ul>
            <button
              type="button"
              class="cs-btn cs-btn--ghost cs-btn--sm mt-2 w-full"
              onClick={() => {
                const base = c().fets.map((f) => ({ ...f }));
                setCustomFets(base);
              }}
            >
              {t("cmos.editFetList", localeId())}
            </button>
            <Show when={customFets()}>
              {(fets) => (
                <div class="mt-2 space-y-1 rounded-lg border border-border/50 p-2">
                  <For each={fets()}>
                    {(f, i) => (
                      <div class="flex flex-wrap items-center gap-1 font-mono text-[10px]">
                        <select
                          class="cs-fig-input max-w-[4.5rem]"
                          value={f.kind}
                          onChange={(e) => {
                            const next = fets().map((x) => ({ ...x }));
                            next[i()] = { ...next[i()]!, kind: e.currentTarget.value as "nmos" | "pmos" };
                            setCustomFets(next);
                          }}
                        >
                          <option value="pmos">pMOS</option>
                          <option value="nmos">nMOS</option>
                        </select>
                        <span>g=</span>
                        <input
                          class="cs-fig-input max-w-[3rem]"
                          value={f.gate}
                          onInput={(e) => {
                            const next = fets().map((x) => ({ ...x }));
                            next[i()] = { ...next[i()]!, gate: e.currentTarget.value };
                            setCustomFets(next);
                          }}
                        />
                        <input
                          class="cs-fig-input max-w-[3rem]"
                          value={f.a}
                          onInput={(e) => {
                            const next = fets().map((x) => ({ ...x }));
                            next[i()] = { ...next[i()]!, a: e.currentTarget.value };
                            setCustomFets(next);
                          }}
                        />
                        <span>—</span>
                        <input
                          class="cs-fig-input max-w-[3rem]"
                          value={f.b}
                          onInput={(e) => {
                            const next = fets().map((x) => ({ ...x }));
                            next[i()] = { ...next[i()]!, b: e.currentTarget.value };
                            setCustomFets(next);
                          }}
                        />
                      </div>
                    )}
                  </For>
                  <button
                    type="button"
                    class="text-[10px] text-primary"
                    onClick={() =>
                      setCustomFets([
                        ...(fets() ?? []),
                        { id: `x${Date.now()}`, kind: "nmos", gate: "A", a: "Y", b: "GND" },
                      ])
                    }
                  >
                    {t("cmos.addFet", localeId())}
                  </button>
                </div>
              )}
            </Show>
          </div>
        )}
      </Show>

      <div class="rounded-xl border border-border/60 bg-background/30 p-2.5 text-[11px]">
        <div class="text-[10px] font-700 uppercase tracking-[0.08em] text-muted-foreground">
          {t("cmos.singleStatic", localeId())}
        </div>
        <For each={["NOT", "NAND", "NOR", "AND", "OR", "XOR", "XNOR"] as const}>
          {(fn) => {
            const r = canBeSingleStaticCmosCopy(fn, configuredLocale());
            return (
              <div class="mt-1 flex gap-2 border-t border-border/40 py-1">
                <span class="w-10 font-mono font-600">{fn}</span>
                <span classList={{ "text-emerald-300/90": r.ok, "text-amber-200/80": !r.ok }}>{r.yesNo}</span>
                <span class="text-muted-foreground">{r.reason}</span>
              </div>
            );
          }}
        </For>
      </div>
    </div>
  );
}
