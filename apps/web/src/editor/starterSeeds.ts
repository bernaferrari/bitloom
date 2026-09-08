/**
 * Starter board seeds — extracted from CircuitStudio for maintainability.
 * Call with host bindings (place/addWire/fit/sim).
 */
import type { CircuitBinding } from "@signal-foundry/collab";
import { addWire, listComponents, placeComponent } from "@signal-foundry/collab";
import { layoutCodeBlock, parseCodeBlock } from "@signal-foundry/simulator-js";
import { coachToastCopy } from "../lib/coachToastCopy";
import { configuredLocale, uiText as t } from "../lib/i18n";
import type { Logic } from "@signal-foundry/simulator-js";
import type { AnalyticsEvent } from "../lib/analytics";
import type { DesignRailTab } from "./designRailModel";

export type StarterSeedHost = {
  binding: CircuitBinding;
  setStatus: (s: string) => void;
  setSeededEmpty?: (v: boolean) => void;
  fitCircuitToView: () => void;
  refresh: () => void;
  runSim: () => void;
  /** Optional: arm palette place tool after I/O-only seeds */
  armPlaceType?: (typeId: string) => void;
  /** optional SR init drives */
  setInputDrives?: (
    next: Record<string, Logic> | ((prev: Record<string, Logic>) => Record<string, Logic>),
  ) => void;
  inputDrives?: () => Record<string, Logic>;
  track?: (event: Extract<AnalyticsEvent, { type: "wire_add" | "component_place" }>) => void;
  setInspectorTab?: (tab: DesignRailTab) => void;
  setSelectedIds?: (ids: string[]) => void;
  setRightPanelOpen?: (open: boolean) => void;
  seedDemo?: () => void;
};

let starterSeedAppliedKindByCircuit = new Map<string, string>();

export function resetStarterSeedGuard(): void {
  starterSeedAppliedKindByCircuit = new Map<string, string>();
}

export function applyStarterSeed(host: StarterSeedHost, kind: string): void {
  const binding = host.binding;
  if (!binding) return;
  const setStatus = host.setStatus;
  const setSeededEmpty = host.setSeededEmpty ?? (() => {});
  const fitCircuitToView = host.fitCircuitToView;
  const refresh = host.refresh;
  const runSim = host.runSim;
  const track = host.track ?? (() => {});
  const setInspectorTab = host.setInspectorTab ?? (() => {});
  const setSelectedIds = host.setSelectedIds ?? ((_ids: string[]) => {});
  const setRightPanelOpen = host.setRightPanelOpen ?? ((_o: boolean) => {});
  const seedInverterIo = () => {
    for (const [typeId, x, label] of [["C-INPUT", 230, "A"], ["C-LED", 450, "Y"]] as const) {
      placeComponent(binding, typeId, { x, y: 260 }, { label });
    }
  };
  const seedDemo =
    host.seedDemo ??
    (() =>
      setStatus(
        coachToastCopy(
          "Unknown starter seed: {kind} — blank board · Living Device",
          configuredLocale(),
        ).replace("{kind}", String(kind)),
      ));
  // A project can request its starter from more than one mount/hydration path.
  // Claim the seed before branching so every starter (including early-return
  // starters) is idempotent. Hydration can recreate the CircuitBinding wrapper,
  // so key by the stable circuit id rather than by object identity.
  const seedScope = String(binding.circuitId);
  const seedKey = kind === "inverter" || kind === "not" || kind === "blink" ? "first-light" : kind;
  if (
    starterSeedAppliedKindByCircuit.get(seedScope) === seedKey &&
    listComponents(binding).length > 0
  ) {
    return;
  }
  starterSeedAppliedKindByCircuit.set(seedScope, seedKey);

  if (kind === "store-fwd") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 140 }, { label: "ST_V" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 240 }, { label: "TAG_EQ" });
    placeComponent(binding, "C-LED", { x: 640, y: 180 }, { label: "FWD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Store-forward — FWD=ST_V∧TAG_EQ (younger load hits store buf) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "fifo-flag") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 140 }, { label: "WR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 240 }, { label: "RD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 340 }, { label: "CNT0" });
    placeComponent(binding, "C-LED", { x: 660, y: 140 }, { label: "EMPTY" });
    placeComponent(binding, "C-LED", { x: 660, y: 280 }, { label: "FULL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "FIFO flags — EMPTY=¬CNT0, FULL=CNT0 (1-deep toy) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-NOT");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "jal-link") {
    placeComponent(binding, "C-INPUT", { x: 100, y: 140 }, { label: "PC0" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 240 }, { label: "PC1" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 340 }, { label: "JAL" });
    placeComponent(binding, "C-LED", { x: 660, y: 140 }, { label: "L0" });
    placeComponent(binding, "C-LED", { x: 660, y: 280 }, { label: "L1" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "JAL link — when JAL, L=PC+1 else hold 0 (toy link) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "rotate2") {
    placeComponent(binding, "C-INPUT", { x: 100, y: 140 }, { label: "A0" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 240 }, { label: "A1" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 340 }, { label: "R" });
    placeComponent(binding, "C-LED", { x: 660, y: 140 }, { label: "Y0" });
    placeComponent(binding, "C-LED", { x: 660, y: 280 }, { label: "Y1" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Rotate2 — R=0 pass; R=1 rotate left (wrap) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-MUX2");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mesi-m") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "E" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "W" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "M" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MESI M — enter Modified on exclusive write: M=E∧W · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "cla-cout") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 140 }, { label: "G" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 240 }, { label: "P" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 340 }, { label: "Cin" });
    placeComponent(binding, "C-LED", { x: 640, y: 220 }, { label: "Cout" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "CLA Cout — Cout=G∨(P∧Cin) parallel carry · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "rob-ready") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "BUSY" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SRC_RDY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ISSUE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ROB/scoreboard issue — ISSUE=SRC_RDY∧¬BUSY · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tri-read") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 140 }, { label: "D" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 240 }, { label: "OE" });
    placeComponent(binding, "C-LED", { x: 640, y: 140 }, { label: "Y" });
    placeComponent(binding, "C-LED", { x: 640, y: 280 }, { label: "DRV" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Tri-state read — DRV=OE; Y follows D only when OE · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "maj3") {
    placeComponent(binding, "C-INPUT", { x: 100, y: 120 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 220 }, { label: "B" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 320 }, { label: "C" });
    placeComponent(binding, "C-LED", { x: 660, y: 220 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("Majority3 — Y=1 when ≥2 of A,B,C are 1 · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "wired-or") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Wired-OR — Y=A∨B (either sink/assert pulls the net) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "debounce2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 140 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 240 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 640, y: 180 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Debounce2 — Y high only after two stable high samples · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-REGISTER");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "jk-tog") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 140 }, { label: "J" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 240 }, { label: "K" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 340 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 640, y: 220 }, { label: "Q" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("JK toggle — J=K=1 toggles Q on clock · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-REGISTER");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sr-hold") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "S" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "R" });
    placeComponent(binding, "C-LED", { x: 640, y: 160 }, { label: "Q" });
    placeComponent(binding, "C-LED", { x: 640, y: 280 }, { label: "Qn" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SR hold — S sets, R resets, 00 holds (no 11) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-NOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "uart-bit") {
    placeComponent(binding, "C-INPUT", { x: 100, y: 140 }, { label: "DIN" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 240 }, { label: "SHIFT" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 340 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 660, y: 220 }, { label: "SOUT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "UART bit — shift register serial out on SHIFT·CLK · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-REGISTER");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "beat-two") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "V" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "R" });
    placeComponent(binding, "C-LED", { x: 640, y: 160 }, { label: "FIRE" });
    placeComponent(binding, "C-LED", { x: 640, y: 280 }, { label: "IDLE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Beat two — FIRE=V∧R, IDLE=¬(V∨R) quiet bus · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "async-rst") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 140 }, { label: "D" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 240 }, { label: "CLK" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 340 }, { label: "RSTn" });
    placeComponent(binding, "C-LED", { x: 640, y: 220 }, { label: "Q" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Async reset — RSTn=0 forces Q=0 else D on CLK · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-REGISTER");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "por-sync") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PORn" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "RUN" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "POR sync — release reset through 2-FF before RUN · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-REGISTER");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "oai21") {
    placeComponent(binding, "C-INPUT", { x: 100, y: 120 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 220 }, { label: "B" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 320 }, { label: "C" });
    placeComponent(binding, "C-LED", { x: 660, y: 220 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("OAI21 — Y=¬((A∨B)∧C) complex CMOS · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-NAND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tg-en") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "D" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("TG enable — Y=D∧EN (pass when enabled) · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "demux14") {
    placeComponent(binding, "C-INPUT", { x: 80, y: 100 }, { label: "D" });
    placeComponent(binding, "C-INPUT", { x: 80, y: 200 }, { label: "S1" });
    placeComponent(binding, "C-INPUT", { x: 80, y: 300 }, { label: "S0" });
    placeComponent(binding, "C-LED", { x: 700, y: 80 }, { label: "Y0" });
    placeComponent(binding, "C-LED", { x: 700, y: 180 }, { label: "Y1" });
    placeComponent(binding, "C-LED", { x: 700, y: 280 }, { label: "Y2" });
    placeComponent(binding, "C-LED", { x: 700, y: 380 }, { label: "Y3" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("DEMUX14 — one-hot route D by S1S0 · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "irq-mask") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IRQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "IE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TAKE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "IRQ mask — TAKE=IRQ∧IE (enable gates interrupt) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sub-bin") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 140 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 240 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 140 }, { label: "D" });
    placeComponent(binding, "C-LED", { x: 640, y: 280 }, { label: "BO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Sub1 — D=A⊕B, BO=¬A∧B (1-bit borrow subtract) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "eq-w2") {
    placeComponent(binding, "C-INPUT", { x: 100, y: 120 }, { label: "A0" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 200 }, { label: "A1" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 280 }, { label: "B0" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 360 }, { label: "B1" });
    placeComponent(binding, "C-LED", { x: 680, y: 220 }, { label: "EQ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("EQ-w2 — EQ=(A0⊙B0)∧(A1⊙B1) wide compare · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-XNOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "jalr-base") {
    placeComponent(binding, "C-INPUT", { x: 100, y: 140 }, { label: "B0" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 240 }, { label: "B1" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 340 }, { label: "JALR" });
    placeComponent(binding, "C-LED", { x: 660, y: 140 }, { label: "T0" });
    placeComponent(binding, "C-LED", { x: 660, y: 280 }, { label: "T1" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "JALR target — when JALR, T=base else 0 (toy) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "lui-hi") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IMM" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LUI" });
    placeComponent(binding, "C-LED", { x: 640, y: 160 }, { label: "HI" });
    placeComponent(binding, "C-LED", { x: 640, y: 280 }, { label: "LO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("LUI place — HI=IMM∧LUI, LO=0 when LUI · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "load-al") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A0" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "WORD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Load align — OK=¬(WORD∧A0) (word needs even addr) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-NAND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "cache-repl") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MISS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FREE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "VICT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Cache replace — VICT=MISS∧¬FREE (need victim when full miss) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "fwd-ab") {
    placeComponent(binding, "C-INPUT", { x: 100, y: 120 }, { label: "HA" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 220 }, { label: "HB" });
    placeComponent(binding, "C-LED", { x: 660, y: 120 }, { label: "FA" });
    placeComponent(binding, "C-LED", { x: 660, y: 220 }, { label: "FB" });
    placeComponent(binding, "C-LED", { x: 660, y: 320 }, { label: "ANY" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Fwd A/B — FA=HA, FB=HB, ANY=HA∨HB dual-port forward · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "barrel2") {
    placeComponent(binding, "C-INPUT", { x: 100, y: 120 }, { label: "A0" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 200 }, { label: "A1" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 280 }, { label: "S0" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 360 }, { label: "S1" });
    placeComponent(binding, "C-LED", { x: 680, y: 160 }, { label: "Y0" });
    placeComponent(binding, "C-LED", { x: 680, y: 300 }, { label: "Y1" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("Barrel2 — mux stages shift by S1S0 · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-MUX2");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "auipc") {
    placeComponent(binding, "C-INPUT", { x: 100, y: 140 }, { label: "PC0" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 240 }, { label: "IMM" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 340 }, { label: "AU" });
    placeComponent(binding, "C-LED", { x: 660, y: 220 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("AUIPC — Y=PC⊕IMM when AU (toy sum bit) · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "kill-f") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TAKE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "F_V" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "KILL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Kill F — KILL=TAKE∧F_V squashes wrong-path fetch · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "haz-raw") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MATCH" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "OLDER_WR" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "RAW" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "RAW hazard — RAW=MATCH∧OLDER_WR true dependence · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "haz-waw") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SAME_RD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BOTH_WR" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WAW" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "WAW hazard — WAW=SAME_RD∧BOTH_WR output dependence · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "br-flush") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MISP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "IN_PIPE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FLUSH" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Branch flush — FLUSH=MISP∧IN_PIPE clear wrong path · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "clk-en") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 140 }, { label: "D" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 240 }, { label: "EN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 340 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 640, y: 220 }, { label: "Q" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Clock enable — capture D only when EN on CLK · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-MUX2");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "store-sz") {
    placeComponent(binding, "C-INPUT", { x: 100, y: 120 }, { label: "WE" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 220 }, { label: "SB" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 320 }, { label: "SH" });
    placeComponent(binding, "C-LED", { x: 660, y: 120 }, { label: "B0" });
    placeComponent(binding, "C-LED", { x: 660, y: 240 }, { label: "B1" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Store size — SB enables B0; SH enables B0∧B1 with WE · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "axi-fire") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "AV" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "AR" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FIRE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AXI fire — FIRE=AV∧AR (addr beat handshake) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "credit-ret") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RET" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "NZ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "INC" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Credit return — INC=RET (restore token; NZ is status) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "skid-full") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HOLD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DRAIN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FULL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Skid full — FULL=HOLD∧¬DRAIN elastic occupancy · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mesi-s") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "E" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "RREM" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "S" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MESI S — Exclusive demotes to Shared on remote read: S=E∧RREM · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tlb-hit") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "VPN_EQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "V" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "TLB hit — HIT=VPN_EQ∧V (valid translation) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mmio-sel") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A_HI" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ST" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DEV" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MMIO select — DEV=A_HI∧ST (store into device window) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "fanout2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DRV" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "OVER" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Fanout OK — OK=DRV∧¬OVER (driver meets load budget) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "gray-bin") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "G0" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "G1" });
    placeComponent(binding, "C-LED", { x: 640, y: 160 }, { label: "B0" });
    placeComponent(binding, "C-LED", { x: 640, y: 280 }, { label: "B1" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("Gray→bin — B1=G1, B0=G1⊕G0 decode · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sll2") {
    placeComponent(binding, "C-INPUT", { x: 100, y: 140 }, { label: "A0" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 240 }, { label: "A1" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 340 }, { label: "SH" });
    placeComponent(binding, "C-LED", { x: 660, y: 160 }, { label: "Y0" });
    placeComponent(binding, "C-LED", { x: 660, y: 280 }, { label: "Y1" });
    setSeededEmpty(true);
    setStatus(coachToastCopy("SLL — SH=1 → {A0,0}; else pass · Living Device", configuredLocale()));
    host.armPlaceType?.("C-MUX2");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "srl2") {
    placeComponent(binding, "C-INPUT", { x: 100, y: 140 }, { label: "A0" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 240 }, { label: "A1" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 340 }, { label: "SH" });
    placeComponent(binding, "C-LED", { x: 660, y: 160 }, { label: "Y0" });
    placeComponent(binding, "C-LED", { x: 660, y: 280 }, { label: "Y1" });
    setSeededEmpty(true);
    setStatus(coachToastCopy("SRL — SH=1 → {0,A1}; else pass · Living Device", configuredLocale()));
    host.armPlaceType?.("C-MUX2");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "wb-sel3") {
    placeComponent(binding, "C-INPUT", { x: 100, y: 120 }, { label: "ALU" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 220 }, { label: "MEM" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 320 }, { label: "PC4" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 420 }, { label: "S0" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 500 }, { label: "S1" });
    placeComponent(binding, "C-LED", { x: 680, y: 280 }, { label: "WD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("WB sel3 — choose ALU/MEM/PC+4 by S1S0 · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-MUX2");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pred-t") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HIST" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BR" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PRED" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Pred T — PRED=BR∧HIST (taken if history says so) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "btb-hit") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TAG_EQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "V" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "BTB hit — HIT=TAG_EQ∧V predicted target valid · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ecc-par") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "D" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "P" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ERR" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("ECC parity — ERR=D⊕P single-bit check · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pte-v") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "V" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "R" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("PTE V — OK=V∧R (valid readable leaf) · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "noc-route") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MATCH" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "V" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "NoC route — GO=MATCH∧V (dest hit with valid flit) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "spi-fire") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CSn" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SCK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SHIFT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SPI fire — SHIFT=¬CSn∧SCK (selected clock edge) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "johnson3") {
    placeComponent(binding, "C-INPUT", { x: 100, y: 140 }, { label: "Q0" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 240 }, { label: "Q1" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 340 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 660, y: 140 }, { label: "N0" });
    placeComponent(binding, "C-LED", { x: 660, y: 280 }, { label: "N1" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Johnson — N0=¬Q1, N1=Q0 twisted ring next · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-NOT");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "series-n") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Series nMOS — PD=A∧B (NAND pull-down conducts) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "clk-gate") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CLK" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GCLK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Clock gate — GCLK=CLK∧EN (AND gate; prefer EN flop) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "retain-en") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SAVE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VRET" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HOLD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Retention — HOLD=SAVE∧VRET keep state in sleep · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "schmitt-t") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HI" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OUT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Schmitt — OUT follows clean HI threshold (toy) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "csr-we") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CSR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "WE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WOK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "CSR write — WOK=CSR∧WE privileged write enable · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mret-pc") {
    placeComponent(binding, "C-INPUT", { x: 100, y: 140 }, { label: "EPC0" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 240 }, { label: "EPC1" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 340 }, { label: "MRET" });
    placeComponent(binding, "C-LED", { x: 660, y: 140 }, { label: "N0" });
    placeComponent(binding, "C-LED", { x: 660, y: 280 }, { label: "N1" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MRET — when MRET, next PC = MEPC else 0 (toy) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mie-bit") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MIE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "IRQ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TAKE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MIE gate — TAKE=MIE∧IRQ global interrupt enable · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mepc-sv") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TRAP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PC" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "EPC" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MEPC save — EPC=PC when TRAP (capture return PC) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "i2c-ack") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ADDR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SLV" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ACK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("I2C ACK — ACK=ADDR∧SLV slave pulls SDA · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "apb-psel") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PSEL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PEN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "XFER" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "APB xfer — XFER=PSEL∧PENABLE access phase · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "uart-st") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RX" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "IDLE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "START" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "UART start — START=IDLE∧¬RX falling into frame · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sra2") {
    placeComponent(binding, "C-INPUT", { x: 100, y: 140 }, { label: "A0" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 240 }, { label: "A1" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 340 }, { label: "SH" });
    placeComponent(binding, "C-LED", { x: 660, y: 160 }, { label: "Y0" });
    placeComponent(binding, "C-LED", { x: 660, y: 280 }, { label: "Y1" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SRA — SH=1 → {A1,A1} sign fill; else pass · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-MUX2");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mesi-e") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FILL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "UNIQ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "E" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MESI E — E=FILL∧UNIQ clean unique install · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ahb-rdy") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HSEL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HREADY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DONE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AHB done — DONE=HSEL∧HREADY transfer completes · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "can-arb") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TX" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BUS" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WIN" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "CAN arb — WIN when TX matches recessive/dominant sample · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-XNOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "dma-req") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "REQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "GRANT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "RUN" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "DMA run — RUN=REQ∧GRANT engine owns the bus · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tim-irq") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MATCH" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "IE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "IRQ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Timer IRQ — IRQ=MATCH∧IE compare fires interrupt · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ecall") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "OP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "U" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TRAP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ECALL — TRAP=OP∧U environment call from U-mode · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mtvec-b") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "BASE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "TRAP" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TVEC" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MTVEC — TVEC=BASE∧TRAP vector base on trap · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "or-red") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A0" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "A1" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ANY" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("OR-reduce — ANY=A0∨A1 nonzero detect · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "full-sub") {
    placeComponent(binding, "C-INPUT", { x: 100, y: 120 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 220 }, { label: "B" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 320 }, { label: "Bin" });
    placeComponent(binding, "C-LED", { x: 660, y: 160 }, { label: "D" });
    placeComponent(binding, "C-LED", { x: 660, y: 280 }, { label: "Bout" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("Full sub — D=A⊕B⊕Bin, Bout borrow out · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "qspi-cs") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CSn" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CMD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ACTIVE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "QSPI CS — ACTIVE=¬CSn∧CMD selected command phase · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "i2s-lr") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LRCK" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VALID" });
    placeComponent(binding, "C-LED", { x: 640, y: 160 }, { label: "L" });
    placeComponent(binding, "C-LED", { x: 640, y: 280 }, { label: "R" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "I2S LR — L=¬LRCK∧V, R=LRCK∧V channel strobes · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "uart-sp") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RX" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LAST" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "STOP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "UART stop — STOP=LAST∧RX line high after data · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "wfi-wt") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "WFI" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "IRQ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WAKE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "WFI wake — WAKE=WFI∧IRQ leave wait-for-interrupt · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "cause-c") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IRQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "TRAP" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "INT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Cause INT — INT=IRQ∧TRAP interrupt bit in cause · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mip-bit") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PEND" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FIRE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MIP fire — FIRE=PEND∧EN pending meets enable · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "and-red") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A0" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "A1" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ALL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("AND-reduce — ALL=A0∧A1 all-ones detect · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pwm-dy") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CNT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DUTY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HI" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "PWM duty — HI=DUTY∧¬CNT (high while count below duty) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tag-way") {
    placeComponent(binding, "C-INPUT", { x: 100, y: 140 }, { label: "W0" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 240 }, { label: "W1" });
    placeComponent(binding, "C-LED", { x: 660, y: 180 }, { label: "HIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("Tag way — HIT=W0∨W1 any way matches · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tlb-ms") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HIT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "WALK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "MISS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "TLB miss — MISS=¬HIT∧WALK start page walk · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pfault") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "V" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ACC" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PF" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Page fault — PF=ACC∧¬V access to invalid PTE · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ras-pu") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CALL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LINK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PUSH" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "RAS push — PUSH=CALL∧LINK return address stack · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ras-po") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RET" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "NZ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "POP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "RAS pop — POP=RET∧NZ nonempty return stack · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "fence-i") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FENCE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "I" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FLUSH" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "FENCE.I — FLUSH=FENCE∧I invalidate instruction fetch · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "z-det") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "OE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DRV" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Z" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("Z detect — Z=¬OE∨¬DRV bus not driven · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "keeper") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DRV" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HOLD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Q" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Keeper — Q follows DRV else HOLD weak retain · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-MUX2");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mshr-a") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MISS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FREE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ALLOC" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MSHR alloc — ALLOC=MISS∧FREE outstanding miss slot · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "victim") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EVICT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DIRTY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WB" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Victim WB — WB=EVICT∧DIRTY write dirty line back · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "snoop-h") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SNP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HIT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HITM" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Snoop hit — HITM=SNP∧HIT cache answers bus probe · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "inv-ack") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "INV" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DONE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ACK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Inv ack — ACK=INV∧DONE all sharers dropped line · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "lr-sc") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "RES" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "LR/SC — OK=SC∧RES reservation still held · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "st-buf") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ST" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DRAIN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FIRE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Store buf — FIRE=ST∧DRAIN commit pending store · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sfence") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SF" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ASID" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "INV" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SFENCE.VMA — INV=SF∧ASID shoot TLB entries · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "gfree") {
    placeComponent(binding, "C-INPUT", { x: 100, y: 140 }, { label: "SEL" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 240 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 340 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 660, y: 220 }, { label: "CLK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Glitch-free mux — CLK follows A/B only when SEL stable · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-MUX2");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "bank-cf") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "CONF" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Bank conflict — CONF=A∧B two hits same bank · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "row-hit") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "OPEN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MATCH" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Row hit — HIT=OPEN∧MATCH same row already open · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "refresh") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TMO" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "IDLE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "REF" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "DRAM refresh — REF=TMO∧IDLE charge leak window · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ecc-cor") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ERR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SGL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FIX" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ECC correct — FIX=ERR∧SGL single-bit fixable · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "amo-add") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "AMO" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LOCK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AMO add — GO=AMO∧LOCK atomic RMW owns line · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ipi") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SEND" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "TGT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "IRQ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("IPI — IRQ=SEND∧TGT interrupt other hart · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tlb-sh") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SF" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "REMOTE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "IPI" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "TLB shootdown — IPI=SF∧REMOTE other harts drop TLB · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "wdt") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TMO" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "RST" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Watchdog — RST=TMO∧EN bite resets stuck core · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "por") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "VOK" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DLY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "RST_N" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "POR — RST_N=VOK∧DLY rails up then release · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "bod") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "VLOW" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TRIP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Brownout — TRIP=VLOW∧EN voltage under floor · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sync-r") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ASYNC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SYNC" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Sync release — SYNC=ASYNC∧CLK reset releases on clock · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pll-lk") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LOCK" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "USE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "PLL lock — USE=LOCK∧EN clock safe to switch · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "scan-e") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SHIFT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "CHAIN" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Scan enable — CHAIN=SE∧SHIFT flops become shift path · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "jtag-t") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TMS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ADV" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "JTAG TMS — ADV=TMS∧CLK TAP state advances · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "noise-m") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "VIN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VIH" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Noise margin — OK=VIN∧VIH input above high floor · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "term") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LINE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "MATCH" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Termination — MATCH=EN∧LINE Z0 matched, no reflect · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "nmi") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "NMI" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TRAP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "NMI — TRAP=NMI∧EN non-maskable still gated by arm · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "div2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CLK" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PULSE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Clock div — PULSE=CLK∧EN gated edges feed toggle flop · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "bist-g") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "START" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "IDLE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "BIST go — GO=START∧IDLE march begins when free · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "bscan-c") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CAP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SNAP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Boundary capture — SNAP=CAP∧SE sample pins into chain · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pop-2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TWO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Popcount 2 — TWO=A∧B both ones, count saturates · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "prio-t") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LO" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FREE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TAKE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Priority take — TAKE=LO∧FREE low wins only if high free · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "s1-cov") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "T1" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "T2" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "F" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Static-1 cover — F=T1∨T2 overlap kills 1-hazard glitch · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "skew") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EARLY" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LATE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "RISK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Clock skew — RISK=EARLY∧LATE same edge unequal arrival · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "aoi22") {
    placeComponent(binding, "C-INPUT", { x: 100, y: 120 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 200 }, { label: "B" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 280 }, { label: "C" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 360 }, { label: "D" });
    placeComponent(binding, "C-LED", { x: 660, y: 220 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AOI22 — Y=¬((A∧B)∨(C∧D)) complex CMOS gate · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-NAND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "oai22") {
    placeComponent(binding, "C-INPUT", { x: 100, y: 120 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 200 }, { label: "B" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 280 }, { label: "C" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 360 }, { label: "D" });
    placeComponent(binding, "C-LED", { x: 660, y: 220 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "OAI22 — Y=¬((A∨B)∧(C∨D)) dual complex CMOS · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-NOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tg-ps") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ENB" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PASS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "TG pass — PASS=EN∧ENB complementary enables on · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "weak-1") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PU" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "Z" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "H" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Weak-1 — H=PU∧Z pull-up wins only while floating · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "gray-n") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "B0" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B1" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "G0" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Gray next — G0=B0⊕B1 adjacent codes one bit flip · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "bin-oh") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Y3" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Bin→OH — Y3=A∧B only code 11 lights bit3 · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "bcd-cy") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "GE10" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CIN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "COUT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "BCD carry — COUT=GE10∨CIN decimal digit overflow · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "hyst") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HI" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LO" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ARM" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Hysteresis — ARM=HI∧¬LO band between thresholds · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "lvds") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PAIR" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DIFF" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "LVDS — DIFF=EN∧PAIR differential pair driven · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "diff-rx") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "P" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "N" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OUT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Diff RX — OUT=P⊕N compare legs, reject common · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "xor-rd") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "P" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("XOR-reduce — P=A⊕B parity of the vector · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "therm") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "T1" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "T0" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Thermometer — OK=¬T1∨T0 no hole below a set bit · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "s0-cov") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "T1" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "T2" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "F" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Static-0 cover — F=T1∧T2 overlap kills 0-hazard glitch · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "crc-n") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DIN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "TAP" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FB" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "CRC nibble — FB=DIN⊕TAP poly feedback bit · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "lfsr-t") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "Q0" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "Q2" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TAP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("LFSR tap — TAP=Q0⊕Q2 Fibonacci feedback · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "hold-x") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MARGIN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CAP" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Hold fix — OK=MARGIN∧CAP delay covers hold window · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pmp-en") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MATCH" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "PMP — HIT=MATCH∧EN region armed and address hits · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "asid-t") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TAG" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ASID" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ASID tag — HIT=TAG∧ASID VPN and address-space both match · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "way-pr") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PRED" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "V" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WAY" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Way pred — WAY=PRED∧V predicted way only if valid · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "dir-ow") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "REQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FREE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OWN" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Dir own — OWN=REQ∧FREE directory grants exclusive · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mtcmp") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "GE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "IRQ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "mtimecmp — IRQ=GE∧EN mtime past compare while armed · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "msip") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MSIP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MIE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "IRQ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MSIP — IRQ=MSIP∧MIE software IPI bit unmasked · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "plic-c") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PEND" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "CLAIM" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "PLIC claim — CLAIM=PEND∧EN highest enabled pending · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sat-ad") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "COUT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SIGN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SAT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Sat add — SAT=COUT∨SIGN clamp on overflow/underflow · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ham-sy") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "S0" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "S1" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ERR" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Hamming syndrome — ERR=S0∨S1 any syndrome bit flags error · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "secded") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SYN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PZ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DED" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SECDED — DED=SYN∧PZ syndrome with parity-zero pattern is double · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "raid-p") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "D0" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "D1" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "P" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "RAID parity — P=D0⊕D1 rebuild missing disk from XOR · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "setup-x") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MARGIN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LAUNCH" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Setup fix — OK=MARGIN∧LAUNCH data arrives before edge · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "eq-fd") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "E0" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "E1" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "EQ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Eq fold — EQ=E0∧E1 all byte-equals must hold · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ssip") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SSIP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SIE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "IRQ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SSIP — IRQ=SSIP∧SIE supervisor software IPI unmasked · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "stip") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "STIP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SIE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "IRQ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "STIP — IRQ=STIP∧SIE supervisor timer pending unmasked · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mirror") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "WR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BOTH" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Mirror write — OK=WR∧BOTH both copies updated · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "meip") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MEIP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MIE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "IRQ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MEIP — IRQ=MEIP∧MIE machine external pending unmasked · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mtip") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MTIP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MIE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "IRQ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MTIP — IRQ=MTIP∧MIE machine timer pending unmasked · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "seip") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SEIP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SIE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "IRQ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SEIP — IRQ=SEIP∧SIE supervisor external pending unmasked · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mret-e") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MRET" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "M" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "RET" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("MRET — RET=MRET∧M return only in M-mode · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "clz-b") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HI0" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LO0" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Z" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "CLZ bit — Z=HI0∧LO0 both halves leading-zero · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "csa") {
    placeComponent(binding, "C-INPUT", { x: 100, y: 140 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 220 }, { label: "B" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 300 }, { label: "C" });
    placeComponent(binding, "C-LED", { x: 660, y: 180 }, { label: "S" });
    placeComponent(binding, "C-LED", { x: 660, y: 280 }, { label: "CO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "CSA — S=A⊕B⊕C, CO=majority; Wallace compresses 3:2 · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "fclass") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EXP0" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FRAC0" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ZERO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "FClass zero — ZERO=EXP0∧FRAC0 both fields empty · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "afifo-f") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "WR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FULL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DROP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Async FIFO full — DROP=WR∧FULL write while full is lost · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "gray-f") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "WEQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MSB" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FULL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Gray full — FULL=WEQ∧MSB wrap with inverted MSBs · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "gray-e") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SYNC" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "EMPTY" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Gray empty — EMPTY=EQ∧SYNC pointers equal after sync · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "uart-rx") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MID" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "RX" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SAMP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "UART RX — SAMP=MID∧RX sample line at baud center · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "spi-mo") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SCK" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BIT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "MOSI" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SPI MOSI — MOSI=SCK∧BIT shift bit on active edge · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "i2c-st") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SCL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SDAF" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "START" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "I2C start — START=SCL∧SDAF SDA falls while SCL high · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ctz-b") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LO0" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HI0" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Z" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "CTZ bit — Z=LO0∧HI0 trailing zeros both halves · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "lt2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "LT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("LT2 — LT=¬A∧B one-bit less-than · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sret") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SRET" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "S" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "RET" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("SRET — RET=SRET∧S return only in S-mode · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "bus-h") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "KE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "Z" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HOLD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Bus hold — HOLD=KE∧Z keeper only while floating · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "noise-l") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "VIN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VIL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Noise low — OK=VIN∧VIL input under low ceiling · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "uart-tx") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BIT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TX" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "UART TX — TX=EN∧BIT drive shift bit while framing · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "i2c-sp") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SCL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SDAR" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "STOP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "I2C stop — STOP=SCL∧SDAR SDA rises while SCL high · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "spi-mi") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SCK" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BIT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "MISO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SPI MISO — MISO=SCK∧BIT slave returns bit on edge · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ge2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("GE2 — GE=A∨¬B one-bit greater-or-equal · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pass-n") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "D" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "nMOS pass — Y=EN∧D strong-0 path when enabled · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "weak-0") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "Z" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "L" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Weak-0 — L=PD∧Z pull-down only while floating · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ld-use") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LOAD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "USE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "STALL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Load-use — STALL=LOAD∧USE next instr needs the load · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "fwd-m") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MATCH" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "M_WB" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FWD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Fwd MEM — FWD=MATCH∧M_WB MEM/WB has the value · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "br-mis") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PRED" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ACT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "MIS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Branch mis — MIS=PRED⊕ACT prediction disagreed · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "btb-ms") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "BR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "NH" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "MISS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "BTB miss — MISS=BR∧NH branch with no-hit · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "rob-rt") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HEAD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DONE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "RET" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ROB retire — RET=HEAD∧DONE oldest finished commits · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "iq-fl") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DISP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FULL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "BLOCK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "IQ full — BLOCK=DISP∧FULL cannot dispatch · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "lsq-o") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "YOUNG" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "OLDER" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WAIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "LSQ order — WAIT=YOUNG∧OLDER younger load waits store · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "d-en") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "D" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Qnext" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "D enable — Qnext=EN∧D gated data into the flop · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pwm-f") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PWM" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "PWM fire — PWM=LT∧EN count under duty while armed · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "amo-an") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "AMO" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LOCK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AMO.AND — GO=AMO∧LOCK atomic AND owns the line · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "div0") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DIV" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B0" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TRAP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("Div0 — TRAP=DIV∧B0 divide by zero · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mul-s") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SA" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SB" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Mul sign — PS=SA⊕SB product sign from operand signs · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "cdc-h") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "REQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "NACK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "BUSY" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "CDC HS — BUSY=REQ∧NACK request waiting for ack · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "stk-pu") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PUSH" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ROOM" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Stack push — OK=PUSH∧ROOM only push with space · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "norm-l") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LEAD0" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "NZ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SHL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "FP norm — SHL=LEAD0∧NZ left-shift until hidden 1 · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "rnd-s") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "G" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "S" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "UP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Round sticky — UP=G∧S guard with sticky means round up · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "w-last") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "WVALID" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "WLAST" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "END" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AXI WLAST — END=WVALID∧WLAST final write beat · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "b-fire") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "BVALID" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BREADY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "B" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AXI B — B=BVALID∧BREADY write response handshake · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ar-fire") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ARVALID" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ARREADY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "AR" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AXI AR — AR=ARVALID∧ARREADY read address fire · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "r-last") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RVALID" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "RLAST" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "END" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AXI RLAST — END=RVALID∧RLAST final read beat · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pull-u") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PU" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "OD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HI" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Pull-up — HI=PU∧OD open-drain released to high · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "drv-ok") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "STR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LOAD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Drive OK — OK=STR∧LOAD strength meets fanout load · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "od-w") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "OD wired-AND — Y=A∧B both open-drains released · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "bnce") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "S0" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "S1" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "STB" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Debounce stable — STB=S0∧S1 two samples agree · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "aw-fire") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "AWVALID" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "AWREADY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "AW" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AXI AW — AW=AWVALID∧AWREADY write address fire · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "w-fire") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "WVALID" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "WREADY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "W" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AXI W — W=WVALID∧WREADY write data beat fire · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "r-fire") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RVALID" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "RREADY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "R" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AXI R — R=RVALID∧RREADY read data beat fire · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "c-wb") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DIRTY" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EVICT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WB" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Cache WB — WB=DIRTY∧EVICT writeback dirty victim · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "c-inv") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HIT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "INV" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DROP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Cache inv — DROP=HIT∧INV invalidate matching line · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "way-l") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "OLD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MISS" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "VICT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Way LRU — VICT=OLD∧MISS replace least-recent on miss · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pte-r") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "V" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "R" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("PTE R — OK=V∧R valid readable leaf · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pref") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MISS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "STRIDE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PF" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Prefetch — PF=MISS∧STRIDE fetch next on stride miss · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "wstrb") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "WSTRB" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "WVALID" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "BE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "WSTRB — BE=WSTRB∧WVALID byte-enable active · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "bid-m") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BVALID" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "BID match — HIT=EQ∧BVALID response ID matches · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "rid-m") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "RVALID" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "RID match — HIT=EQ∧RVALID read ID matches · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "excl-ok") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EXCL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "OK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PASS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Exclusive OK — PASS=EXCL∧OK exclusive monitor passes · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "resp-s") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SLV" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BVALID" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ERR" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SLVERR — ERR=SLV∧BVALID slave error response · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "resp-d") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DEC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BVALID" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ERR" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "DECERR — ERR=DEC∧BVALID decode error response · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "apb-e") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PSEL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PENABLE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ACC" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "APB enable — ACC=PSEL∧PENABLE access phase · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ahb-t") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "NSEQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HREADY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AHB HTRANS — GO=NSEQ∧HREADY nonseq transfer accepts · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "bimod") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SAT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BR" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Bimodal — TK=SAT∧BR saturating counter predicts taken · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "gshare") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IDX" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BR" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Gshare — TK=IDX∧BR global history XOR PC indexes PHT · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "rename") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DST" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FREE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "MAP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Rename — MAP=DST∧FREE allocate phys reg for arch dst · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "flist") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EMPTY" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "NEED" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "STALL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Free-list — STALL=EMPTY∧NEED rename stalls without free phys · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "rat-m") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SRC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VALID" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PHYS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "RAT map — PHYS=SRC∧VALID arch src reads renamed phys · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "snap") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "BR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ALLOC" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SAVE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Snapshot — SAVE=BR∧ALLOC checkpoint RAT at branch · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "nuke") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MIS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "YOUNG" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "KILL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Nuke — KILL=MIS∧YOUNG squash younger after mispredict · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "replay") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "NACK" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ISS" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "RE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Replay — RE=NACK∧ISS re-issue after load wake fail · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "vih") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "VIN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VIH" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HI" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "VIH — HI=VIN∧VIH input meets high threshold · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "vil") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "VIN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VIL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "LO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "VIL — LO=VIN∧VIL input meets low threshold · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "voh") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "OUT1" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VOH" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "VOH — OK=OUT1∧VOH output high meets VOH min · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "vol") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "OUT0" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VOL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "VOL — OK=OUT0∧VOL output low meets VOL max · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "fan-i") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LOADS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BUDGET" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Fan-in — OK=LOADS∧BUDGET inputs within gate budget · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "cont-x") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "D0" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "D1" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "X" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Contention X — X=D0∧D1 two drivers fight · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "wire-o") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "BUS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Wire-OR — BUS=A∧B both release high side · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pd-en") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FLOAT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "LO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Pull-down — LO=FLOAT∧PD weak pull holds low · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mesi-i") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "INV" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HIT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "I" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MESI-I — I=INV∧HIT line drops to Invalid · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "l2-h") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TAG" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "V" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("L2 hit — HIT=TAG∧V inclusive L2 answers · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "l2-m") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MISS1" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MISS2" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "MEM" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "L2 miss — MEM=MISS1∧MISS2 both levels miss to memory · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "line-f") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MISS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DATA" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FILL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Line fill — FILL=MISS∧DATA install returned line · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "crit-w") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FIRST" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "NEED" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "CW" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Critical word — CW=FIRST∧NEED critical beat unblocks early · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pte-w") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "V" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "W" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("PTE W — OK=V∧W valid writable leaf · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pte-x") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "V" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "X" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("PTE X — OK=V∧X valid executable leaf · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "i-hit") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TAG" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "V" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "I-cache hit — HIT=TAG∧V fetch hits instruction cache · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "awlen") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LEN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "AW" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "N" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AWLEN — N=LEN∧AW burst length latched on AW fire · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "awbrst") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "INCR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "AW" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AWBURST — OK=INCR∧AW incremental burst accepted · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "axsize") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SIZE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "AW" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AXSIZE — OK=SIZE∧AW beat width legal on fire · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "qos") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HI" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "REQ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WIN" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "QoS — WIN=HI∧REQ high-priority request wins · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "narrow") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "NARR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "W" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PACK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Narrow — PACK=NARR∧W pack narrow beat into lane · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "wb-c") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CYC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "STB" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "BUS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Wishbone — BUS=CYC∧STB classic cycle strobe · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tl-a") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "AVALID" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "AREADY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "A" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "TileLink A — A=AVALID∧AREADY request channel fire · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "lock-ax") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LOCK" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "AW" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "EX" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AXI LOCK — EX=LOCK∧AW locked sequence starts · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "illegal") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "BAD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DEC" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ILL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Illegal — ILL=BAD∧DEC undecodable op traps · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ebreak") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "BRK" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "M" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TRAP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "EBREAK — TRAP=BRK∧M breakpoint enters debug trap · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mtval") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TRAP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BAD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SAVE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MTVAL — SAVE=TRAP∧BAD capture faulting address/instr · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "priv-m") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "NEED" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "M" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Priv-M — OK=NEED∧M M-mode privilege allows CSR · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "trap-e") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EXC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TAKE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Trap entry — TAKE=EXC∧EN exception vectors when enabled · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "irq-t") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PEND" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MIE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TAKE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "IRQ take — TAKE=PEND∧MIE pending interrupt taken · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "cause-x") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EXC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SAVE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "CODE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Cause exc — CODE=EXC∧SAVE exception code written · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "vect") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MODE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "IRQ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "VEC" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Vectored — VEC=MODE∧IRQ vectored MTVEC adds cause·4 · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tl-d") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DVALID" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DREADY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "D" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "TileLink D — D=DVALID∧DREADY response channel fire · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "chi-r") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "REQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CRED" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "CHI req — GO=REQ∧CRED request advances with credit · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "axc") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CACHE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "AW" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AxCACHE — OK=CACHE∧AW cache attrs latched on fire · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "axp") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PROT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "AW" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AxPROT — OK=PROT∧AW privilege/secure attrs on fire · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "region") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HIT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "AW" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SEL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Region — SEL=HIT∧AW decode region on address fire · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "upsz") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "NARR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FULL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "UP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Upsizer — UP=NARR∧FULL gather narrow beats to wide · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "dnsz") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "WIDE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "NEED" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DOWN" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Downsizer — DOWN=WIDE∧NEED split wide beat to narrow · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "awc") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "BUF" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "AW" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AWCACHE — OK=BUF∧AW bufferable write attr on fire · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tage") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TAG" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BR" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "TAGE — TK=TAG∧BR tagged geometric history hits · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "btb-u") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MIS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BR" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "UP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "BTB update — UP=MIS∧BR install correct target after miss · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "iss-p") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RDY" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PORT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ISS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Issue port — ISS=RDY∧PORT ready op claims free port · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "alu-i") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ALU" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "RDY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ALU issue — GO=ALU∧RDY ALU op issues when ready · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mem-i") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MEM" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "RDY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MEM issue — GO=MEM∧RDY load/store issues when ready · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "lsq-l") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ADDR" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Q" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "LSQ load — Q=LD∧ADDR allocate load queue entry · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "lsq-s") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ST" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DATA" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Q" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "LSQ store — Q=ST∧DATA allocate store queue entry · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ras-m") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RET" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MIS" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FIX" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "RAS mis — FIX=RET∧MIS repair stack after return mispredict · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "prio") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HIT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SEL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Priority — SEL=HIT∧EN first match wins when enabled · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "uniq") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "BAD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Unique case — BAD=A∧B two matches violate unique · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "fullc") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "COV" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Full case — OK=COV∧EN all bins covered when checked · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "dcx") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "USE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OPT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Dont-care — OPT=DC∧USE synthesizer may assign freely · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "xprop") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "XIN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SENS" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "XOUT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "X-prop — XOUT=XIN∧SENS X rides sensitive path · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "cloop") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FB" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "LOOP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Comb loop — LOOP=FB∧EN combinational feedback flagged · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "synth") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RTL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "RULE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Synth-OK — OK=RTL∧RULE construct is synthesizable · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "casez") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PAT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "Z" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Casez — HIT=PAT∧Z Z-bits wildcard the match · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ratio") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PU" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Ratioed — OK=PD∧PU pull-down beats weak pull-up · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pseudo") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "N" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LOAD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "LO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Pseudo-nMOS — LO=N∧LOAD nMOS fights load to low · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "domino") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EVAL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DYN" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Domino — DYN=EVAL∧PD evaluate discharges dynamic node · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "chrg") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SHARE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FLOAT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DROP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Charge share — DROP=SHARE∧FLOAT dynamic node droops · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "leak") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "OFF" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "STACK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "I" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Leak — I=OFF∧STACK off devices still leak through stack · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "stackp") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PU" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Stack pMOS — PU=A∧B series pMOS pull-up path · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "passp") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "IN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OUT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "pMOS pass — OUT=EN∧IN pMOS passes strong 1 · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "foot") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CLK" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FOOT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Footer — FOOT=CLK∧PD evaluate footer enables stack · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "safe-f") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "BAD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SAFE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Safe FSM — SAFE=BAD∧EN illegal state forces recovery · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "illeg") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ILL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Illegal state — ILL=A∧B multi-hot encoding illegal · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "vend") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "COIN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SEL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DISP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Vending — DISP=COIN∧SEL paid select dispenses · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ufsm") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "START" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "IDLE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "RX" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "UART FSM — RX=START∧IDLE start bit leaves idle · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "hamp") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "D0" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "D1" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("Hamming dist — HD=D0∧D1 two bits differ · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "rst-s") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RST" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "GO" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "INIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Reset state — INIT=RST∧GO forced initial on release · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "genc") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "B" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SH" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "G" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("Gray enc — G=B∧SH binary to Gray bit · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ovlap") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ST" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "MEALY" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Overlap Mealy — MEALY=IN∧ST input with state fires early · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "minp") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TCO" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LOGIC" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TMIN" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Min period — TMIN=TCO∧LOGIC clock period bottoms out · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "jit") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EDGE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "NOISE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "JIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Jitter — JIT=EDGE∧NOISE edge wanders with noise · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mcyc") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PATH" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "N" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Multi-cycle — OK=PATH∧N path allowed N cycles · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "fpath") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EXC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "TIMED" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "False path — FP=EXC∧TIMED excepted path skipped in STA · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "slack") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "REQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ARR" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "POS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Slack — POS=REQ∧ARR required beats arrival · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "unc") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "JIT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SKEW" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "UNC" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Uncertainty — UNC=JIT∧SKEW clock uncertainty budget · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "duty") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HI" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LO" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Duty cycle — OK=HI∧LO both half-cycles meet pulse · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "reconv") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "CRPR" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Reconverge — CRPR=A∧B common path pessimism removed · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "moesi") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DIRTY" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SHARE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "O" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MOESI-O — O=DIRTY∧SHARE owned shared dirty · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "dir-o") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HOME" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "REQ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OWN" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Dir own — OWN=HOME∧REQ directory tracks owner · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "stlb") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "L1M" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ST" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "STLB — HIT=L1M∧ST L2 TLB hits after L1 miss · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "gbit") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "G" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "V" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GLOB" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "G-bit — GLOB=G∧V global PTE skips ASID match · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pte-u") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "V" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "U" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("PTE U — OK=V∧U user-mode access allowed · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pte-a") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ACC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "V" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SET" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("PTE A — SET=ACC∧V accessed bit updates · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pte-d") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "WR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "V" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DIRTY" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "PTE D — DIRTY=WR∧V dirty bit on first store · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mshrf") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FULL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MISS" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "STALL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MSHR full — STALL=FULL∧MISS no free miss slot · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "priv-s") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "NEED" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "S" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Priv-S — OK=NEED∧S S-mode privilege allows op · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "priv-u") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "NEED" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "U" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Priv-U — OK=NEED∧U U-mode privilege allows op · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pmp-r") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HIT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "R" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("PMP R — OK=HIT∧R region allows read · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pmp-w") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HIT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "W" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("PMP W — OK=HIT∧W region allows write · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pmp-x") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HIT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "X" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("PMP X — OK=HIT∧X region allows execute · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "satp") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MODE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "VM" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SATP — VM=MODE∧EN virtual memory mode armed · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "epc-a") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ALIGN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "EPC align — OK=PC∧ALIGN mepc holds aligned return · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mtvalz") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TRAP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "NONE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Z" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MTVAL zero — Z=TRAP∧NONE no badaddr clears mtval · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "elmore") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "R" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "C" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "D" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("Elmore — D=R∧C delay grows with RC · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "miller") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CGD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "GAIN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "CM" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Miller — CM=CGD∧GAIN input sees amplified Cgd · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "trip") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "VIN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MID" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SW" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Trip — SW=VIN∧MID switch when Vin crosses midpoint · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "fo4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DRV" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FO4" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "FO4 — OK=DRV∧FO4 fanout-of-4 is the unit delay · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "nbud") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "NMH" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "NML" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Noise budget — OK=NMH∧NML both margins positive · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "viln") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LOW" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "NOISE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "VIL noise — OK=LOW∧NOISE low stays under VIL with noise · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "vihn") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HIGH" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "NOISE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "VIH noise — OK=HIGH∧NOISE high stays over VIH with noise · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "vsat") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DRIVE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SAT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "RAIL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Rail sat — RAIL=DRIVE∧SAT output reaches VOH/VOL rail · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "axi-b") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "BVALID" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BREADY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "B" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AXI B — B=BVALID∧BREADY write response fire · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "axi-r") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RVALID" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "RREADY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "R" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("AXI R — R=RVALID∧RREADY read data fire · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "axi-ex") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EXCL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MATCH" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AXI exclusive — OK=EXCL∧MATCH exclusive monitor hit · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tl-c") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CVALID" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CREADY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "C" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "TileLink C — C=CVALID∧CREADY probe ack fire · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "chi-snp") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SNP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CRED" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "CHI snoop — GO=SNP∧CRED snoop with credit · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "noc-vc") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FLIT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VC" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "NoC VC — GO=FLIT∧VC virtual channel admits flit · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "id-cam") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ID" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "TAG" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ID CAM — HIT=ID∧TAG response ID matches outstanding · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "wrap-b") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "WRAP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BOUND" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "WRAP burst — OK=WRAP∧BOUND address wraps at boundary · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "rob-f") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DISP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FULL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "STALL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ROB full — STALL=DISP∧FULL rename stalls when ROB full · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "iq-e") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SCHED" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EMPTY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "IDLE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "IQ empty — IDLE=SCHED∧EMPTY scheduler idles when IQ empty · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "lsq-f") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MEM" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FULL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "STALL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "LSQ full — STALL=MEM∧FULL mem dispatch stalls when LSQ full · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "st-fwd") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MATCH" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FWD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Store forward — FWD=LD∧MATCH load takes younger store data · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ld-kill") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VIOL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "KILL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Load kill — KILL=LD∧VIOL order violation kills load · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tage-a") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MISS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ALLOC" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "NEW" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "TAGE alloc — NEW=MISS∧ALLOC allocate tagged entry on miss · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "btb-f") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "BR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FULL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "EVICT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "BTB full — EVICT=BR∧FULL new branch evicts BTB way · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ras-f") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CALL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FULL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DROP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "RAS full — DROP=CALL∧FULL call drops when RAS full · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "consen") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "XY" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "XNY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Consensus — Y=XY∧X'Y consensus term is Y · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "shannon") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "X" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FX" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "F" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Shannon — F=X∧F(X=1) expand on X cofactor · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "quine") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "M1" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "M2" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PI" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Quine — PI=M1∧M2 adjacent minterms merge to prime · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "absorb") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "AB" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("Absorb — Y=A∨AB simplifies to A · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "distrib") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BC" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Distribute — Y=A∧(B∨C) factors across OR · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "dmorg") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "NA" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "NB" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("DeMorgan — Y=A'∧B' equals (A∨B)' · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "dual") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "AND" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SWAP" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OR" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Dual — OR=AND∧SWAP dual swaps AND/OR and 0/1 · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "unate") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "F" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MONO" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "U" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Unate — U=F∧MONO function monotone in the variable · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "casex") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PAT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "X" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("Casex — HIT=PAT∧X X-bits wild-match · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "uif") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "BAD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Unique if — BAD=A∧B two true branches conflict · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pif") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FIRST" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Priority if — HIT=FIRST∧EN first true branch wins · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "infl") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IF" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MISS" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "LAT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Inferred latch — LAT=IF∧MISS incomplete if holds · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "block") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SEQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SAME" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "NOW" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Blocking — NOW=SEQ∧SAME = updates immediately · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "nba") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CLK" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "D" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Q" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("NBA — Q=CLK∧D <= updates after region · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "alwc") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SENS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FULL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "always_comb — OK=SENS∧FULL complete combo sensitivity · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "genv") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "GEN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "N" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "genvar — OK=GEN∧N generate loop elaborates N · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "axi-w") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "WVALID" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "WREADY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "W" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("AXI W — W=WVALID∧WREADY write data fire · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "axi-aw") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "AWVALID" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "AWREADY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "AW" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AXI AW — AW=AWVALID∧AWREADY write addr fire · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tl-b") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "BVALID" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BREADY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "B" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("TileLink B — B=BVALID∧BREADY probe fire · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tl-e") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EVALID" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EREADY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "E" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "TileLink E — E=EVALID∧EREADY grant-ack fire · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "chi-dat") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DAT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CRED" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "CHI DAT — GO=DAT∧CRED data flit with credit · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "chi-rsp") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RSP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CRED" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "CHI RSP — GO=RSP∧CRED response with credit · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "wlast") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "W" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LAST" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DONE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "WLAST — DONE=W∧LAST last write beat ends burst · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "rlast") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "R" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LAST" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DONE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "RLAST — DONE=R∧LAST last read beat ends burst · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mtvec-b") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "BASE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "TRAP" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PC" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MTVEC base — PC=BASE∧TRAP trap jumps to base · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "medeleg") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EXC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DELEG" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "S" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MEDELEG — S=EXC∧DELEG exception delegates to S · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mideleg") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IRQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DELEG" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "S" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MIDELEG — S=IRQ∧DELEG interrupt delegates to S · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "stvec") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "BASE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "S" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PC" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "STVEC — PC=BASE∧S S-mode trap vector base · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sepc") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TRAP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PC" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SAVE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SEPC — SAVE=TRAP∧PC sepc captures return PC · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "scause") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TRAP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CODE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "W" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SCAUSE — W=TRAP∧CODE scause writes cause · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sie") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PEND" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SIE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TAKE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SIE — TAKE=PEND∧SIE S-mode interrupt enable · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "stval") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TRAP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BAD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "V" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "STVAL — V=TRAP∧BAD stval captures badaddr · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mesi-f") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FWD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HIT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "F" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MESI-F — F=FWD∧HIT forwarder supplies shared line · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "dir-inv") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DIR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "INV" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ACK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Dir inv — ACK=DIR∧INV directory invalidates sharers · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tlb-sd") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SHOOT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MATCH" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DROP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "TLB shoot — DROP=SHOOT∧MATCH shootdown drops matching entries · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "way-p") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PRED" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HIT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Way pred — OK=PRED∧HIT predicted way hits · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "nru") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "REF" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VICT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "EVICT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "NRU — EVICT=REF∧VICT not-recently-used victim · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "rrpv") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MAX" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MISS" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "EVICT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "RRPV — EVICT=MAX∧MISS re-ref interval victim · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "incl2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "L1" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "L2" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Incl L2 — OK=L1∧L2 L1 line also in inclusive L2 · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mshr-m") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MISS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SAME" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "MERGE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MSHR merge — MERGE=MISS∧SAME second miss merges to MSHR · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "rob-ret") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HEAD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DONE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "RET" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ROB retire — RET=HEAD∧DONE oldest done commits · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "iq-w") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SRC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "WAKE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "RDY" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "IQ wake — RDY=SRC∧WAKE source ready after wake · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ldq-ord") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "OLDER" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "LDQ order — OK=LD∧OLDER load respects older stores · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "st-age") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MATCH" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "OLD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PICK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Store age — PICK=MATCH∧OLD oldest matching store wins · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "wake-b") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TAG" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "COMP" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WAKE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Wake bus — WAKE=TAG∧COMP complete broadcasts wake · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sel-age") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RDY" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "OLD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ISS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Age select — ISS=RDY∧OLD oldest ready issues · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "br-free") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MISP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SNAP" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FREE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Br free — FREE=MISP∧SNAP mispredict restores freelist · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "alu-p1") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RDY" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "P1" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ISS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ALU port1 — ISS=RDY∧P1 second ALU port issues · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "eye-m") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "OPEN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MASK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Eye mask — OK=OPEN∧MASK eye clears the mask · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "isi") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PREV" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CUR" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ISI" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ISI — ISI=PREV∧CUR prior symbol spills into current · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ring") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EDGE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LC" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "RING" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Ringing — RING=EDGE∧LC edge excites LC ring · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "over") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FAST" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "Z" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Overshoot — OS=FAST∧Z fast edge overshoots rail · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ber") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SNR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EYE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "BER — OK=SNR∧EYE link meets bit-error budget · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pjit") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DATA" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EDGE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PJ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "PJIT — PJ=DATA∧EDGE data-dependent edge jitter · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "xtalk") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "AGG" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "COUP" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "XT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Xtalk — XT=AGG∧COUP aggressor couples into victim · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sso") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "N" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "L" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "BOUNCE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SSO — BOUNCE=N∧L many drivers bounce ground · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "axi-ar") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ARVALID" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ARREADY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "AR" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AXI AR — AR=ARVALID∧ARREADY read addr fire · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "arlen") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "AR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LEN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HOLD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ARLEN — HOLD=AR∧LEN read burst length latches · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "awid") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "AW" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ID" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TAG" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AWID — TAG=AW∧ID write id tags outstanding · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "arid") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "AR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ID" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TAG" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ARID — TAG=AR∧ID read id tags outstanding · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "axbrst") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "AX" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "TYPE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AxBURST — OK=AX∧TYPE burst type accepted · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "fixed-b") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FIXED" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BEAT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SAME" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "FIXED burst — SAME=FIXED∧BEAT address stays put · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "axlock") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "AX" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LOCK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "EX" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AxLOCK — EX=AX∧LOCK exclusive attr armed · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "qos-n") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HI" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "WIN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "QoS narrow — GO=HI∧WIN high QoS wins the port · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "spie") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TRAP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SIE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SAVE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SPIE — SAVE=TRAP∧SIE prior SIE saved on trap · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mpie") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TRAP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MIE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SAVE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MPIE — SAVE=TRAP∧MIE prior MIE saved on trap · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "spp") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TRAP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PREV" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SPP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SPP — SPP=TRAP∧PREV prior privilege saved · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mpp") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TRAP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PREV" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "MPP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MPP — MPP=TRAP∧PREV prior mode saved for MRET · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mprv") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MPRV" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LOAD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "MPP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MPRV — MPP=MPRV∧LOAD load uses MPP privilege · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sum") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SUM" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "U" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("SUM — OK=SUM∧U S may access user pages · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tvm") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TVM" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SATP" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TRAP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("TVM — TRAP=TVM∧SATP S SATP access traps · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tsr") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TSR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SRET" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TRAP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "TSR — TRAP=TSR∧SRET SRET traps when TSR set · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "unreach") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ENC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "NREACH" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "BAD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Unreach — BAD=ENC∧NREACH encoding never entered · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "dead-st") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "STUCK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DEAD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Dead state — DEAD=IN∧STUCK no exit from state · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "lock-in") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ERR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HOLD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "LOCK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Lock-in — LOCK=ERR∧HOLD fault locks until reset · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "cov-arc") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FROM" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "TO" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Cov arc — HIT=FROM∧TO transition arc covered · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "oh-dec") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "BIN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OH" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Onehot decode — OH=BIN∧EN binary decodes one-hot · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "def-x") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "UNK" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SAFE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Default X — GO=UNK∧SAFE unknown maps to safe · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "min-h") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "D1" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Min Hamming — D1=A∧B adjacent codes differ by one · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "setup3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DATA" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Setup slack \u2014 OK=DATA\u2227CLK data before clock meets setup \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "hold3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DATA" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HOLD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Hold after edge \u2014 HOLD=DATA\u2227CLK data after edge meets hold \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "skew3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SKEW" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SLACK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "BUDGET" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Clock skew budget \u2014 BUDGET=SKEW\u2227SLACK skew within slack \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "meta3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "META" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "WAIT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "RES" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Metastability resolve \u2014 RES=META\u2227WAIT wait through meta resolves \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sync3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "D" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "LOCK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Two-flop sync lock \u2014 LOCK=D\u2227CLK synced data locks domain \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "async3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ASYNC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "CATCH" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Async assert catch \u2014 CATCH=ASYNC\u2227EN enabled async caught \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "edge3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "D" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PREV" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PULSE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Rising edge pulse \u2014 PULSE=D\u2227PREV rise makes one-cycle pulse \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "latch3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "D" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "G" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Q" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Level latch open \u2014 Q=D\u2227G open gate passes D \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sync-rel") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ASYNC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SYNC" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Sync release — SYNC=ASYNC∧CLK reset releases on clock · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "moore2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "S1" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "S0" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OUT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Moore lamp \u2014 OUT=S1\u2227S0 state-only output \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mealy2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "S" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "X" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Z" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Mealy gate \u2014 Z=S\u2227X state and input fire \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "onehot2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "W0" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "W1" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "One-hot OK \u2014 OK=W0\u2295W1 exclusive single hot legal \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "jk2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "J" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "K" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "T" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "JK toggle \u2014 T=J\u2227K both high arms toggle \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sr2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "S" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "R" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "BAD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SR forbidden \u2014 BAD=S\u2227R both high illegal \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "toggle2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "T" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "EN" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "T enable \u2014 EN=T\u2227CLK T with clock enables toggle \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "traffic2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "BTN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "GREEN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WALK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Traffic walk \u2014 WALK=BTN\u2227GREEN button on green grants \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mutex2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "REQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FREE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GNT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Mutex grant \u2014 GNT=REQ\u2227FREE request while free grants \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "vipt-a") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "VTAG" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PTAG" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ALIAS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "VIPT alias — ALIAS=VTAG∧PTAG same index different page · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tlb-m") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LOOKUP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MISS" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WALK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "TLB miss — WALK=LOOKUP∧MISS start page-table walk · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pg-flt") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "WALK" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BAD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FAULT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Page fault — FAULT=WALK∧BAD invalid PTE traps · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "fshare") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LINE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CORE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "BOUNCE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "False share — BOUNCE=LINE∧CORE same line different words · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "fillb") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MISS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SLOT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FILL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Fill buffer — FILL=MISS∧SLOT allocate fill buffer entry · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "walloc") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "STORE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MISS" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ALLOC" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Write allocate — ALLOC=STORE∧MISS miss allocates on store · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pte-g") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "GLOBAL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SFENCE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "KEEP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "PTE G — KEEP=GLOBAL∧SFENCE global survives ASID flush · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "excl-c") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "L1" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "L2" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "EXCL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Exclusive cache — EXCL=L1∧L2 line not in both levels · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "bht-t") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IDX" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "TAKEN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PRED" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "BHT taken — PRED=IDX∧TAKEN table predicts taken · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "misp-r") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RESOLVE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "WRONG" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FLUSH" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Mispred resolve — FLUSH=RESOLVE∧WRONG squash younger · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "stlf") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ADDR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "OLDER" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FWD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "STLF — FWD=ADDR∧OLDER store-to-load forward · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pfwd") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "OVERLAP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PARTIAL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "STALL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Partial fwd — STALL=OVERLAP∧PARTIAL incomplete forward stalls · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "memdep") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LOAD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "STORE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DEP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Mem dep — DEP=LOAD∧STORE ambiguous dependence holds · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ldq-f") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ALLOC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FULL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "STALL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "LDQ full — STALL=ALLOC∧FULL load queue full stalls · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "preg") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RENAME" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FREE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PDEST" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Phys reg — PDEST=RENAME∧FREE allocate physical dest · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "fl-rec") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RETIRE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "OLD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FREE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Freelist — FREE=RETIRE∧OLD recycle old physical · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ex-ok") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EXCL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MATCH" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Exclusive OK — OK=EXCL∧MATCH exclusive store succeeds · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ex-fail") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EXCL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LOST" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FAIL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Exclusive fail — FAIL=EXCL∧LOST reservation lost fails · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "axuser") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "USER" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VALID" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PASS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AxUSER — PASS=USER∧VALID sideband rides the beat · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "beat-g") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "GAP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BURST" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "BUBBLE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Beat gap — BUBBLE=GAP∧BURST idle beat inside burst · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "atop") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ATOP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "AW" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ATOMIC" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AXI ATOP — ATOMIC=ATOP∧AW atomic write channel · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "rr-g") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "REQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "TURN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GRANT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Round-robin — GRANT=REQ∧TURN fair grant on turn · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "wrr") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "REQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "WEIGHT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GRANT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Weighted RR — GRANT=REQ∧WEIGHT weight wins slot · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pri-age") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PRI" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "AGE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WIN" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Priority age — WIN=PRI∧AGE aged priority wins · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mcause") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TRAP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CODE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "CAUSE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MCAUSE — CAUSE=TRAP∧CODE cause latches on trap · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mcause-i") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IRQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "TRAP" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "INT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MCAUSE interrupt — INT=IRQ∧TRAP interrupt bit set · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mscratch") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SWAP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VAL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HOLD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MSCRATCH — HOLD=SWAP∧VAL scratch holds handler temp · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sscratch") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SWAP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VAL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HOLD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SSCRATCH — HOLD=SWAP∧VAL S-mode scratch holds · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mip-p") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PEND" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TAKE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MIP pending — TAKE=PEND∧EN pending enabled IRQ · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pmp-l") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LOCK" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "WRITE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "BLOCK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "PMP lock — BLOCK=LOCK∧WRITE locked entry blocks write · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pmp-a") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MODE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HIT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "MATCH" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "PMP A — MATCH=MODE∧HIT address mode matches · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "vect-t") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "VECT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "IRQ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OFFSET" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Vectored trap — OFFSET=VECT∧IRQ vector adds cause offset · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tok-b") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TOKEN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "REQ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Token bucket — GO=TOKEN∧REQ token allows request · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "bw-cap") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RATE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "OVER" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "LIMIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "BW cap — LIMIT=RATE∧OVER over budget is limited · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "id-haz") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SAME" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "OUT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HAZ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ID hazard — HAZ=SAME∧OUT same-ID out-of-order hazard · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "reord") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EARLY" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "WAIT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HOLD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Reorder hold — HOLD=EARLY∧WAIT early beat waits older · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "aw-w") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "AW" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "W" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ISSUE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AW-W couple — ISSUE=AW∧W address and data both ready · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "b-hs") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "BVALID" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BREADY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DONE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "B fire — DONE=BVALID∧BREADY write response completes · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ar-rdy") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ARVALID" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ARREADY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ACCEPT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AR ready — ACCEPT=ARVALID∧ARREADY read address accepted · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "afifo") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "WR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "RD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "LEVEL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Async FIFO — LEVEL=WR∧RD both sides update level · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "huge-p") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HUGE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HIT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "COVER" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Huge page — COVER=HUGE∧HIT one PTE covers many · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pref-st") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "STREAM" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MISS" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PREF" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Stream pref — PREF=STREAM∧MISS stream miss prefetches next · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "wcomb") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "STORE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MERGE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "COMB" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Write combine — COMB=STORE∧MERGE stores merge in buffer · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "nc-r") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "NC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ACCESS" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "BYPASS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "NC region — BYPASS=NC∧ACCESS noncacheable bypasses cache · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "dir-sh") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SHARE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "READ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "S" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Dir share — S=SHARE∧READ directory records sharer · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "dir-own") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "OWN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "WRITE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "M" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Dir owner — M=OWN∧WRITE directory grants owner · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tlb-f") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "WALK" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PTE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FILL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "TLB fill — FILL=WALK∧PTE walk installs TLB entry · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sect") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SECTOR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VALID" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Sectored line — HIT=SECTOR∧VALID sector valid hits · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "chi-rq") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "REQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CREDIT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SEND" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "CHI req — SEND=REQ∧CREDIT request needs credit · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "flit") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "VALID" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "READY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "MOVE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Flit move — MOVE=VALID∧READY flit advances on link · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "hflit") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HEAD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ROUTE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SETUP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Head flit — SETUP=HEAD∧ROUTE head sets up the route · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tflit") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TAIL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "OPEN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FREE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Tail flit — FREE=TAIL∧OPEN tail frees the path · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "worm") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "BODY" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LOCK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HOLD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Wormhole — HOLD=BODY∧LOCK body holds locked path · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "vc-cr") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "VC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CREDIT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "VC credit — GO=VC∧CREDIT virtual channel has credit · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "barr") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ARRIVE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ALL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "RELEASE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Barrier — RELEASE=ARRIVE∧ALL all agents release · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "xy-rt") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DX" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TURN" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "XY route — TURN=DX∧DY dimension order turns · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "misa-a") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EXT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "AVAIL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MISA — AVAIL=EXT∧EN extension advertised when enabled · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mhart") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HART" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "READ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ID" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MHARTID — ID=HART∧READ hart id is readable · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "satp-p") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MODE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PPN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ROOT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SATP PPN — ROOT=MODE∧PPN root page table set · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "stimec") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TIME" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CMP" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "IRQ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "STIMECMP — IRQ=TIME∧CMP timer compare fires · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "senv") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CFG" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "S" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ENV" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SENVCFG — ENV=CFG∧S S-mode env config applies · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "misa-m") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MXL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "READ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WIDTH" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MISA MXL — WIDTH=MXL∧READ XLEN field readable · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "scause-i") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IRQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "STRAP" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "INT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SCAUSE interrupt — INT=IRQ∧STRAP S-mode IRQ bit · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "stvec-v") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "VECT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SIRQ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OFF" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "STVEC vectored — OFF=VECT∧SIRQ S-mode vector offset · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "leff") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CIN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "COUT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "G" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Logical effort — G=CIN∧COUT topology shapes G · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "geff") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FANOUT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SIZE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "H" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Electrical effort — H=FANOUT∧SIZE electrical load ratio · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "beff") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "BRANCH" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "OFF" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "B" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Branching effort — B=BRANCH∧OFF off-path branching · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "peff") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "G" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "H" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "F" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Path effort — F=G∧H path effort multiplies · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "seff") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "F" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "N" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FHAT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Stage effort — FHAT=F∧N each stage shares effort · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tau") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "UNIT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TAU" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Tau unit — TAU=RC∧UNIT process time unit · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "dibl") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SHORT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VDS" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "LEAK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "DIBL — LEAK=SHORT∧VDS short-channel barrier lower · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "np-d") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EVAL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PRE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DUAL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "NP domino — DUAL=EVAL∧PRE dual-rail evaluate · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "nmos2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "G" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "nMOS pull-down on \u2014 PD=G\u2227EN gate with enable pulls down \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pmos2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "G" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PU" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "pMOS pull-up on \u2014 PU=G\u2227EN active gate with enable pulls up \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pass2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "D" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Pass transistor enable \u2014 Y=EN\u2227D enabled pass conducts \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ratio2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PU" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Ratioed fight win \u2014 OK=PD\u2227PU pull-down beats weak pull-up \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "aoi2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "AND" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "OR" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AOI complex enable \u2014 Y=AND\u2227OR complex CMOS density \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "oai2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "OR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "AND" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "OAI complex enable \u2014 Y=OR\u2227AND complex CMOS density \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tg2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "D" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Transmission gate pass \u2014 Y=EN\u2227D enabled TG passes full levels \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "keeper2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DRV" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "WEAK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HOLD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Weak keeper hold \u2014 HOLD=DRV\u2227WEAK strong drive with weak retain \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "cskew") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LAUNCH" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CAPTURE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SKEW" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Clock skew — SKEW=LAUNCH∧CAPTURE edge difference · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "uskew") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LATE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SETUP" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HELP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Useful skew — HELP=LATE∧SETUP late capture helps setup · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "borrow") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TRANSP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SLACK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "LOAN" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Time borrow — LOAN=TRANSP∧SLACK latch borrows time · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "platch") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PULSE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "D" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Q" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Pulse latch — Q=PULSE∧D pulsed latch samples · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "scen") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SHIFT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Scan enable — SHIFT=SE∧CLK scan shift armed · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tck") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TCK" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "TMS" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TAP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "JTAG TCK — TAP=TCK∧TMS TAP advances on TCK · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tdi") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TDI" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SHIFT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "CHAIN" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "JTAG TDI — CHAIN=TDI∧SHIFT data enters scan chain · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mpw") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HIGH" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LOW" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Min pulse — OK=HIGH∧LOW both phases meet width · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mesh") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "X" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "Y" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HOP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("Mesh hop — HOP=X∧Y grid neighbor hop · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "adapt") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CONG" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ALT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "REROUTE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Adaptive route — REROUTE=CONG∧ALT congestion picks alternate · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "esc-vc") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DEAD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ESC" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FREE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Escape VC — FREE=DEAD∧ESC escape channel breaks deadlock · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "turn-m") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TURN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ALLOW" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Turn model — OK=TURN∧ALLOW allowed turn proceeds · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "hotsp") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LOAD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CENTER" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HOT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Hotspot — HOT=LOAD∧CENTER center load concentrates · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "valiant") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RAND" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DEST" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TWO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Valiant — TWO=RAND∧DEST random intermediate then dest · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "wfirst") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "WEST" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "NEED" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FIRST" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "West-first — FIRST=WEST∧NEED west before other turns · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "nlast") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "NORTH" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DONE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "LAST" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "North-last — LAST=NORTH∧DONE north only after others · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "iq-f") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ALLOC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FULL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "STALL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "IQ full — STALL=ALLOC∧FULL issue queue full stalls · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "stq-f") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "STORE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FULL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "STALL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "STQ full — STALL=STORE∧FULL store queue full stalls · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "poison") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "BAD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "USE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SQUASH" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Poison use — SQUASH=BAD∧USE poisoned value kills uop · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "disp-w") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "READY" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SLOTS" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DISP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Dispatch width — DISP=READY∧SLOTS width-limited dispatch · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "iss-w") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "READY" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PORTS" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ISSUE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Issue width — ISSUE=READY∧PORTS port-limited issue · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "bypass") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PROD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CONS" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FWD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Bypass net — FWD=PROD∧CONS result bypasses to consumer · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "stset") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PRED" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LOAD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WAIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Store set — WAIT=PRED∧LOAD predicted dependence waits · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ras-ov") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PUSH" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FULL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DROP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "RAS overflow — DROP=PUSH∧FULL full RAS drops push · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "nmh") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "VOH" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VIH" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "NMH" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "NMH — NMH=VOH∧VIH high noise margin exists · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "nml") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "VIL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VOL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "NML" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "NML — NML=VIL∧VOL low noise margin exists · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "restore") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DEG" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "GATE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "RAIL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Restore — RAIL=DEG∧GATE gate restores degraded level · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "regen") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "GAIN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SHARP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Regenerate — SHARP=IN∧GAIN gain regenerates levels · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "vth-sw") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "VIN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MID" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SWITCH" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Switching threshold — SWITCH=VIN∧MID Vin crosses midpoint · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "vtc") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "VIN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "INV" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "VOUT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "VTC — VOUT=VIN∧INV inverter transfer maps Vin · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "unity") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SLOPE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "NEG1" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "UG" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Unity gain — UG=SLOPE∧NEG1 unity-gain points bound noise · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "low-sw") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SWING" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SENSE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Low swing — OK=SWING∧SENSE sensed low swing valid · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sstatus") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SIE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "READ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "VIEW" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SSTATUS — VIEW=SIE∧READ S-mode status readable · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sie-g") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SIE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PEND" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TAKE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SIE gate — TAKE=SIE∧PEND SIE enables pending IRQ · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sip-p") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IRQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PEND" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SIP pending — PEND=IRQ∧EN pending bit latches · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sedeleg") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EXC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DELEG" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TO_S" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SEDELEG — TO_S=EXC∧DELEG exception delegated to S · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sideleg") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IRQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DELEG" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TO_S" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SIDELEG — TO_S=IRQ∧DELEG interrupt delegated to S · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sepc-w") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TRAP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PC" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SAVE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SEPC write — SAVE=TRAP∧PC trap saves return PC · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "stval-c") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FAULT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ADDR" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "BAD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "STVAL capture — BAD=FAULT∧ADDR fault address captured · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pmpcfg") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CFG" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LOCK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ARM" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "PMPCFG — ARM=CFG∧LOCK region config armed · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "snp-f") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SNOOP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FILTER" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PASS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Snoop filter — PASS=SNOOP∧FILTER filter lets snoop through · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "incl-l2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "L1" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "L2" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HOLD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Inclusive L2 — HOLD=L1∧L2 L2 must hold L1 lines · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "excl-l2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "L1" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "L2" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "MOVE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Exclusive L2 — MOVE=L1∧L2 line moves not duplicates · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "wna") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MISS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "STORE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "BYPASS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Write-no-allocate — BYPASS=MISS∧STORE store miss bypasses fill · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "vic-c") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EVICT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DIRTY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HOLD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Victim cache — HOLD=EVICT∧DIRTY dirty victim held briefly · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "page-w") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MISS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "WALK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PTE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Page walk — PTE=MISS∧WALK walk returns page PTE · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tlb-w") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MISS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FILL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "TLB walk fill — HIT=MISS∧FILL miss walk fills TLB · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sf-m") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DIR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SNOOP" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DROP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Snoop filter miss — DROP=DIR∧SNOOP directory miss drops snoop · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ks") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "G" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "P" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "C" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Kogge-Stone — C=G∨(P∧Cin) prefix carry combine · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "bk") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "G" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "P" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "C" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Brent-Kung — C=G∨(P∧Cin) sparse prefix carry · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "csa32") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 140 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 220 }, { label: "B" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 300 }, { label: "Cin" });
    placeComponent(binding, "C-LED", { x: 640, y: 160 }, { label: "S" });
    placeComponent(binding, "C-LED", { x: 640, y: 260 }, { label: "Cout" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("CSA 3:2 — S=A⊕B⊕Cin Cout majority · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "be") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "Y0" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "Y1" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SEL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Booth encode — SEL=Y0⊕Y1 overlapping radix-2 digit · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "popc") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "N" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("Popcount bit — N=A∨B ones contribute · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "lzc") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MSB" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "REST" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Z" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Leading zero — Z=¬MSB∧REST zeros until first 1 · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "satadd") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SUM" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "OV" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SAT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Saturate add — SAT=SUM∨OV clamp on overflow · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ohmux") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "OH" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "D" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("One-hot mux — Y=OH∧D selected data · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tori") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EDGE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "WRAP" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HOP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Torus wrap — HOP=EDGE∧WRAP edge wraps to far side · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "dline") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CROSS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VC1" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Dateline — OK=CROSS∧VC1 ring dateline uses escape VC · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "obliv") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SRC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DST" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PATH" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Oblivious route — PATH=SRC∧DST fixed path ignores load · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "bpres") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FULL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "REQ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "STALL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Backpressure — STALL=FULL∧REQ full downstream stalls request · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "arbr") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "R0" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "R1" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GNT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "RR arbiter — GNT=R0∨R1 round-robin serves a requester · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "arbf") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HI" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LO" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GNT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Fixed arbiter — GNT=HI∨LO high wins over low · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "vchan") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FREE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "REQ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ALLOC" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "VC allocate — ALLOC=FREE∧REQ free VC grants request · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sa-g") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "VA" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PORT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SA" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Switch alloc — SA=VA∧PORT VA plus free port wins SA · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "free-l") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RETIRE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "OLD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FREE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Freelist release — FREE=RETIRE∧OLD retire frees old phys reg · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "btb-m") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "BR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MISS" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "NT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "BTB miss — NT=BR∧MISS miss falls through not-taken · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ras-u") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CALL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LINK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PUSH" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "RAS push — PUSH=CALL∧LINK call pushes return link · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ras-d") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RET" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HIT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "POP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "RAS pop — POP=RET∧HIT return pops predicted target · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ret-s") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RET" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "TOP" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TGT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Return stack — TGT=RET∧TOP top-of-stack is return target · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ibr") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IND" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BTB" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TGT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Indirect branch — TGT=IND∧BTB BTB supplies indirect target · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "loop-t") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CNT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ZERO" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "EXIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Loop terminate — EXIT=CNT∧ZERO counter hits zero exit · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "itt") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HIST" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "TAG" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ITTAGE hit — HIT=HIST∧TAG tagged history matches · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mmie") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MIE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "GIE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "EN" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "M-status MIE — EN=MIE∧GIE global interrupt enable · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mieg") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PEND" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MIE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FIRE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MIE gate — FIRE=PEND∧MIE pending and MIE fires IRQ · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mepcw") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TRAP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PC" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SAVE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MEPC write — SAVE=TRAP∧PC trap saves PC to MEPC · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mtvalc") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FAULT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ADDR" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "CAP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MTVAL capture — CAP=FAULT∧ADDR fault captures bad address · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "wfiw") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IDLE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "IRQ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WAKE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "WFI wait — WAKE=IDLE∧IRQ IRQ wakes WFI wait · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "srete") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SRET" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SIE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "RET" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SRET enable — RET=SRET∧SIE SRET returns with SIE restore · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sfencv") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FENCE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ASID" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "INV" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SFENCE.VMA — INV=FENCE∧ASID fence invalidates TLB ASID · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sv39v") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "VA" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VALID" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PTE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SV39 walk — PTE=VA∧VALID valid VA walks to PTE · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "agea") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "OLD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "REQ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GNT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Age arbiter — GNT=OLD∧REQ oldest ready wins · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "marb") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ROW" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "COL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GNT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Matrix arbiter — GNT=ROW∧COL matrix cell grants · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "arbl") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MRU" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "REQ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GNT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "LRU arbiter — GNT=MRU∧REQ least-recent ready wins · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "credb") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SEND" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CRED" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "BUB" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Credit bubble — BUB=SEND∧CRED send without credit bubbles · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "vcg") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "WIN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HOLD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GNT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "VC grant hold — GNT=WIN∧HOLD winner holds VC grant · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "stg") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "VA" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SA" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ST" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ST grant — ST=VA∧SA switch traversal after SA · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "rcg") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HEAD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ROUTE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "RC" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "RC grant — RC=HEAD∧ROUTE head flit computes route · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "cutt") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HEAD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BODY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "CUT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Cut-through — CUT=HEAD∧BODY body follows head without store · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "strp") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "STRIDE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HIT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PREF" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Stride pref — PREF=STRIDE∧HIT steady stride prefetches next · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sbuf") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SEQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MISS" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FILL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Stream buffer — FILL=SEQ∧MISS sequential miss fills stream · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "plru") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TREE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MISS" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "VICT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "PLRU victim — VICT=TREE∧MISS tree bits pick victim · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "srrip") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RRPV" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MAX" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "VICT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SRRIP victim — VICT=RRPV∧MAX max RRPV is victim · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "waya") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PRED" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "TAG" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Way predict — HIT=PRED∧TAG predicted way tag hits · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "fb") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MISS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LINE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HOLD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Fill buffer — HOLD=MISS∧LINE miss holds fill line · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mshrc") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MISS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SAME" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "JOIN" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MSHR coalesce — JOIN=MISS∧SAME same-line miss joins MSHR · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "dirf") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "REQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "OWNER" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FWD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Directory forward — FWD=REQ∧OWNER owner forwards data · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "qosw") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "WGT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "REQ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GNT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "QoS weight — GNT=WGT∧REQ weighted class wins share · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pinv") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LOW" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HOLD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "BLOCK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Priority invert — BLOCK=LOW∧HOLD low holder blocks high · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "dimo") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "XDONE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "YNEED" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TURN" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Dim-order — TURN=XDONE∧YNEED finish X before Y turn · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "xyyx") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "XY" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "YX" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "XY-YX — OK=XY∨YX dual DOR classes avoid deadlock · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "looka") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "NEXT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HEAD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "LA" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Look-ahead — LA=NEXT∧HEAD next hop known at head · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "specsa") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SPEC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VA" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SA" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Spec SA — SA=SPEC∧VA speculative SA races VA · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tokb") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TOKEN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PKT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SEND" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Token bucket — SEND=TOKEN∧PKT token admits packet · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mcast") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ROOT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MASK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FAN" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Multicast — FAN=ROOT∧MASK root fans to mask set · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mxrb") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MXR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "XONLY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "READ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MXR — READ=MXR∧XONLY executable pages become readable · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "twb") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TW" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "WFI" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TRAP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "TW trap — TRAP=TW∧WFI TW traps lower-priv WFI · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ube") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "UBE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ULOAD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "BE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "UBE — BE=UBE∧ULOAD user big-endian loads · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "menvc") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FIOM" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "APPLY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ENV" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MENVCFG — ENV=FIOM∧APPLY machine envcfg applies · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "senvc") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CBZE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "APPLY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ENV" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SENVCFG — ENV=CBZE∧APPLY supervisor envcfg applies · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "scount") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "UMODE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SCOUNTEREN — OK=EN∧UMODE U-mode counter read allowed · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mcounth") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SMODE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MCOUNTEREN — OK=EN∧SMODE S-mode counter read allowed · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "minh") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "INH" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "TICK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HOLD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MCOUNTINHIBIT — HOLD=INH∧TICK inhibit freezes counter · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "meta") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LOC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "GLB" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PICK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Meta predictor — PICK=LOC∨GLB chooser picks a table · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "conf") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PRED" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HI" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "USE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Confidence — USE=PRED∧HI high confidence uses predict · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "nlu") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "UOP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DEC" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "N" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "NLU count — N=UOP∧DEC decoded uops counted · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "awake") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TAG" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MATCH" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "RDY" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Wakeup match — RDY=TAG∧MATCH broadcast tag wakes · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "selq") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RDY" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PORT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ISS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Select queue — ISS=RDY∧PORT ready plus free port issues · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tageu") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "U" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HIT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "KEEP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "TAGE useful — KEEP=U∧HIT useful bit keeps entry · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "btba") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MISS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "TAKEN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ALLOC" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "BTB allocate — ALLOC=MISS∧TAKEN taken miss allocates · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "cmw") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HEAD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DONE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "COM" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Commit width — COM=HEAD∧DONE head done commits · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mill") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CGD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "GAIN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "CM" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Miller — CM=CGD∧GAIN gain multiplies Cgd · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "slew") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "I" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "C" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SR" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Slew rate — SR=I∧C current into C sets slew · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ctle") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HF" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CH" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "EQ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "CTLE — EQ=HF∧CH high-freq boost equalizes channel · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ffe") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TAP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PRE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TX" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "FFE — TX=TAP∧PRE pre-cursor tap shapes TX · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "dfe") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PREV" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "W" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SUB" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "DFE — SUB=PREV∧W prior bit weighted subtract · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "cdr") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EDGE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "LOCK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "CDR lock — LOCK=EDGE∧PD phase detect locks clock · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "termz") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "Z0" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "RT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "MATCH" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Term Z — MATCH=Z0∧RT termination matches Z0 · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "rcd") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "R" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "C" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TAU" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("RC delay — TAU=R∧C product sets delay · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "esp") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ON" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DC" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "COV" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Espresso — COV=ON∨DC cover uses ON and don't-cares · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "bdd") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "VAR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ORD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "NODE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "BDD — NODE=VAR∧ORD ordered var builds node · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sop") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "T1" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "T2" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "F" });
    setSeededEmpty(true);
    setStatus(coachToastCopy("SOP — F=T1∨T2 sum of products · Living Device", configuredLocale()));
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pos") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "C1" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "C2" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "F" });
    setSeededEmpty(true);
    setStatus(coachToastCopy("POS — F=C1∧C2 product of sums · Living Device", configuredLocale()));
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "dmx") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "D" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SEL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("Demux — Y=D∧SEL selected path gets data · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "oh") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("One-hot — OK=A⊕B exactly one hot · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "gry") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "B0" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B1" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "G" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Gray — G=B0⊕B1 adjacent codes differ by one · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ham") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "P" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "D" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "CHK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("Hamming — CHK=P⊕D parity checks data · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "flitq") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FLIT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SPACE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ENQ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Flit queue — ENQ=FLIT∧SPACE free slot enqueues flit · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sah") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "GNT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BODY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HOLD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SA hold — HOLD=GNT∧BODY SA held through body flits · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "vah") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ALLOC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "KEEP" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HOLD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "VA hold — HOLD=ALLOC∧KEEP VC held while keep · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "xbarg") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "OUT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "XBAR" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Crossbar grant — XBAR=IN∧OUT matched ports connect · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "routet") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DST" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HIT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PORT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Route table — PORT=DST∧HIT table hit picks output · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "inj") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PKT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "READY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "INJ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Inject — INJ=PKT∧READY NI injects when ready · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ej") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LOCAL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "TAIL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "EJECT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Eject — EJECT=LOCAL∧TAIL local tail ejects packet · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ordr") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SEQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BUF" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "REL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Reorder — REL=SEQ∧BUF in-order seq releases buffer · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mesio") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SHARED" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "STORE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OWN" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MESI Owned — OWN=SHARED∧STORE store upgrades shared to owned · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "moesif") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FWD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "REQ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "RESP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MOESI Forward — RESP=FWD∧REQ forwarder answers snoop · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "setd") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WIN" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Set duel — WIN=A∨B dueling policies pick a winner · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "hitum") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HIT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MISS" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PROG" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Hit-under-miss — PROG=HIT∧MISS hit proceeds under miss · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "filld") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DATA" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LAST" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DONE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Fill done — DONE=DATA∧LAST last beat completes fill · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "dinv") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DIR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "INV" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ACK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Dir invalidate — ACK=DIR∧INV directory invalidate acked · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "prefn") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "NEXT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CONF" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ISS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Prefetch next — ISS=NEXT∧CONF confident next issues · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "vicw") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DIRTY" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EVICT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WB" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Victim writeback — WB=DIRTY∧EVICT dirty victim writes back · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "cyc") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "INC" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "CYCLE — INC=EN∧CLK enabled cycle counter ticks · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "instr") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RET" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "INC" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "INSTRET — INC=RET∧EN retired insn increments · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "timr") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MTIME" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "RD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "VAL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "TIME — VAL=MTIME∧RD time CSR reads mtime · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "hpme") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EVT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "CNT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "HPM — CNT=EVT∧EN event with enable counts · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mhpme") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SEL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EVT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "CFG" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MHPMEVENT — CFG=SEL∧EVT event select configures HPM · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sscof") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "OF" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "IE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "IRQ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SSCOFPMF — IRQ=OF∧IE overflow with IE raises IRQ · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "stcmp") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TIME" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CMP" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FIRE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "STIMECMP — FIRE=TIME∧CMP time meets compare · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mtime") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TICK" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "RUN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ADV" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "mtime — ADV=TICK∧RUN free-running timer advances · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "wall") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CSA" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "RED" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Wallace — RED=PP∧CSA partial products reduce in tree · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "dadd") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DOT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MAX" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "THIN" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Dadda — THIN=DOT∧MAX dots thin to max height · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "hc") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "G" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "P" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "C" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("Han-Carlson — C=G∨P hybrid prefix carry · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "csa42") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 140 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 220 }, { label: "B" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 300 }, { label: "Cin" });
    placeComponent(binding, "C-LED", { x: 640, y: 160 }, { label: "S" });
    placeComponent(binding, "C-LED", { x: 640, y: 260 }, { label: "Cout" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "CSA 4:2 — S=A⊕B⊕Cin Cout compresses four to two · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "booth4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "Y" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "Y2" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SEL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Booth radix-4 — SEL=Y⊕Y2 overlapping triplet selects · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "arrm") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "AI" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BJ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Array mul — PP=AI∧BJ bit product forms PP · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "rest") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "R" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "D" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Q" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Restoring div — Q=R∧D trial subtract sets quotient · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tzc") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LSB0" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "REST" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Z" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Trailing zero — Z=LSB0∧REST zeros while LSB clear · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sqsh") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MISP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "YOUNG" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "KILL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Squash recover — KILL=MISP∧YOUNG younger uops squash · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "renm") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ARCH" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FREE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PHYS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Rename map — PHYS=ARCH∧FREE arch maps to free phys · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "robc") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HEAD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SAFE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "RET" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ROB commit — RET=HEAD∧SAFE safe head retires · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "iqs") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RDY" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "OLDEST" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PICK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "IQ select — PICK=RDY∧OLDEST oldest ready wins IQ · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "alu2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "UOP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "P1BUSY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "P2" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ALU port2 — P2=UOP∧P1BUSY second ALU takes overflow · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mulp") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MUL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FREE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ISS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MUL port — ISS=MUL∧FREE mul issues to free pipe · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "divp") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DIV" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "IDLE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "DIV port — GO=DIV∧IDLE div starts when unit idle · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "agen") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "BASE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "OFF" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "EA" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AGEN — EA=BASE∧OFF base plus offset forms EA · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "vca") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "REQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FREE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "VC" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "VC alloc — VC=REQ∧FREE request wins free VC · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "swa") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "WIN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "OUTFREE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GRANT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SW alloc — GRANT=WIN∧OUTFREE winner takes free outport · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "xbac") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MATCH" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "XFER" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Xbar connect — XFER=IN∧MATCH matched input crosses · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "headh") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HEAD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VALID" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ROUTE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Head flit — ROUTE=HEAD∧VALID head flit starts route · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "bodyh") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "BODY" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HOLD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PASS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Body flit — PASS=BODY∧HOLD body follows held path · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tailh") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TAIL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DONE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FREE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Tail flit — FREE=TAIL∧DONE tail frees held resources · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "credr") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SLOT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EMPTY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "CRED" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Credit return — CRED=SLOT∧EMPTY empty slot returns credit · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "vcstl") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "STARVE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "IDLE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "STEAL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "VC steal — STEAL=STARVE∧IDLE starved flow steals idle VC · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "snpd") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HIT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "OWNER" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DATA" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Snoop data — DATA=HIT∧OWNER owner supplies snoop data · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "invk") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "INV" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LOCAL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ACK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Inv ack — ACK=INV∧LOCAL local line acks invalidate · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "wbd") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DIRTY" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EVICT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WB" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "WB data — WB=DIRTY∧EVICT dirty eviction writes back · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "filq") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MISS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SLOT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ENQ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Fill queue — ENQ=MISS∧SLOT miss enqueues free fill slot · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "l2h") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TAG" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VALID" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "L2 hit — HIT=TAG∧VALID matching valid tag hits L2 · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "l2m") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "REQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "NOHIT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "MISS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "L2 miss — MISS=REQ∧NOHIT request with no hit is miss · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "msha") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MISS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FREE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ALLOC" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MSHR alloc — ALLOC=MISS∧FREE miss takes free MSHR · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mfull") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MISS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FULL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "STALL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MSHR full — STALL=MISS∧FULL full MSHR stalls new miss · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "asidf") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ASID" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MATCH" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FLUSH" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ASID flush — FLUSH=ASID∧MATCH matching ASID flushes TLB · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tlbsf") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SFENCE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LOCAL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "INV" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "TLB SFENCE — INV=SFENCE∧LOCAL local SFENCE invalidates TLB · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ecalu") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ECALL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "UMODE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TRAP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ECALL U — TRAP=ECALL∧UMODE user ecall traps to S · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mretr") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MRET" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MMODE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "REST" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MRET restore — REST=MRET∧MMODE mret restores prior mode · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sretr") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SRET" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SMODE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "REST" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SRET restore — REST=SRET∧SMODE sret restores prior mode · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pmpr") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LOAD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ALLOW" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "PMP read — OK=LOAD∧ALLOW PMP allows the load · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pmpw") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "STORE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ALLOW" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "PMP write — OK=STORE∧ALLOW PMP allows the store · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "satpm") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MODE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VALID" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "VM" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SATP mode — VM=MODE∧VALID valid mode enables VM · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "glitchf") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PULSE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "WIDE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PASS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Glitch filter — PASS=PULSE∧WIDE only wide pulse passes · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "metas") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ASYNC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EDGE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "META" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Metastability — META=ASYNC∧EDGE async near edge can metastable · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "drives") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "STRONG" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "WEAK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WIN" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Drive strength — WIN=STRONG∧WEAK strong drive wins weak · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "floatz") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "OFF" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Z" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Float Z — Z=EN∧OFF disabled driver floats Z · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pullw") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ZBUS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PULL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "LEVEL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Pull weak — LEVEL=ZBUS∧PULL pull sets floating bus level · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "zprop") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "INZ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PASS" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OUTZ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Z propagate — OUTZ=INZ∧PASS Z propagates through pass · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "contn") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "D0" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "D1" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "X" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Contention — X=D0∧D1 opposing drives contend to X · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "stren") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SUP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "INF" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "RES" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Strength resolve — RES=SUP∧INF superior strength resolves · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "xyr") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DX" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DONE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "XY route — Y=DX∧DONE Y-turn after X done · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "yxr") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DY" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DONE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "X" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "YX route — X=DY∧DONE X-turn after Y done · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "escp") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "BLOCK" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ESC" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "USE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Escape VC — USE=BLOCK∧ESC blocked flow uses escape · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "date") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CROSS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "RING" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "VC1" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Dateline — VC1=CROSS∧RING ring dateline forces VC1 · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ucast") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DST" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MATCH" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ONE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Unicast — ONE=DST∧MATCH single dest match delivers · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "barack") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ARRIVE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ALL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ACK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Barrier ack — ACK=ARRIVE∧ALL all arrivals ack barrier · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "wrap") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EDGE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "TORUS" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WRAP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Wrap-around — WRAP=EDGE∧TORUS torus edge wraps · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pktg") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "AGE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "STARVE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PRIO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Packet age — PRIO=AGE∧STARVE aged starved packet gains prio · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "lsu2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MEM" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FREE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ISS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "LSU port — ISS=MEM∧FREE mem uop issues to free LSU · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "brp") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "BR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FREE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ISS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "BR port — ISS=BR∧FREE branch issues to free BR unit · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "dcp") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "REQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "TAG" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "D$ port — HIT=REQ∧TAG dcache req with tag hit · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "icp") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FETCH" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HIT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "LINE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "I$ port — LINE=FETCH∧HIT icache fetch hit returns line · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "fpup") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FREE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ISS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "FPU port — ISS=FP∧FREE fp uop issues to free FPU · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ldf") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LOAD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MATCH" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FWD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Load forward — FWD=LOAD∧MATCH load forwards from matching store · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pfq") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MISS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SLOT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ENQ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Prefetch queue — ENQ=MISS∧SLOT miss enqueues free prefetch slot · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "stl2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "STORE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SAME" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "STLF hit — HIT=STORE∧SAME store-to-load forward same addr · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "minr") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DST" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SHORT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PICK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Min route — PICK=DST∧SHORT shortest path toward dest · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "holb") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HEAD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BLOCK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "STALL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "HOL block — STALL=HEAD∧BLOCK head-of-line blocks tail · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "west") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DXNEG" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ROUTE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "W" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "West turn — W=DXNEG∧ROUTE negative dx picks west · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "nrth") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DYPOS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ROUTE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "N" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "North turn — N=DYPOS∧ROUTE positive dy picks north · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "adpt") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CONG" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ALT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DET" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Adaptive route — DET=CONG∧ALT congestion detours on alt · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "vali") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RAND" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DST" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "VIA" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Valiant route — VIA=RAND∧DST random intermediate then dest · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "hopc") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HOP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MAX" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DROP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Hop count — DROP=HOP∧MAX hop count at max drops · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "turnc") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FROM" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "TO" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Turn model — OK=FROM∧TO allowed turn pair passes · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "wfi") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IDLE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "IRQ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WAKE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "WFI wake — WAKE=IDLE∧IRQ idle waits until IRQ wakes · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "vmf") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FENCE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VM" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SYNC" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "VM fence — SYNC=FENCE∧VM fence syncs VM translations · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pmpx") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FETCH" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "XOK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "PMP exec — OK=FETCH∧XOK PMP allows execute · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pmpc") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CFG" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LOCK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HOLD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "PMP cfg lock — HOLD=CFG∧LOCK locked CFG holds · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "henvc") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HENV" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "V" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "APPLY" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "HENVCFG — APPLY=HENV∧V HENVCFG applies in V-mode · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mtimeh") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LOW" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CARRY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HIGH" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "mtimeh — HIGH=LOW∧CARRY low wrap advances high · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mstat") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MIE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PEND" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TAKE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MSTATUS MIE — TAKE=MIE∧PEND global MIE takes pending · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mepcr") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TRAP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PC" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SAVE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MEPC save — SAVE=TRAP∧PC trap saves PC to mepc · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "llsc") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SC" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PAIR" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "LL/SC pair — PAIR=LR∧SC linked load pairs with SC · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "scfl") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LOST" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FAIL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SC fail — FAIL=SC∧LOST SC fails when reservation lost · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "amoa") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "AMO" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ADD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SUM" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AMO add — SUM=AMO∧ADD atomic add updates memory · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "amos") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "AMO" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SWAP" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OLD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AMO swap — OLD=AMO∧SWAP atomic swap returns old · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "excl") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ADDR" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "MON" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Exclusive mon — MON=LR∧ADDR LR arms exclusive monitor · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "rawr") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "WRITE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "READ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HAZ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "RAW hazard — HAZ=WRITE∧READ read-after-write hazards · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "warw") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "READ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "WRITE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HAZ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "WAR hazard — HAZ=READ∧WRITE write-after-read hazards · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "waww") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "W1" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "W2" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HAZ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "WAW hazard — HAZ=W1∧W2 write-after-write hazards · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "cons") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "C" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Consensus — C=A∧B consensus term from A and B · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "prim") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IMP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MAX" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PRIME" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Prime imp — PRIME=IMP∧MAX maximal implicant is prime · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ess") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PRIME" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ONLY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ESS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Essential — ESS=PRIME∧ONLY only cover makes essential · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "petr") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "COL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ROW" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PROD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Petrick — PROD=COL∧ROW Petrick product of sums · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "cov2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ON" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MIN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "COVER" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Cover min — COVER=ON∧MIN minimal cover hits ON-set · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "impl") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CUBE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "F" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "IMP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("Implicant — IMP=CUBE∧F cube implies F · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "qexp") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "M1" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "M2" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "COMB" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Quine expand — COMB=M1∧M2 adjacent minterms combine · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ucov") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "UNATE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "COVER" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Unate cover — OK=UNATE∧COVER unate cover is valid · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tsu") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "D" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EARLY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Setup time — OK=D∧EARLY D stable early meets setup · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "thld") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "D" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LATE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Hold time — OK=D∧LATE D holds late after edge · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tcq") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CLK" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "Q" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "CQ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Clk-to-Q — CQ=CLK∧Q Q updates after clk-to-Q · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "jitt") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EDGE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "NOISE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "JIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Jitter — JIT=EDGE∧NOISE noise moves edge into jitter · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "cdc") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SRC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DST" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SYNC" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "CDC sync — SYNC=SRC∧DST cross-domain needs sync · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pw") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PULSE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "WIDE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Pulse width — OK=PULSE∧WIDE pulse meets min width · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "asyn") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ASYNC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FILT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "CLEAN" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Async filter — CLEAN=ASYNC∧FILT filter cleans async · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "retim") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LOGIC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MOVE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "BAL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Retiming — BAL=LOGIC∧MOVE move regs balances path · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sth") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DYNEG" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ROUTE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "S" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "South turn — S=DYNEG∧ROUTE negative dy picks south · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "est") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DXPOS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ROUTE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "E" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "East turn — E=DXPOS∧ROUTE positive dx picks east · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "vcz") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "REQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CLASS0" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "VC0" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "VC0 class — VC0=REQ∧CLASS0 class-0 request takes VC0 · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "vco") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "REQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CLASS1" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "VC1" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "VC1 class — VC1=REQ∧CLASS1 class-1 request takes VC1 · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "cthru") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HEAD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FREE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FWD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Cut-through — FWD=HEAD∧FREE head forwards before tail · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ageq") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PKT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "OLD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FRONT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Age queue — FRONT=PKT∧OLD oldest packet to front · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "priq") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HI" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "READY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WIN" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Prio queue — WIN=HI∧READY high-prio ready wins · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "wh") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FLIT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HOLD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PIPE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Wormhole — PIPE=FLIT∧HOLD flits pipe while path held · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ha") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "S" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("Half adder — S=A⊕B sum bit from A and B · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "fa2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "Cin" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Cout" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Full adder — Cout=A∧Cin carry when A and Cin · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "rca") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "Ci" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "Gi" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Co" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Ripple carry — Co=Ci∧Gi stage carry ripples · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "cla2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "G" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "P" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "C" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "CLA carry — C=G∨P look-ahead carry from G or P · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mux4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "D" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SEL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("Mux4 — Y=D∧SEL selected data passes · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "dec3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "A" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Decoder — Y=EN∧A enabled address line fires · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "enc4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "I" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HI" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "A" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Encoder — A=I∧HI highest active input encodes · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "absv") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "NEG" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "X" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ABS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Abs value — ABS=NEG∧X negate when sign set · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "lsq") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SLOT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ENQ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "LSQ enqueue — ENQ=LD∧SLOT load enters free LSQ slot · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "stq") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ST" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SLOT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ENQ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "STQ enqueue — ENQ=ST∧SLOT store enters free STQ slot · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "iqf") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DISP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FULL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "STALL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "IQ full — STALL=DISP∧FULL full IQ stalls dispatch · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "robn") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DISP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FULL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "STALL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ROB full — STALL=DISP∧FULL full ROB stalls dispatch · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "byp2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PROD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "NEED" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FWD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Bypass — FWD=PROD∧NEED producer feeds needy consumer · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "kill2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "BAD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "YOUNG" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "KILL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Kill younger — KILL=BAD∧YOUNG bad event kills younger · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "stal2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HAZ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PIPE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "STALL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Pipe stall — STALL=HAZ∧PIPE hazard stalls the pipe · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "flsh2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MISP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PIPE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FLUSH" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Pipe flush — FLUSH=MISP∧PIPE mispredict flushes pipe · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "bne2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EQ_N" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TAKE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "BNE take — TAKE=EQ_N∧EN not-equal branch fires · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "blt2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TAKE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "BLT take — TAKE=LT∧EN less-than branch fires · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "aluctl") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "F3" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DEC" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ALU control — OP=F3∧DEC funct selects ALU op · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "jtar") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "J" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BASE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TGT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Jump target — TGT=J∧BASE jump uses base target · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ldsext") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SIGN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SEXT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Load sext — SEXT=LD∧SIGN signed load extends · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "stbe") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ST" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MASK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "BE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Store BE — BE=ST∧MASK store enables byte lane · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pchk") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PRIV" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Priv check — OK=PRIV∧EN privilege allows access · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "trapg") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EXC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "IE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TRAP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Trap gate — TRAP=EXC∧IE exception takes when enabled · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "odor") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A_OD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B_OD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "BUS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Open-drain OR — BUS=A_OD∨B_OD either OD pulls bus · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "wand") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "NET" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Wired-AND — NET=A∧B wired net needs both high · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pup") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FLOAT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PU" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HI" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Pull-up — HI=FLOAT∧PU pull-up raises floating net · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pdn") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FLOAT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "LO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Pull-down — LO=FLOAT∧PD pull-down sinks floating net · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "hiz2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EN_N" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DRV" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Z" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Hi-Z disable — Z=EN_N∧DRV disabled driver floats · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "str0") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "S0" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "W1" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WIN" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Strong-0 win — WIN=S0∧W1 strong-0 beats weak-1 · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "xdet") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "X" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("X detect — X=A∧B opposing drives make X · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "keep2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "BUS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HOLD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "KEEP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Bus keeper — KEEP=BUS∧HOLD keeper holds last level · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "wbfill") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ST" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SLOT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ENQ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "WBUF fill — ENQ=ST∧SLOT store enters free write-buffer slot · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "vicb") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EVICT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DIRTY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WB" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Victim buffer — WB=EVICT∧DIRTY dirty victim needs writeback · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "dirinv") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "GETM" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SHARER" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "INV" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Directory invalidate — INV=GETM∧SHARER GetM invalidates sharers · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mesi2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HIT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SNOOP" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SHARE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MESI share — SHARE=HIT∧SNOOP snoop hit keeps Shared · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "plru2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MISS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FULL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "VICTIM" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "PLRU victim — VICTIM=MISS∧FULL full set picks PLRU victim · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mshr2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MISS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SAME" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "MERGE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MSHR merge — MERGE=MISS∧SAME same-line miss merges MSHR · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pref2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "STRIDE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "TRAIN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ISSUE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Prefetch issue — ISSUE=STRIDE∧TRAIN trained stride issues prefetch · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tlb2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LOOKUP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MISS" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WALK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "TLB miss walk — WALK=LOOKUP∧MISS TLB miss starts page walk · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "skid2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "VALID" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "STALL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HOLD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Skid hold — HOLD=VALID∧STALL skid holds accepted beat · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "crd2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CRED" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "REQ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Credit go — GO=CRED∧REQ credit allows forward · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "rr2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "TURN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GRANT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "RR grant — GRANT=A∧TURN round-robin grants on turn · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "prio2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HI" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "REQ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WIN" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Prio win — WIN=HI∧REQ high priority wins grant · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "beat2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "VALID" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "READY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "BEAT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Beat fire — BEAT=VALID∧READY handshake transfers beat · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "stallv") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "VALID" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "RDY_N" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "STALL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Valid stall — STALL=VALID∧RDY_N valid waits when not ready · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "flit2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HEAD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BODY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PKT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Flit packet — PKT=HEAD∧BODY head+body form packet · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "qos2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "QOS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "READY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PASS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "QoS pass — PASS=QOS∧READY high QoS passes first · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "wake2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RDY" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MATCH" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WAKE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Wake match — WAKE=RDY∧MATCH ready tag wakes dependents · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ren2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ARCH" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FREE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "MAP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Rename map — MAP=ARCH∧FREE free phys maps arch reg · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "free2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RETIRE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "OLD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FREE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Freelist return — FREE=RETIRE∧OLD retire frees old phys · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "iss2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RDY" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PORT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ISSUE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Issue select — ISSUE=RDY∧PORT ready op takes free port · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "cmmt2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HEAD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DONE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "COMMIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ROB commit — COMMIT=HEAD∧DONE ROB head commits when done · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sqsh2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MISP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "YOUNG" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SQUASH" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Squash younger — SQUASH=MISP∧YOUNG mispredict squashes younger · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "raw2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "USE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PROD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HAZ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "RAW hazard — HAZ=USE∧PROD consumer needs prior producer · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "btb2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HIT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TGT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "BTB hit target — TGT=PC∧HIT BTB hit supplies target · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "bge2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "GE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TAKE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "BGE take — TAKE=GE∧EN greater-or-equal branch fires · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "bltu2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LTU" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TAKE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "BLTU take — TAKE=LTU∧EN unsigned less-than branch fires · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "slti2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "IMM" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SET" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SLTI set — SET=LT∧IMM compare-immediate sets bit · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "andi2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RS1" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "IMM" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "AND" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ANDI mask — AND=RS1∧IMM immediate AND masks bits · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ori2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RS1" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "IMM" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OR" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ORI set — OR=RS1∨IMM immediate OR sets bits · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "csrr2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CSR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "RD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "CSR read — RD=CSR∧EN CSR read returns value · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "csrw2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "WR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "UPD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "CSR write — UPD=WR∧EN CSR write updates field · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "fence2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PRED" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SUCC" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ORDER" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Fence order — ORDER=PRED∧SUCC fence orders pred before succ · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "retry2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "NACK" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PEND" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "RETRY" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Link retry — RETRY=NACK∧PEND nack reissues pending flit · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "nack2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FULL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "REQ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "NACK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Buffer nack — NACK=FULL∧REQ full buffer nacks request · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ack2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DONE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MATCH" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ACK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Resp ack — ACK=DONE∧MATCH completed beat acks match · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tail2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LAST" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VALID" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TAIL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Tail flit — TAIL=LAST∧VALID last valid beat is tail · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "route2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DEST" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PORT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SEL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Route select — SEL=DEST∧PORT dest matches output port · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "hop2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HOP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MAX" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DROP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Hop drop — DROP=HOP∧MAX hop count hits max drop · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "turn2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "OUT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Turn legal — OK=IN∧OUT allowed turn pair passes · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "token2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TOKEN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "REQ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GRANT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Token grant — GRANT=TOKEN∧REQ token holder grants request · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "waw2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "W1" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "W2" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HAZ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "WAW hazard — HAZ=W1∧W2 two writes same addr order · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "war2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "WR" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HAZ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "WAR hazard — HAZ=RD∧WR read must complete before write · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "snoop2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "BUS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HIT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "RESP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Snoop resp — RESP=BUS∧HIT snoop hit drives bus response · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "incl3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "L1" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "L2" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Inclusive hold — OK=L1∧L2 L1 hit requires L2 present · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "owner2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DIRTY" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SHARE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OWN" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MOESI owner — OWN=DIRTY∧SHARE dirty sharer is owner · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "way2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MISS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FREE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ALLOC" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Way alloc — ALLOC=MISS∧FREE miss fills free way · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "inv2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CMD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HIT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "INV" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Line invalidate — INV=CMD∧HIT invalidate cmd clears hit line · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "clean2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EVICT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CLEAN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DROP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Clean drop — DROP=EVICT∧CLEAN clean victim drops without WB · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "slack2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "REQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ARR" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Timing slack — OK=REQ∧ARR required meets arrival · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "skew2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CLKA" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CLKB" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SKEW" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Clock skew — SKEW=CLKA∧CLKB two edges differ in time · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mtbf2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "META" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "RES" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SAFE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MTBF resolve — SAFE=META∧RES metastability resolves in time · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sync2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ASYNC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SYNC" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Domain sync — SYNC=ASYNC∧CLK async samples into clock · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "latch2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "D" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Q" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Level latch — Q=D∧EN transparent when enable high · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "recov2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CLR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Recovery time — OK=CLR∧CLK async clear meets recovery · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "duty2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HI" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LO" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "BAL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Duty balance — BAL=HI∧LO high and low phases balance · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "glitch2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PULSE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "WIDE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PASS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Glitch filter — PASS=PULSE∧WIDE wide pulse survives filter · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "burst2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LEN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "GO" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "BURST" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Burst fire — BURST=LEN∧GO length+go starts multi-beat · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "id2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "REQ_ID" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "RSP_ID" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "MATCH" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ID match — MATCH=REQ_ID∧RSP_ID response tags request · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "req2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "VALID" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ADDR" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "REQ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Addr request — REQ=VALID∧ADDR valid address issues request · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "resp2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DATA" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LAST" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DONE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Resp done — DONE=DATA∧LAST last data beat completes · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "lock2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LOCK" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "OWN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HOLD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Bus lock — HOLD=LOCK∧OWN lock owner holds bus · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "split2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "WIDE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PART" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Width split — PART=WIDE∧EN wide beat splits to lanes · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "merge2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WIDE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Lane merge — WIDE=A∧B both lanes form wide beat · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "fan2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SRC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FAN" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Fanout enable — FAN=SRC∧EN source fans when enabled · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "xori2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RS1" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "IMM" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "XOR" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "XORI flip — XOR=RS1⊕IMM immediate XOR flips bits · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "slli2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RS1" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SH" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OUT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SLLI shift — OUT=RS1∧SH left shift by immediate · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "srli2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RS1" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SH" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OUT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SRLI shift — OUT=RS1∧SH logical right shift by imm · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "lui2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IMM" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HI" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "LUI place — HI=IMM∧EN upper immediate places high · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "jalr2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "BASE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "IMM" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TGT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "JALR target — TGT=BASE∧IMM base+imm forms jump target · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "lb2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MEM" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "BYTE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "LB load — BYTE=MEM∧EN enabled load takes low byte · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sw2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DATA" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "WE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "STORE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SW store — STORE=DATA∧WE write-enable stores word · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ebreak2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "OPC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TRAP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "EBREAK trap — TRAP=OPC∧EN breakpoint opcode takes trap · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "dmorg2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A_N" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B_N" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "De Morgan — Y=A_N∨B_N NOT(A∧B) equals A'∨B' · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "absorp2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("Absorption — Y=A A∨(A∧B) collapses to A · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "idem2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "A2" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("Idempotent — Y=A∧A2 A∧A equals A · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ident2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ONE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("Identity — Y=A∧ONE A∧1 equals A · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "annul2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ZERO" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("Annihilator — Y=A∧ZERO A∧0 equals 0 · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "dist2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Distributive — Y=A∧B factor form shares A · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "compl2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "A_N" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ONE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("Complement — ONE=A∨A_N A∨A' equals 1 · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "xorid2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ZERO" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("XOR identity — Y=A⊕ZERO A⊕0 equals A · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sop2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TERM0" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "TERM1" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "COVER" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SOP cover — COVER=TERM0∨TERM1 any term covers · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pos2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CLAUSE0" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CLAUSE1" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HOLD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "POS hold — HOLD=CLAUSE0∧CLAUSE1 all clauses hold · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "prime2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PRIME" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "UNIQUE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ESS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Essential prime — ESS=PRIME∧UNIQUE unique prime is essential · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "cov3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ON" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "COVERED" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FULL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Full cover — FULL=ON∧COVERED on-set fully covered · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "nand4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "NAND both — Y=¬(A∧B) NAND of both inputs · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-NAND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "nor4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "NOR either — Y=¬(A∨B) NOR of either input · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-NOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "dist3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "EXP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Distribute expand — EXP=A∧(B∨C) AND distributes over OR · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "compl3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PUSH" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Complement push — PUSH=¬A∨¬B DeMorgan push through AND · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sat2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "OVF" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SIGN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SAT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Saturate clip — SAT=OVF∧SIGN overflow clips to rail · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "cmp2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A_GT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Compare GT — GT=A_GT∧EN enabled greater-than asserts · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "eq2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "EQ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("Equality — EQ=A⊙B equal bits match · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-XNOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "neq2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "NE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("Inequality — NE=A⊕B unequal bits differ · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "min2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A_LT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SEL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "MIN" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Min select — MIN=A_LT∧SEL less-than picks min path · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "max2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A_GT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SEL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "MAX" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Max select — MAX=A_GT∧SEL greater-than picks max path · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "clz2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MSB0" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "CLZ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Count leading zeros — CLZ=MSB0∧EN leading-zero count arms · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "rev2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "REV" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Bit reverse — REV=IN∧EN enabled reverse mirrors bits · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "nm2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "VOH" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VIH" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "NMH" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Noise margin high — NMH=VOH∧VIH high rail clears VIH · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "vil2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "VIN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LIM" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "LOW" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "VIL valid low — LOW=VIN∧LIM input under VIL reads low · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "vih2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "VIN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LIM" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HIGH" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "VIH valid high — HIGH=VIN∧LIM input over VIH reads high · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "vol2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "OUT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LOAD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "VOL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "VOL under load — VOL=OUT∧LOAD low out holds under load · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "voh2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "OUT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LOAD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "VOH" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "VOH under load — VOH=OUT∧LOAD high out holds under load · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "fan3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DRV" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "N" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Fanout budget — OK=DRV∧N drive meets N loads · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tau2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "R" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "C" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TAU" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "RC delay tau — TAU=R∧C resistance and cap set tau · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "slew2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EDGE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FAST" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Slew rate OK — OK=EDGE∧FAST edge meets slew budget · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "age3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "OLD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "RDY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PICK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Age order pick — PICK=OLD∧RDY oldest ready wins issue · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "wake3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TAG" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BROAD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WAKE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Wake broadcast — WAKE=TAG∧BROAD tag broadcast wakes match · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "rob3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HEAD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EXC" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TRAP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ROB exception — TRAP=HEAD∧EXC head exception takes trap · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "iq3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RDY" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "OLD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SEL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "IQ select — SEL=RDY∧OLD ready oldest leaves IQ · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "fwd3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MATCH" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VALID" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FWD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Forward mux — FWD=MATCH∧VALID matching valid result forwards · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "stall3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LOAD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "USE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "STALL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Load-use stall — STALL=LOAD∧USE load-use forces stall · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "flush3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TAKE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "WRONG" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FLUSH" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Branch flush — FLUSH=TAKE∧WRONG mispredict take flushes · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pred3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HIST" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BIAS" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TAKE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Branch predict — TAKE=HIST∧BIAS history and bias predict take · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "cred2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RET" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FREE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Credit return — GO=RET∧FREE returned free credit enables send · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "vc2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CLS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "REQ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "VC" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "VC class pick — VC=CLS∧REQ classed request claims VC · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "rtry2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "NACK" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PEND" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "RETRY" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Nack retry — RETRY=NACK∧PEND nack on pending issues retry · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tmo2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "WAIT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EXP" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TMO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Txn timeout — TMO=WAIT∧EXP waited expiry fires timeout · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "bpres2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FULL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VALID" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HOLD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Backpressure hold — HOLD=FULL∧VALID full valid holds beat · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "adec2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HIT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SEL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DEV" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Addr decode — DEV=HIT∧SEL hit select enables device · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "arb2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "REQA" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MASK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GNT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Masked arbiter — GNT=REQA∧MASK masked request wins grant · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "skid3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IN_V" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "STALL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "CAP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Skid capture — CAP=IN_V∧STALL stalled valid captures skid · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tag2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TAG" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "V" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Tag valid hit — HIT=TAG∧V matching valid tag hits · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "way3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HIT0" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HIT1" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WAY" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Way OR hit — WAY=HIT0∨HIT1 any way hit asserts · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "set2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IDX" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SET" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Set index enable — SET=IDX∧EN enabled index selects set · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "lru2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "COLD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PICK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "VICT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "LRU victim — VICT=COLD∧PICK cold way pick is victim · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mesi3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "OWN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "WR" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "M" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MESI modified — M=OWN∧WR owner write enters M · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "inv3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SNOOP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HIT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "INV" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Snoop invalidate — INV=SNOOP∧HIT snoop hit invalidates line · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "wb2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DIRTY" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EVICT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WB" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Dirty writeback — WB=DIRTY∧EVICT dirty eviction writes back · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "fill2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MISS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DATA" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FILL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Miss fill — FILL=MISS∧DATA miss with data fills line · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pc2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "INC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "NPC" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "PC next — NPC=INC∧EN enabled increment advances PC · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "imm2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ISEL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "IR" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "IMM" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Imm mux — IMM=ISEL∧IR selected immediate from IR · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "alu3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "OP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ALU" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ALU enable — ALU=OP∧EN enabled op drives ALU · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "beq2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BR" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TAKE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Branch equal take — TAKE=EQ∧BR equal branch takes · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "lw2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LOAD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DATA" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WB" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Load writeback — WB=LOAD∧DATA load data writes back · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sw3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "STORE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Store byte-enable — WE=STORE∧BE store with BE writes · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "csr2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CSR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "REN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "RDATA" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "CSR read — RDATA=CSR∧REN enabled CSR read returns · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "trap2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EXC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "IE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TRAP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Trap gate — TRAP=EXC∧IE enabled exception traps · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ras2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RET" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DEPTH" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "POP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "RAS return pop — POP=RET∧DEPTH ret with depth pops · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "btb3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HIT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PRED" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TGT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "BTB target — TGT=HIT∧PRED hit predict supplies target · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ren3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ARCH" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ALLOC" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PHYS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Rename map — PHYS=ARCH∧ALLOC arch dest allocates phys · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "free3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RETIRE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "OLD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FREE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Freelist release — FREE=RETIRE∧OLD retire frees old phys · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "iss3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RDY" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PORT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ISS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Issue port — ISS=RDY∧PORT ready port issues op · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "kill3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MISP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "YOUNG" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "KILL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Kill younger — KILL=MISP∧YOUNG mispredict kills younger · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "cmmt3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HEAD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DONE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "CMT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ROB commit — CMT=HEAD∧DONE head done commits · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sqsh3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TRAP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "TAIL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SQSH" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Squash tail — SQSH=TRAP∧TAIL trap squashes tail · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "flit3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HEAD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BODY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PKT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Flit packet — PKT=HEAD∨BODY head or body forms packet · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "qos3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HI" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "RDY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PASS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "QoS pass — PASS=HI∧RDY high-class ready passes · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "token3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HOLD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "REQ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GNT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Token grant — GNT=HOLD∧REQ token holder grants request · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "route3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DEST" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VALID" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PORT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Route port — PORT=DEST∧VALID valid dest selects port · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "hop3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "OVER" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VALID" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DROP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Hop drop — DROP=OVER∧VALID over-max valid drops · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "turn3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "OUT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Turn allow — OK=IN∧OUT allowed turn pair passes · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "nack3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FULL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "REQ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "NACK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Full nack — NACK=FULL∧REQ full buffer nacks request · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ack3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MATCH" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LAST" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ACK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Match ack — ACK=MATCH∧LAST matching last beat acks · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "hold2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "D" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HOLD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Hold window — HOLD=D∧CLK data held through clock edge · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "setup2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "D" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SETUP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Setup window — SETUP=D∧CLK data stable before clock · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "jitter2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EDGE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "UNC" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "JIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Clock jitter — JIT=EDGE∧UNC uncertain edge adds jitter · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "cdc2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SRC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DST" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "XING" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "CDC crossing — XING=SRC∧DST async domains cross · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "meta2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ASYNC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "META" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Metastability risk — META=ASYNC∧CLK async at clock risks meta · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "async2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RST" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "CLR" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Async clear — CLR=RST∧EN enabled async reset clears · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pulse2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "WIDE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PULSE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Pulse stretch — PULSE=IN∧WIDE wide input stretches pulse · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "edge2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "WAS0" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "NOW1" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "RISE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Rise detect — RISE=WAS0∧NOW1 prior-low current-high rises · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mshr3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MISS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FREE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ALLOC" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MSHR allocate — ALLOC=MISS∧FREE miss with free entry allocates · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tlb3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "VPN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "V" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "TLB hit — HIT=VPN∧V matching valid VPN hits · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pref3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "STRIDE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CONF" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PREF" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Prefetch issue — PREF=STRIDE∧CONF confident stride prefetches · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "snoop3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "BUS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "TAG" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Snoop tag hit — HIT=BUS∧TAG bus probe tag hits · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "dirty2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "WR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HIT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DIRTY" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Dirty set — DIRTY=WR∧HIT write hit sets dirty · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "victim2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "NEED" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "FULL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "EVICT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Victim evict — EVICT=NEED∧FULL full set need evicts · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "line2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FILL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "V" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "INST" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Line install — INST=FILL∧V fill marks line valid · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "excl2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "OWN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CLEAN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "E" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MESI exclusive — E=OWN∧CLEAN sole clean owner is E · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tag3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TAG" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "IDX" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "MATCH" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Tag match \u2014 MATCH=TAG\u2227IDX tag with index matches \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "way4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "WAY" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "V" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Way hit \u2014 HIT=WAY\u2227V valid way select hits \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "set3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IDX" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SEL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Set select \u2014 SEL=IDX\u2227EN enabled index selects set \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "lru3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LRU" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "NEED" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PICK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "LRU pick \u2014 PICK=LRU\u2227NEED need picks LRU victim \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mesi4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PROBE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HIT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "S" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MESI shared \u2014 S=PROBE\u2227HIT probe hit enters S \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "inv4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SNOOP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HIT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "INV" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Snoop inval \u2014 INV=SNOOP\u2227HIT snoop hit invalidates \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "wb3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DIRTY" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EVICT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WB" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Writeback fire \u2014 WB=DIRTY\u2227EVICT dirty evict writes back \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "fill3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MISS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "REQ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Fill request \u2014 REQ=MISS\u2227EN enabled miss requests fill \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tag4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TAG" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "IDX" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "MATCH" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Tag match \u2014 MATCH=TAG\u2227IDX tag with index matches \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "way5") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "WAY" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "V" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Way hit \u2014 HIT=WAY\u2227V valid way select hits \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "set4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IDX" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SEL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Set select \u2014 SEL=IDX\u2227EN enabled index selects set \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "lru4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LRU" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "NEED" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PICK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "LRU pick \u2014 PICK=LRU\u2227NEED need picks LRU victim \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mesi5") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PROBE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HIT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "S" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MESI shared \u2014 S=PROBE\u2227HIT probe hit enters S \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "inv5") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SNOOP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HIT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "INV" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Snoop inval \u2014 INV=SNOOP\u2227HIT snoop hit invalidates \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "wb5") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DIRTY" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EVICT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WB" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Writeback fire \u2014 WB=DIRTY\u2227EVICT dirty evict writes back \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "fill4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MISS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "REQ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Fill request \u2014 REQ=MISS\u2227EN enabled miss requests fill \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "reg2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "WE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DATA" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WR" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Regfile write — WR=WE∧DATA enabled data writes register · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "dec2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "OPC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VALID" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "CTRL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Decode enable — CTRL=OPC∧VALID valid opcode drives controls · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "auipc2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "IMM" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SUM" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AUIPC sum — SUM=PC∧IMM PC plus upper imm forms base · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "jal2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LINK" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "TGT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "JAL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "JAL link — JAL=LINK∧TGT link and target jump-and-link · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "bne3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "NE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BR" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TAKE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Branch not-equal — TAKE=NE∧BR unequal branch takes · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "slt2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SET" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Set-less-than — SET=LT∧EN enabled less-than sets bit · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mul2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "OP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "MUL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Mul enable — MUL=OP∧EN enabled mul op multiplies · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "abi2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CALL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SP" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FRAME" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ABI frame — FRAME=CALL∧SP call with SP builds frame · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "noise2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "VIN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MARGIN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SAFE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Noise margin safe — SAFE=VIN∧MARGIN input inside margin stays safe · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "glitch3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HAZ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "TRANS" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GLITCH" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Static hazard glitch — GLITCH=HAZ∧TRANS hazard transition glitches · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tri2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "D" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "BUS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Tri-state drive — BUS=EN∧D enabled data drives bus · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "od2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PULL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "IDLE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WIRE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Open-drain wire — WIRE=PULL∧IDLE pull-up with idle floats high · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "hyst2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BAND" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OUT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Hysteresis band — OUT=IN∧BAND input past band switches · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "zdet2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FLOAT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SENSE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Z" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Z detect — Z=FLOAT∧SENSE floating sense detects Z · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "maj2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "MAJ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Majority vote — MAJ=A∧B two-of-three pair votes · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "schmitt2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SLOW" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "CLEAN" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Schmitt clean — CLEAN=SLOW∧EN enabled slow edge cleans · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "noise3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "VIN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MARGIN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SAFE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Noise margin safe \u2014 SAFE=VIN\u2227MARGIN input inside margin stays safe \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "glitch4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HAZ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "TRANS" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GLITCH" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Static hazard glitch \u2014 GLITCH=HAZ\u2227TRANS hazard during transition glitches \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tri3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "D" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "BUS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Tri-state drive \u2014 BUS=EN\u2227D enabled data drives bus \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "od3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PULL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "IDLE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WIRE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Open-drain wire \u2014 WIRE=PULL\u2227IDLE pull-up with idle floats high \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "hyst3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BAND" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OUT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Hysteresis band \u2014 OUT=IN\u2227BAND input past band switches \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "zdet3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FLOAT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SENSE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Z" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Floating Z detect \u2014 Z=FLOAT\u2227SENSE floating sense detects Z \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "maj4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "MAJ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Majority vote \u2014 MAJ=A\u2227B two-of-three pair votes \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "schmitt3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SLOW" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "CLEAN" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Schmitt clean \u2014 CLEAN=SLOW\u2227EN enabled slow edge cleans \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "beat3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "VALID" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "READY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FIRE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Ready-valid beat — FIRE=VALID∧READY both high fires beat · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "burst3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LEN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "START" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "BURST" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Burst start — BURST=LEN∧START length with start opens burst · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "id3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SAME" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VALID" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "MATCH" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ID match — MATCH=SAME∧VALID same valid ids complete txn · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "cred3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CNT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SEND" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Credit check — OK=CNT∧SEND nonzero credit allows send · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "vc3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CLASS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CRED" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "VC credit go — GO=CLASS∧CRED classed credit advances VC · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "lock3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "OWN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "HOLD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "LOCK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Bus lock hold — LOCK=OWN∧HOLD owner hold keeps lock · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "split3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "WIDE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "LANE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Lane split — LANE=WIDE∧EN enabled wide splits lanes · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "rdy3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SPACE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ACTIVE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "READY" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Downstream ready — READY=SPACE∧ACTIVE active with space is ready · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "cla3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "G" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "P" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "C" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "CLA carry arm — C=G∨P generate or propagate arms carry · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "rot2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SH" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OUT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Rotate enable — OUT=IN∧SH input with shift rotates · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pop3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "BIT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "CNT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Popcount bit — CNT=BIT∧EN enabled one-bits count · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "bcd2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "BIN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "BCD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "BCD convert — BCD=BIN∧EN enabled binary becomes BCD · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "crc2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DATA" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "POLY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "CRC" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "CRC step — CRC=DATA∧POLY data with poly updates CRC · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "lut2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ADDR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DOUT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "LUT read — DOUT=ADDR∧EN enabled address reads LUT · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "cmp3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "AGT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Compare GT — GT=AGT∧EN enabled greater-than asserts · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "shl2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "IN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SH" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OUT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Shift left — OUT=IN∧SH input with amount shifts left · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "lsq2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ADDR" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ENT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "LSQ allocate — ENT=LD∧ADDR load with address enters LSQ · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "stq2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ST" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "DATA" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Q" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "STQ enqueue — Q=ST∧DATA store with data queues · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "byp3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PROD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "NEED" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "BYP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Bypass forward — BYP=PROD∧NEED producer meets need bypasses · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "raw3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "WR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "RD" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HAZ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "RAW hazard — HAZ=WR∧RD write-read same reg hazards · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "fwd2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EX" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MEM" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SEL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Forward select — SEL=EX∨MEM EX or MEM stage can forward · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "rob2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ALLOC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SPACE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SLOT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ROB allocate — SLOT=ALLOC∧SPACE alloc with space takes slot · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "iq2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DISP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ROOM" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "IQ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "IQ dispatch — IQ=DISP∧ROOM dispatch with room enters IQ · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "wake4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DONE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "WAIT" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WAKE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Wake waiting — WAKE=DONE∧WAIT done result wakes waiter · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pred2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PRED" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VALID" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TAKE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Predict take \u2014 TAKE=PRED\u2227VALID valid prediction takes \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "btb4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TAG" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "V" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "BTB hit \u2014 HIT=TAG\u2227V valid tag match hits \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "flush2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MISP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FLUSH" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Pipe flush \u2014 FLUSH=MISP\u2227EN enabled mispredict flushes \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "stall2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LOAD" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "USE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "STALL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Load-use stall \u2014 STALL=LOAD\u2227USE load with use stalls \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "haz2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "WAW" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "RAW" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HAZ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Data hazard \u2014 HAZ=WAW\u2228RAW WAW or RAW asserts \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "fwd4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MATCH" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FWD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Forward select \u2014 FWD=MATCH\u2227EN enabled match forwards \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "kill4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FLUSH" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "YOUNG" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "KILL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Younger kill \u2014 KILL=FLUSH\u2227YOUNG flush kills younger \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "wb4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "READY" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "REQ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GNT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "WB grant \u2014 GNT=READY\u2227REQ ready request grants \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "merge3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "L0" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "L1" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WIDE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Lane merge — WIDE=L0∧L1 both lanes merge wide · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "wide2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "NARROW" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "PACK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WIDE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Width pack — WIDE=NARROW∧PACK packed narrow becomes wide · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "req3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ADDR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VALID" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "REQ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Address request — REQ=ADDR∧VALID valid address issues request · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "resp3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DATA" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LAST" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DONE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Response done — DONE=DATA∧LAST last data completes response · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "arb3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "REQA" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "REQB" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "BUSY" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Arbiter busy — BUSY=REQA∨REQB any request keeps arbiter busy · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "skid4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FULL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "IN_V" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "STALL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Skid stall — STALL=FULL∧IN_V full with valid stalls input · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "flit4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TAIL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VALID" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "EOP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "End-of-packet — EOP=TAIL∧VALID valid tail ends packet · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "qos4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "WEIGHT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ELIG" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "WIN" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "QoS weight win — WIN=WEIGHT∧ELIG weighted eligible wins · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "beat4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "VALID" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "READY" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FIRE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Beat fire \u2014 FIRE=VALID\u2227READY valid with ready transfers \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "burst4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "LEN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "GO" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "START" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Burst start \u2014 START=LEN\u2227GO length with go starts \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "id4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SAME" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VALID" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DONE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ID match \u2014 DONE=SAME\u2227VALID same ID with valid completes \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "cred4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CNT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "REQ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SEND" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Credit send \u2014 SEND=CNT\u2227REQ credit with request allows \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "vc4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CLASS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "CRED" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ADV" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "VC advance \u2014 ADV=CLASS\u2227CRED classed credit advances \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "lock4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "OWN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LOCK" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HOLD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Bus lock \u2014 HOLD=OWN\u2227LOCK owner with lock holds \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "split4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "WIDE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SPLIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Lane split \u2014 SPLIT=WIDE\u2227EN enabled wide splits lanes \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "rdy2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SPACE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ACTIVE" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "READY" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Active ready \u2014 READY=SPACE\u2227ACTIVE active with space is ready \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "token4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TOKEN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "REQ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "PASS" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Token grant pass \u2014 PASS=TOKEN\u2227REQ token with request passes \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "route4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "DST" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MATCH" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Route match hit \u2014 HIT=DST\u2227MATCH destination match hits \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "hop4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "HOP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ADV" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Hop count advance \u2014 ADV=HOP\u2227EN enabled hop advances \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "turn4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TURN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LEGAL" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ALLOW" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Turn model allow \u2014 ALLOW=TURN\u2227LEGAL legal turn allowed \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "nack4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "NACK" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "RETRY" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "NACK retry fire \u2014 RETRY=NACK\u2227EN enabled NACK retries \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ack4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "ACK" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "LAST" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DONE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ACK complete beat \u2014 DONE=ACK\u2227LAST ACK on last completes \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "skid5") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FULL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "IN_V" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "STALL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Skid buffer stall \u2014 STALL=FULL\u2227IN_V full with valid stalls \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "flit5") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "TAIL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "VALID" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "EOP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "End-of-packet flit \u2014 EOP=TAIL\u2227VALID valid tail ends packet \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "div3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "OP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "DIV" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Div enable — DIV=OP∧EN enabled div op divides · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "rem2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "OP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "REM" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Rem enable — REM=OP∧EN enabled rem op remainders · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "fence3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PRED" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "SUCC" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "FENCE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Memory fence — FENCE=PRED∧SUCC pred-succ orders memory · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ecall2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SYS" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TRAP" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ECALL trap — TRAP=SYS∧EN enabled system call traps · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mux2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SEL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "D1" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Datapath mux — Y=SEL∧D1 select steers data1 · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "isa2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "OPC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "MATCH" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ISA opcode hit — HIT=OPC∧MATCH matching opcode hits ISA · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sub2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "OP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "SUB" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Sub enable — SUB=OP∧EN enabled sub op subtracts · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "add3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "OP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "ADD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Add enable — ADD=OP∧EN enabled add op adds · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pc3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "PC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "NPC" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "PC plus four \u2014 NPC=PC\u2227EN enabled PC advances \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "imm3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "SEL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "RAW" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "IMM" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Imm mux \u2014 IMM=SEL\u2227RAW select with raw forms \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "alu4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "OP" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ALU enable \u2014 Y=OP\u2227EN enabled op drives \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "beq3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TAKE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "BEQ take \u2014 TAKE=EQ\u2227EN enabled equal takes \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "lw3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MEM" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "LOAD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "LW fire \u2014 LOAD=MEM\u2227EN enabled mem access loads \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sw4") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "MEM" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "STORE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SW fire \u2014 STORE=MEM\u2227EN enabled mem access stores \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "csr3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "CSR" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "RDATA" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "CSR read \u2014 RDATA=CSR\u2227EN enabled CSR returns \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "trap3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EXC" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "VEC" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Trap vector \u2014 VEC=EXC\u2227EN enabled exception vectors \u00b7 Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "blank") {
    setStatus(coachToastCopy("Blank board · Living Device", configuredLocale()));
    return;
  }
  if (kind === "play-first-light" || kind === "play-first-light-beat2") {
    const parts: readonly [string, number, string][] = [
      ["C-INPUT", 200, "A"],
      ...(kind === "play-first-light-beat2" ? [["C-NOT", 360, ""] as [string, number, string]] : []),
      ["C-OUTPUT", 520, "Y"],
    ];
    for (const [typeId, x, label] of parts) {
      placeComponent(binding, typeId, { x, y: 260 }, label ? { label } : undefined);
    }
    setSeededEmpty(true);
    setStatus(
      t(
        kind === "play-first-light" ? "play.onboarding.beat1" : "play.onboarding.beat2",
        configuredLocale(),
      ),
    );
    if (kind === "play-first-light-beat2") host.armPlaceType?.("C-NOT");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }
  if (kind === "cmos-inv") {
    // I/O only — place NOT, then open CMOS forge (inspect is the lesson)
    seedInverterIo();
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "CMOS lab — place NOT, wire A→Y, double-click NOT to open Devices/CMOS · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-NOT");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "inverter" || kind === "not" || kind === "blink") {
    // I/O only — first light is place-the-NOT; Y is an LED so Living Device glows.
    seedInverterIo();
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "First light — place NOT between A and LED Y, then toggle A · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-NOT");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "gate1-boss") {
    // Living half: I/O only — learner builds NAND (or AND+NOT) for Y=NOT(A∧B).
    placeComponent(binding, "C-INPUT", { x: 180, y: 200 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 180, y: 300 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 560, y: 246 }, { label: "Y" });
    setSeededEmpty(true);
    host.armPlaceType?.("C-NAND");
    setStatus(
      coachToastCopy(
        "Gate 1 boss living — place NAND (or AND+NOT), wire A·B → Y, lock prediction · Living Device",
        configuredLocale(),
      ),
    );
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "or") {
    // I/O only — free-play OR matches MIT AND scaffold (learner places OR)
    placeComponent(binding, "C-INPUT", { x: 200, y: 200 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 200, y: 280 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 560, y: 238 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "OR playground — place OR from Gates, wire A+B → LED Y · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "code-and") {
    // Stub body fails truth until learner writes y = a and b (MIT edit, not free pass).
    const src = "def block(a, b) -> (y):\n  y = a\n";
    placeComponent(binding, "C-INPUT", { x: 160, y: 200 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 160, y: 280 }, { label: "B" });
    placeComponent(binding, "C-CODE", { x: 340, y: 220 }, { label: "CODE", code: src });
    placeComponent(binding, "C-LED", { x: 560, y: 234 }, { label: "Y" });
    try {
      const box = layoutCodeBlock(parseCodeBlock(src));
      const cx = 340,
        cy = 220;
      const pin = (name: string) => {
        const p = box.pins.find((x) => x.id === name || x.name === name)!;
        return { x: cx + p.offset.x, y: cy + p.offset.y };
      };
      const pa = pin("a");
      const pb = pin("b");
      const py = pin("y");
      addWire(binding, [{ x: 188, y: 214 }, pa]);
      addWire(binding, [{ x: 188, y: 294 }, pb]);
      addWire(binding, [py, { x: 560, y: 248 }]);
    } catch {
      addWire(binding, [
        { x: 188, y: 214 },
        { x: 340, y: 232 },
      ]);
      addWire(binding, [
        { x: 188, y: 294 },
        { x: 340, y: 248 },
      ]);
      addWire(binding, [
        { x: 420, y: 240 },
        { x: 560, y: 248 },
      ]);
    }
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Code AND — edit block to y = a and b, lock prediction, Test structure · Living Device",
        configuredLocale(),
      ),
    );
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "and") {
    // Predict scaffold: I/O only — learner places AND + wires (MIT build, not free pass).
    placeComponent(binding, "C-INPUT", { x: 200, y: 200 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 200, y: 280 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 560, y: 238 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "AND lab — place AND from Gates, wire A·B → LED Y, then lock prediction · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }
  if (kind === "half-add") {
    // Predict scaffold: I/O only — learner builds XOR/AND half-adder.
    placeComponent(binding, "C-INPUT", { x: 180, y: 200 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 180, y: 300 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 560, y: 194 }, { label: "Sum" });
    placeComponent(binding, "C-LED", { x: 560, y: 294 }, { label: "Carry" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Half-adder lab — place XOR→Sum LED and AND→Carry LED, then lock prediction · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "traffic") {
    // I/O only — learner decodes Q1Q0 → G/Y/R lamps
    placeComponent(binding, "C-INPUT", { x: 120, y: 180 }, { label: "Q0" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 300 }, { label: "Q1" });
    placeComponent(binding, "C-LED", { x: 620, y: 156 }, { label: "G" });
    placeComponent(binding, "C-LED", { x: 620, y: 256 }, { label: "Y" });
    placeComponent(binding, "C-LED", { x: 620, y: 340 }, { label: "R" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Traffic decode — place NOTs+ANDs: G=¬Q1¬Q0, Y=¬Q1Q0, R=Q1 · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-NOT");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "counter4") {
    // I/O only — learner builds 4-bit binary up-counter chain
    placeComponent(binding, "C-INPUT", { x: 80, y: 300 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 560, y: 106 }, { label: "Q0" });
    placeComponent(binding, "C-LED", { x: 560, y: 206 }, { label: "Q1" });
    placeComponent(binding, "C-LED", { x: 560, y: 306 }, { label: "Q2" });
    placeComponent(binding, "C-LED", { x: 560, y: 406 }, { label: "Q3" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "4-bit counter — place 4×REGISTER + NOT/XOR/AND chain on shared CLK · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-REGISTER");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "alu-w4") {
    const src = `# ports: in a0, in a1, in a2, in a3, in b0, in b1, in b2, in b3, in op, out y0, out y1, out y2, out y3
y0 = a0
y1 = a1
y2 = a2
y3 = a3
`;
    ["A0", "A1", "A2", "A3", "B0", "B1", "B2", "B3", "OP"].forEach((lab, i) =>
      placeComponent(binding, "C-INPUT", { x: 80, y: 100 + i * 44 }, { label: lab }),
    );
    placeComponent(binding, "C-CODE", { x: 320, y: 200 }, { label: "ALU4", code: src });
    ["Y0", "Y1", "Y2", "Y3"].forEach((lab, i) =>
      placeComponent(binding, "C-LED", { x: 560, y: 180 + i * 48 }, { label: lab }),
    );
    try {
      const box = layoutCodeBlock(parseCodeBlock(src));
      const cx = 320,
        cy = 200;
      for (const p of box.pins) {
        const x = cx + p.offset.x,
          y = cy + p.offset.y;
        const lab = p.name.toUpperCase();
        if (p.direction === "in") {
          const comp = listComponents(binding).find(
            (c) => c.label === lab && c.typeId === "C-INPUT",
          );
          if (comp)
            addWire(binding, [
              { x: comp.x + 28, y: comp.y + 14 },
              { x, y },
            ]);
        } else {
          const comp = listComponents(binding).find(
            (c) =>
              c.label === lab &&
              (c.typeId === "C-OUTPUT" || c.typeId === "C-LED" || c.typeId === "C-PIXEL"),
          );
          if (comp)
            addWire(binding, [
              { x, y },
              { x: comp.x, y: comp.y + 14 },
            ]);
        }
      }
    } catch {
      /* optional */
    }
    setSeededEmpty(true);
    const code = listComponents(binding).find((c) => c.typeId === "C-CODE");
    if (code) setSelectedIds([String(code.id)]);
    setInspectorTab("props");
    setRightPanelOpen(true);
    setStatus(
      coachToastCopy(
        "alu-w4 — edit CODE stub to implement the width equation · Living Device",
        configuredLocale(),
      ),
    );
    queueMicrotask(() => fitCircuitToView());
    refresh();
    queueMicrotask(() => runSim());
    return;
  }
  if (kind === "add-w4") {
    const src = `# ports: in a0, in a1, in a2, in a3, in b0, in b1, in b2, in b3, out s0, out s1, out s2, out s3, out cout
s0 = a0
s1 = a1
s2 = a2
s3 = a3
cout = 0
`;
    ["A0", "A1", "A2", "A3", "B0", "B1", "B2", "B3"].forEach((lab, i) =>
      placeComponent(binding, "C-INPUT", { x: 80, y: 100 + i * 44 }, { label: lab }),
    );
    placeComponent(binding, "C-CODE", { x: 320, y: 180 }, { label: "ADD4", code: src });
    ["S0", "S1", "S2", "S3", "Cout"].forEach((lab, i) =>
      placeComponent(binding, "C-LED", { x: 560, y: 140 + i * 44 }, { label: lab }),
    );
    try {
      const box = layoutCodeBlock(parseCodeBlock(src));
      const cx = 320,
        cy = 180;
      for (const p of box.pins) {
        const x = cx + p.offset.x,
          y = cy + p.offset.y;
        const lab = p.name === "cout" ? "Cout" : p.name.toUpperCase();
        if (p.direction === "in") {
          const comp = listComponents(binding).find(
            (c) => c.label === lab && c.typeId === "C-INPUT",
          );
          if (comp)
            addWire(binding, [
              { x: comp.x + 28, y: comp.y + 14 },
              { x, y },
            ]);
        } else {
          const comp = listComponents(binding).find(
            (c) =>
              c.label === lab &&
              (c.typeId === "C-OUTPUT" || c.typeId === "C-LED" || c.typeId === "C-PIXEL"),
          );
          if (comp)
            addWire(binding, [
              { x, y },
              { x: comp.x, y: comp.y + 14 },
            ]);
        }
      }
    } catch {
      /* */
    }
    setSeededEmpty(true);
    const code = listComponents(binding).find((c) => c.typeId === "C-CODE");
    if (code) setSelectedIds([String(code.id)]);
    setInspectorTab("props");
    setRightPanelOpen(true);
    setStatus(
      coachToastCopy(
        "add-w4 — edit CODE stub to implement the width equation · Living Device",
        configuredLocale(),
      ),
    );
    queueMicrotask(() => fitCircuitToView());
    refresh();
    queueMicrotask(() => runSim());
    return;
  }
  if (kind === "alu-w8") {
    // Proven ports-style CODE (same as foundry/widthLab tests)
    const src = `# ports: in a0, in a1, in a2, in a3, in a4, in a5, in a6, in a7, in b0, in b1, in b2, in b3, in b4, in b5, in b6, in b7, in op, out y0, out y1, out y2, out y3, out y4, out y5, out y6, out y7
y0 = a0
y1 = a1
y2 = a2
y3 = a3
y4 = a4
y5 = a5
y6 = a6
y7 = a7
`;
    const cx = 300;
    const cy = 200;
    const inLabs = [
      "A0",
      "A1",
      "A2",
      "A3",
      "A4",
      "A5",
      "A6",
      "A7",
      "B0",
      "B1",
      "B2",
      "B3",
      "B4",
      "B5",
      "B6",
      "B7",
      "OP",
    ];
    for (let i = 0; i < inLabs.length; i++) {
      const lab = inLabs[i];
      if (!lab) continue;
      placeComponent(binding, "C-INPUT", { x: 60, y: 80 + i * 32 }, { label: lab });
    }
    placeComponent(binding, "C-CODE", { x: cx, y: cy }, { label: "ALU8", code: src });
    for (let i = 0; i < 8; i++) {
      placeComponent(binding, "C-LED", { x: 560, y: 120 + i * 36 }, { label: `Y${i}` });
    }
    try {
      const box = layoutCodeBlock(parseCodeBlock(src));
      const pin = (id: string) => {
        const p = box.pins.find((x) => x.id === id || x.name === id)!;
        return { x: cx + p.offset.x, y: cy + p.offset.y };
      };
      const inIds = [
        "a0",
        "a1",
        "a2",
        "a3",
        "a4",
        "a5",
        "a6",
        "a7",
        "b0",
        "b1",
        "b2",
        "b3",
        "b4",
        "b5",
        "b6",
        "b7",
        "op",
      ];
      for (let i = 0; i < inIds.length; i++) {
        const p = pin(inIds[i]!);
        addWire(binding, [
          { x: 88, y: 94 + i * 32 },
          { x: p.x, y: p.y },
        ]);
      }
      for (let i = 0; i < 8; i++) {
        const p = pin(`y${i}`);
        addWire(binding, [
          { x: p.x, y: p.y },
          { x: 560, y: 134 + i * 36 },
        ]);
      }
    } catch (err) {
      console.warn("alu-w8 seed", err);
    }
    setSeededEmpty(true);
    const code = listComponents(binding).find((c) => c.typeId === "C-CODE");
    if (code) setSelectedIds([String(code.id)]);
    setInspectorTab("props");
    setRightPanelOpen(true);
    setStatus(
      coachToastCopy(
        "alu-w8 — edit CODE stub to implement the width equation · Living Device",
        configuredLocale(),
      ),
    );
    queueMicrotask(() => fitCircuitToView());
    refresh();
    queueMicrotask(() => runSim());
    return;
  }

  if (kind === "reg-w4") {
    // I/O only — learner builds 4×1 RF (2-bit SEL, write decode, read tree)
    placeComponent(binding, "C-INPUT", { x: 80, y: 120 }, { label: "D" });
    placeComponent(binding, "C-INPUT", { x: 80, y: 180 }, { label: "SEL0" });
    placeComponent(binding, "C-INPUT", { x: 80, y: 240 }, { label: "SEL1" });
    placeComponent(binding, "C-INPUT", { x: 80, y: 300 }, { label: "WE" });
    placeComponent(binding, "C-INPUT", { x: 80, y: 380 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 720, y: 240 }, { label: "Q" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Reg-w4 — place 4×REGISTER + MUX tree: SEL1/SEL0 pick slot, WE+CLK write · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-REGISTER");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "rv32i-build") {
    // Labeled blocks only — learner wires spine + A→Y probe; Core lab proves program
    const blocks = [
      ["PC", 200, 120],
      ["IMEM", 360, 120],
      ["REGFILE", 520, 120],
      ["ALU", 680, 120],
      ["DMEM", 680, 260],
      ["WB_MUX", 520, 260],
    ] as const;
    for (const [lab, x, y] of blocks) {
      placeComponent(
        binding,
        "C-CODE",
        { x, y },
        {
          label: lab,
          code: "# ports: in a, out y\ny = a\n",
        },
      );
    }
    placeComponent(binding, "C-INPUT", { x: 80, y: 200 }, { label: "A" });
    placeComponent(binding, "C-LED", { x: 840, y: 200 }, { label: "Y" });
    placeComponent(binding, "C-BUF", { x: 200, y: 200 });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "RV spine blocks placed — wire PC→…→WB_MUX and A→BUF→Y, then Core lab Sum 1..3 · Living Device",
        configuredLocale(),
      ),
    );
    queueMicrotask(() => {
      fitCircuitToView();
      setInspectorTab?.("arch");
      setRightPanelOpen?.(true);
    });
    refresh();
    return;
  }

  if (kind === "shift2") {
    // I/O only — learner builds 2-bit left shift mux
    placeComponent(binding, "C-INPUT", { x: 100, y: 140 }, { label: "A0" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 220 }, { label: "A1" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 320 }, { label: "S" });
    placeComponent(binding, "C-LED", { x: 640, y: 186 }, { label: "Y0" });
    placeComponent(binding, "C-LED", { x: 640, y: 286 }, { label: "Y1" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Shift2 — place NOT+AND+MUX2: Y = S ? {A0,0} : {A1,A0} · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-NOT");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "gray2") {
    // I/O only — learner builds 2-bit Gray counter (D0=¬Q1, D1=Q0)
    placeComponent(binding, "C-INPUT", { x: 100, y: 260 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 640, y: 166 }, { label: "Q0" });
    placeComponent(binding, "C-LED", { x: 640, y: 286 }, { label: "Q1" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Gray2 — place 2×REGISTER + NOT: D0=¬Q1, D1=Q0 on CLK · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-REGISTER");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pla-sop") {
    // Stub fails majority until learner writes SOP/CODE product terms
    const src = "def block(a, b, c) -> (y):\n  y = a\n";
    placeComponent(binding, "C-INPUT", { x: 100, y: 140 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 220 }, { label: "B" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 300 }, { label: "C" });
    placeComponent(binding, "C-CODE", { x: 300, y: 180 }, { label: "PLA", code: src });
    placeComponent(binding, "C-LED", { x: 560, y: 206 }, { label: "Y" });
    try {
      const box = layoutCodeBlock(parseCodeBlock(src));
      const cx = 300,
        cy = 180;
      const pin = (name: string) => {
        const p = box.pins.find((x) => x.id === name || x.name === name)!;
        return { x: cx + p.offset.x, y: cy + p.offset.y };
      };
      addWire(binding, [{ x: 128, y: 154 }, pin("a")]);
      addWire(binding, [{ x: 128, y: 234 }, pin("b")]);
      addWire(binding, [{ x: 128, y: 314 }, pin("c")]);
      addWire(binding, [pin("y"), { x: 560, y: 220 }]);
    } catch {
      /* layout optional */
    }
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "PLA majority — edit CODE: Y = AB + AC + BC (or build gates) · Living Device",
        configuredLocale(),
      ),
    );
    const code = listComponents(binding).find((c) => c.typeId === "C-CODE");
    if (code) setSelectedIds([String(code.id)]);
    setInspectorTab("props");
    setRightPanelOpen(true);
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "uart-shift") {
    // I/O only — learner builds SI→r0→r1→r2 shift chain
    placeComponent(binding, "C-INPUT", { x: 100, y: 200 }, { label: "SI" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 320 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 640, y: 196 }, { label: "Q0" });
    placeComponent(binding, "C-LED", { x: 640, y: 276 }, { label: "Q1" });
    placeComponent(binding, "C-LED", { x: 640, y: 356 }, { label: "Q2" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "UART shift — place 3×REGISTER: SI→Q0→Q1→Q2 on shared CLK · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-REGISTER");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "regfile2") {
    // I/O only — learner builds 2×1 RF (decode WE, hold-mux, read MUX)
    placeComponent(binding, "C-INPUT", { x: 80, y: 120 }, { label: "D" });
    placeComponent(binding, "C-INPUT", { x: 80, y: 200 }, { label: "SEL" });
    placeComponent(binding, "C-INPUT", { x: 80, y: 280 }, { label: "WE" });
    placeComponent(binding, "C-INPUT", { x: 80, y: 400 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 760, y: 246 }, { label: "Q" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Regfile2 — place 2×REGISTER + decode/hold-mux: write SEL slot, read Q · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-REGISTER");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mutex-light") {
    // Stub fails one-hot until learner writes SAFE terms
    const src = `# ports: in g, in y, in r, out safe
safe = g
`;
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "G" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 240 }, { label: "Y" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 320 }, { label: "R" });
    placeComponent(binding, "C-CODE", { x: 320, y: 200 }, { label: "SAFE", code: src });
    placeComponent(binding, "C-LED", { x: 560, y: 226 }, { label: "SAFE" });
    try {
      const box = layoutCodeBlock(parseCodeBlock(src));
      const cx = 320,
        cy = 200;
      const pin = (name: string) => {
        const p = box.pins.find((x) => x.id === name || x.name === name)!;
        return { x: cx + p.offset.x, y: cy + p.offset.y };
      };
      addWire(binding, [{ x: 148, y: 174 }, pin("g")]);
      addWire(binding, [{ x: 148, y: 254 }, pin("y")]);
      addWire(binding, [{ x: 148, y: 334 }, pin("r")]);
      addWire(binding, [pin("safe"), { x: 560, y: 240 }]);
    } catch {
      /* layout optional */
    }
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Mutex — edit CODE: SAFE iff exactly one of G/Y/R is hot · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-CODE");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "branch-pc") {
    // I/O only — learner builds NEXT = TAKEN ? TGT : PC4
    placeComponent(binding, "C-INPUT", { x: 140, y: 160 }, { label: "PC4" });
    placeComponent(binding, "C-INPUT", { x: 140, y: 240 }, { label: "TGT" });
    placeComponent(binding, "C-INPUT", { x: 140, y: 320 }, { label: "TAKEN" });
    placeComponent(binding, "C-LED", { x: 560, y: 208 }, { label: "NEXT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Branch PC — place MUX2: NEXT = TAKEN ? TGT : PC4 · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-MUX2");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "wb-mux") {
    placeComponent(binding, "C-INPUT", { x: 140, y: 160 }, { label: "ALU" });
    placeComponent(binding, "C-INPUT", { x: 140, y: 240 }, { label: "MEM" });
    placeComponent(binding, "C-INPUT", { x: 140, y: 320 }, { label: "MEMTOREG" });
    placeComponent(binding, "C-LED", { x: 600, y: 230 }, { label: "WD" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Writeback mux — place MUX2: WD = MEMTOREG ? MEM : ALU · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-MUX2");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "forward-mux") {
    // I/O only — learner builds Y = FWD ? EX : RF (data-hazard forward)
    placeComponent(binding, "C-INPUT", { x: 140, y: 160 }, { label: "RF" });
    placeComponent(binding, "C-INPUT", { x: 140, y: 240 }, { label: "EX" });
    placeComponent(binding, "C-INPUT", { x: 140, y: 320 }, { label: "FWD" });
    placeComponent(binding, "C-LED", { x: 560, y: 208 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Forward mux — place MUX2: Y = FWD ? EX : RF · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-MUX2");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "load-use-stall") {
    // I/O only — learner builds BUBBLE = LOAD AND USE
    placeComponent(binding, "C-INPUT", { x: 160, y: 180 }, { label: "LOAD" });
    placeComponent(binding, "C-INPUT", { x: 160, y: 280 }, { label: "USE" });
    placeComponent(binding, "C-LED", { x: 560, y: 220 }, { label: "BUBBLE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Load-use stall — place AND: BUBBLE = LOAD ∧ USE · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "stall-tax") {
    placeComponent(binding, "C-INPUT", { x: 160, y: 180 }, { label: "LU" });
    placeComponent(binding, "C-INPUT", { x: 160, y: 280 }, { label: "BR" });
    placeComponent(binding, "C-LED", { x: 560, y: 220 }, { label: "EXTRA" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("Stall tax — place OR: EXTRA = LU ∨ BR · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ready-valid") {
    placeComponent(binding, "C-INPUT", { x: 160, y: 180 }, { label: "VALID" });
    placeComponent(binding, "C-INPUT", { x: 160, y: 280 }, { label: "READY" });
    placeComponent(binding, "C-LED", { x: 560, y: 220 }, { label: "FIRE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Ready/valid — place AND: FIRE = VALID ∧ READY · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tag-hit") {
    placeComponent(binding, "C-INPUT", { x: 160, y: 180 }, { label: "TAG_EQ" });
    placeComponent(binding, "C-INPUT", { x: 160, y: 280 }, { label: "VALID" });
    placeComponent(binding, "C-LED", { x: 560, y: 220 }, { label: "HIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Cache tag hit — place AND: HIT = TAG_EQ ∧ VALID · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "alu-or") {
    // I/O only — learner builds XOR/OR under OP mux
    placeComponent(binding, "C-INPUT", { x: 100, y: 140 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 220 }, { label: "B" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 320 }, { label: "OP" });
    placeComponent(binding, "C-LED", { x: 640, y: 188 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ALU OR path — place XOR+OR+MUX2: Y = OP ? (A∨B) : (A⊕B) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "or-cover") {
    placeComponent(binding, "C-INPUT", { x: 160, y: 180 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 160, y: 280 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 560, y: 220 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "OR cover — place OR: Y = A ∨ B (off only at 00) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "add2") {
    // Stub fails ripple until learner writes full adder equations
    const src = `# ports: in a0, in a1, in b0, in b1, out s0, out s1, out cout
s0 = a0
s1 = a1
cout = 0
`;
    placeComponent(binding, "C-INPUT", { x: 80, y: 120 }, { label: "A0" });
    placeComponent(binding, "C-INPUT", { x: 80, y: 180 }, { label: "A1" });
    placeComponent(binding, "C-INPUT", { x: 80, y: 260 }, { label: "B0" });
    placeComponent(binding, "C-INPUT", { x: 80, y: 320 }, { label: "B1" });
    placeComponent(binding, "C-CODE", { x: 300, y: 180 }, { label: "ADD2", code: src });
    placeComponent(binding, "C-LED", { x: 560, y: 140 }, { label: "S0" });
    placeComponent(binding, "C-LED", { x: 560, y: 220 }, { label: "S1" });
    placeComponent(binding, "C-LED", { x: 560, y: 300 }, { label: "Cout" });
    try {
      const box = layoutCodeBlock(parseCodeBlock(src));
      const cx = 300,
        cy = 180;
      const pin = (name: string) => {
        const p = box.pins.find((x) => x.id === name || x.name === name)!;
        return { x: cx + p.offset.x, y: cy + p.offset.y };
      };
      addWire(binding, [{ x: 108, y: 134 }, pin("a0")]);
      addWire(binding, [{ x: 108, y: 194 }, pin("a1")]);
      addWire(binding, [{ x: 108, y: 274 }, pin("b0")]);
      addWire(binding, [{ x: 108, y: 334 }, pin("b1")]);
      addWire(binding, [pin("s0"), { x: 560, y: 154 }]);
      addWire(binding, [pin("s1"), { x: 560, y: 234 }]);
      addWire(binding, [pin("cout"), { x: 560, y: 314 }]);
    } catch {
      /* layout optional */
    }
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Add2 — edit CODE (or gates): A1A0+B1B0 → S1S0, Cout · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-CODE");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mem-bit") {
    // I/O only — learner builds write-enable mux into REGISTER
    placeComponent(binding, "C-INPUT", { x: 100, y: 160 }, { label: "D" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 240 }, { label: "WE" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 340 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 700, y: 206 }, { label: "Q" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Mem bit — place NOT+2×AND+OR+REGISTER: D=(WE∧Din)∨(¬WE∧Q) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-REGISTER");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "ring3") {
    // I/O only — learner builds 3-bit one-hot ring
    placeComponent(binding, "C-INPUT", { x: 100, y: 280 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 640, y: 166 }, { label: "Q0" });
    placeComponent(binding, "C-LED", { x: 640, y: 266 }, { label: "Q1" });
    placeComponent(binding, "C-LED", { x: 640, y: 366 }, { label: "Q2" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Ring3 — place 3×REGISTER, circulate one-hot Q0→Q1→Q2→Q0 on CLK · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-REGISTER");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "jk-ff") {
    // I/O only — learner builds D=(J∧¬Q)∨(¬K∧Q) into a REGISTER
    placeComponent(binding, "C-INPUT", { x: 100, y: 160 }, { label: "J" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 240 }, { label: "K" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 340 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 800, y: 206 }, { label: "Q" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "JK lab — place REGISTER + gates for D=(J∧¬Q)∨(¬K∧Q), wire CLK · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-REGISTER");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "dec24") {
    // I/O only — learner builds 2-to-4 one-hot decoder
    placeComponent(binding, "C-INPUT", { x: 100, y: 180 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 300 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 600, y: 126 }, { label: "Y0" });
    placeComponent(binding, "C-LED", { x: 600, y: 206 }, { label: "Y1" });
    placeComponent(binding, "C-LED", { x: 600, y: 286 }, { label: "Y2" });
    placeComponent(binding, "C-LED", { x: 600, y: 366 }, { label: "Y3" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Decoder lab — place 2×NOT + 4×AND for Y0..Y3 one-hot · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-NOT");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pri-enc") {
    // I/O only — learner builds Y1=A, Y0=¬A∧B, V=A∨B
    placeComponent(binding, "C-INPUT", { x: 140, y: 180 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 140, y: 280 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 600, y: 180 }, { label: "Y1" });
    placeComponent(binding, "C-LED", { x: 600, y: 256 }, { label: "Y0" });
    placeComponent(binding, "C-LED", { x: 600, y: 336 }, { label: "V" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Priority enc — place NOT+AND+OR: Y1=A, Y0=¬A∧B, V=A∨B · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-NOT");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sr-nor") {
    // I/O only — learner builds cross-coupled NOR SR (MIT, not free latch)
    placeComponent(binding, "C-INPUT", { x: 120, y: 180 }, { label: "S" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 300 }, { label: "R" });
    placeComponent(binding, "C-LED", { x: 560, y: 176 }, { label: "Q" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SR latch — place two NORs, cross-couple, wire S/R → Q · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-NOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "cmp-gt") {
    // I/O only — learner builds Y = A ∧ ¬B
    placeComponent(binding, "C-INPUT", { x: 180, y: 200 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 180, y: 280 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 620, y: 226 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "GT flag — place NOT+AND: Y = A AND NOT B · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-NOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "setup-live") {
    // I/O only — learner places REGISTER for setup/hold feel
    placeComponent(binding, "C-INPUT", { x: 180, y: 200 }, { label: "D" });
    placeComponent(binding, "C-INPUT", { x: 180, y: 280 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 560, y: 226 }, { label: "Q" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Setup live — place REGISTER, wire D/CLK → Q, lock prediction · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-REGISTER");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "two-ff") {
    placeComponent(binding, "C-INPUT", { x: 140, y: 180 }, { label: "ASYNC" });
    placeComponent(binding, "C-INPUT", { x: 140, y: 280 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 640, y: 180 }, { label: "S1" });
    placeComponent(binding, "C-LED", { x: 640, y: 280 }, { label: "SYNC" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Two-flop sync — place 2× REGISTER: ASYNC→S1→SYNC on shared CLK · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-REGISTER");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "edge-rise") {
    // I/O only — learner builds A delayed in REG, Y = A ∧ ¬prev
    placeComponent(binding, "C-INPUT", { x: 140, y: 180 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 140, y: 280 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 680, y: 186 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Edge detect — place REGISTER+NOT+AND so Y pulses only on 0→1 of A · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-REGISTER");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "seq-10") {
    // I/O only — learner builds Mealy 10 detector: Y = prev ∧ ¬A
    placeComponent(binding, "C-INPUT", { x: 140, y: 180 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 140, y: 280 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 680, y: 206 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Seq-10 — place REGISTER+NOT+AND: Y when prev was 1 and A is 0 · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-REGISTER");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "rom-lut") {
    // I/O only — learner places CODE ROM or XOR for Y=A⊕B
    placeComponent(binding, "C-INPUT", { x: 180, y: 200 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 180, y: 280 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 520, y: 226 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ROM LUT — place XOR or CODE (y=a xor b), wire A·B → Y · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "counter2") {
    // I/O only — learner builds 2-bit up-counter (D0=¬Q0, D1=Q0⊕Q1)
    placeComponent(binding, "C-INPUT", { x: 100, y: 260 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 660, y: 160 }, { label: "Q0" });
    placeComponent(binding, "C-LED", { x: 660, y: 280 }, { label: "Q1" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Counter lab — place 2×REGISTER + NOT + XOR for binary up-count on CLK · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-REGISTER");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "full-add") {
    // Living scaffold: I/O only — learner builds Sum=A⊕B⊕Cin and majority Cout.
    placeComponent(binding, "C-INPUT", { x: 100, y: 140 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 220 }, { label: "B" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 300 }, { label: "Cin" });
    placeComponent(binding, "C-LED", { x: 600, y: 166 }, { label: "Sum" });
    placeComponent(binding, "C-LED", { x: 600, y: 286 }, { label: "Cout" });
    setSeededEmpty(true);
    host.armPlaceType?.("C-XOR");
    setStatus(
      coachToastCopy(
        "Full-adder lab — place XOR/AND/OR network for Sum & Cout LEDs, then lock prediction · Living Device",
        configuredLocale(),
      ),
    );
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "cmp-eq") {
    // Living scaffold: I/O only — learner builds equality with C-XNOR (XOR→NOT still valid).
    placeComponent(binding, "C-INPUT", { x: 180, y: 200 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 180, y: 280 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 620, y: 228 }, { label: "Y" });
    setSeededEmpty(true);
    host.armPlaceType?.("C-XNOR");
    setStatus(
      coachToastCopy(
        "Equality lab — place XNOR (or XOR→NOT), wire A·B → LED Y, lock prediction · Living Device",
        configuredLocale(),
      ),
    );
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "shift-reg") {
    // I/O only — learner places two registers D→r0→r1
    placeComponent(binding, "C-INPUT", { x: 120, y: 200 }, { label: "D" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 300 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 680, y: 206 }, { label: "Q0" });
    placeComponent(binding, "C-LED", { x: 680, y: 280 }, { label: "Q1" });
    setSeededEmpty(true);
    host.armPlaceType?.("C-REGISTER");
    setStatus(
      coachToastCopy(
        "Shift-reg lab — place two registers, wire D→r0→r1 with shared CLK · Living Device",
        configuredLocale(),
      ),
    );
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "alu-bit") {
    // I/O only — learner builds XOR + MUX slice
    placeComponent(binding, "C-INPUT", { x: 140, y: 170 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 140, y: 240 }, { label: "B" });
    placeComponent(binding, "C-INPUT", { x: 140, y: 320 }, { label: "OP" });
    placeComponent(binding, "C-LED", { x: 640, y: 218 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "ALU bit — place XOR + MUX2: Y = OP? B : (A⊕B) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "rv-decode") {
    // I/O only — learner builds XOR/OR under MUX select S
    placeComponent(binding, "C-INPUT", { x: 140, y: 170 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 140, y: 240 }, { label: "B" });
    placeComponent(binding, "C-INPUT", { x: 140, y: 320 }, { label: "S" });
    placeComponent(binding, "C-LED", { x: 660, y: 218 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "RV decode — place XOR+OR+MUX2: Y = S ? (A∨B) : (A⊕B) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mux21") {
    // Living scaffold with I/O only — place MUX2 + wires (select is the lesson).
    placeComponent(binding, "C-INPUT", { x: 160, y: 180 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 160, y: 240 }, { label: "B" });
    placeComponent(binding, "C-INPUT", { x: 160, y: 300 }, { label: "S" });
    placeComponent(binding, "C-LED", { x: 560, y: 204 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Mux lab — place 2:1 MUX, wire A/B/S → LED Y, then lock prediction · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-MUX2");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }
  if (kind === "fsm-toggle") {
    // I/O only — learner builds T-FF (XOR + register)
    placeComponent(binding, "C-INPUT", { x: 140, y: 190 }, { label: "T" });
    placeComponent(binding, "C-INPUT", { x: 140, y: 290 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 640, y: 198 }, { label: "Q" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Toggle FF — place XOR+REGISTER so D=T⊕Q, wire CLK, lock prediction · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "reg-hold") {
    // I/O only — learner places the FF
    placeComponent(binding, "C-INPUT", { x: 180, y: 200 }, { label: "D" });
    placeComponent(binding, "C-INPUT", { x: 180, y: 280 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 560, y: 208 }, { label: "Q" });
    setSeededEmpty(true);
    host.armPlaceType?.("C-REGISTER");
    setStatus(
      coachToastCopy(
        "Register hold — place REGISTER, wire D/CLK → Q, lock prediction · Living Device",
        configuredLocale(),
      ),
    );
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "timing-not") {
    // I/O only — learner places NOT; timed check measures delay on their gate
    placeComponent(binding, "C-INPUT", { x: 200, y: 220 }, { label: "A" });
    placeComponent(binding, "C-LED", { x: 560, y: 220 }, { label: "Y" });
    setSeededEmpty(true);
    host.armPlaceType?.("C-NOT");
    setStatus(
      coachToastCopy(
        "Timing lab — place NOT, wire A→Y, lock prediction, then Test (feel delay) · Living Device",
        configuredLocale(),
      ),
    );
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "rv32i-core") {
    placeComponent(binding, "C-INPUT", { x: 200, y: 220 }, { label: "A" });
    placeComponent(binding, "C-LED", { x: 480, y: 220 }, { label: "Y" });
    addWire(binding, [
      { x: 228, y: 234 },
      { x: 480, y: 234 },
    ]);
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Core lab · open Arch → Run Sum 1..3 until x5=6 · Living Device",
        configuredLocale(),
      ),
    );
    queueMicrotask(() => {
      fitCircuitToView();
      setInspectorTab("arch");
      setRightPanelOpen(true);
    });
    refresh();
    return;
  }
  if (kind === "sr") {
    // I/O only — classic SR needs cross-coupled NORs (not free NOT buffers)
    placeComponent(binding, "C-INPUT", { x: 80, y: 120 }, { label: "S" });
    placeComponent(binding, "C-INPUT", { x: 80, y: 220 }, { label: "R" });
    placeComponent(binding, "C-LED", { x: 400, y: 120 }, { label: "Q" });
    placeComponent(binding, "C-LED", { x: 400, y: 220 }, { label: "Qb" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SR spark — place two NORs cross-coupled (S/R in, Q/Qb out) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-NOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "t-ff") {
    // I/O only — learner builds T FF (D=T⊕Q) into REGISTER
    placeComponent(binding, "C-INPUT", { x: 120, y: 180 }, { label: "T" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 300 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 720, y: 206 }, { label: "Q" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "T flip-flop — place REGISTER + XOR so D=T⊕Q, wire CLK · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-TFF");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "d-latch") {
    // I/O only — gated D latch: when EN=1 follow D, else hold
    placeComponent(binding, "C-INPUT", { x: 120, y: 180 }, { label: "D" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 300 }, { label: "EN" });
    placeComponent(binding, "C-LED", { x: 700, y: 206 }, { label: "Q" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "D latch — build gated latch (follow D while EN=1, hold when EN=0) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-LATCH");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "parity3") {
    // I/O only — odd parity over 3 bits
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 240 }, { label: "B" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 320 }, { label: "C" });
    placeComponent(binding, "C-LED", { x: 640, y: 220 }, { label: "P" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Parity lab — place XOR tree so P=A⊕B⊕C (odd parity) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "majority3") {
    // I/O only — 3-input majority
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 240 }, { label: "B" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 320 }, { label: "C" });
    placeComponent(binding, "C-LED", { x: 640, y: 220 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Majority lab — Y=1 when ≥2 of A/B/C are 1 (AND/OR cover) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "xor") {
    placeComponent(binding, "C-INPUT", { x: 200, y: 200 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 200, y: 280 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 560, y: 238 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "XOR lab — place XOR, wire A/B → LED Y, lock prediction · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "nand") {
    placeComponent(binding, "C-INPUT", { x: 200, y: 200 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 200, y: 280 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 560, y: 238 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "NAND lab — place NAND, wire A/B → LED Y (universal gate) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-NAND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "nor") {
    placeComponent(binding, "C-INPUT", { x: 200, y: 200 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 200, y: 280 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 560, y: 238 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("NOR lab — place NOR, wire A/B → LED Y · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-NOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "valid-stall") {
    placeComponent(binding, "C-INPUT", { x: 160, y: 180 }, { label: "VALID" });
    placeComponent(binding, "C-INPUT", { x: 160, y: 280 }, { label: "READY" });
    placeComponent(binding, "C-LED", { x: 620, y: 220 }, { label: "STALL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Stall lab — STALL = VALID ∧ ¬READY under backpressure · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sel-oe") {
    placeComponent(binding, "C-INPUT", { x: 160, y: 180 }, { label: "SEL" });
    placeComponent(binding, "C-INPUT", { x: 160, y: 280 }, { label: "OE" });
    placeComponent(binding, "C-LED", { x: 620, y: 220 }, { label: "DRIVE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Bus drive — DRIVE = SEL ∧ OE before the pin fights · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sipo") {
    // Serial-in parallel-out — 2-bit shift to Q1..Q0
    placeComponent(binding, "C-INPUT", { x: 120, y: 180 }, { label: "DIN" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 300 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 700, y: 160 }, { label: "Q1" });
    placeComponent(binding, "C-LED", { x: 700, y: 280 }, { label: "Q0" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SIPO — place 2×REGISTER so bits walk DIN→Q1→Q0 on CLK · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-REGISTER");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "piso") {
    // Parallel-in serial-out — LOAD captures A/B, then shift out SOUT
    placeComponent(binding, "C-INPUT", { x: 100, y: 140 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 220 }, { label: "B" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 300 }, { label: "LOAD" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 380 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 720, y: 250 }, { label: "SOUT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "PISO — LOAD captures A/B, then shift SOUT on CLK · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-REGISTER");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "demux12") {
    placeComponent(binding, "C-INPUT", { x: 140, y: 180 }, { label: "D" });
    placeComponent(binding, "C-INPUT", { x: 140, y: 280 }, { label: "S" });
    placeComponent(binding, "C-LED", { x: 640, y: 160 }, { label: "Y0" });
    placeComponent(binding, "C-LED", { x: 640, y: 280 }, { label: "Y1" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("1:2 demux — route D to Y0/Y1 by S · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-DEMUX12");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "arbiter2") {
    placeComponent(binding, "C-INPUT", { x: 140, y: 180 }, { label: "R0" });
    placeComponent(binding, "C-INPUT", { x: 140, y: 280 }, { label: "R1" });
    placeComponent(binding, "C-LED", { x: 640, y: 160 }, { label: "G0" });
    placeComponent(binding, "C-LED", { x: 640, y: 280 }, { label: "G1" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "2-way arbiter — G0=R0, G1=R1∧¬R0 (fixed priority) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "glitch-filter") {
    placeComponent(binding, "C-INPUT", { x: 140, y: 180 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 140, y: 300 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 680, y: 220 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Glitch filter — 2-flop agree: Y high only when both samples of A are 1 · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-REGISTER");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pc-inc") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 180 }, { label: "PC0" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 280 }, { label: "PC1" });
    placeComponent(binding, "C-LED", { x: 680, y: 160 }, { label: "N0" });
    placeComponent(binding, "C-LED", { x: 680, y: 280 }, { label: "N1" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "PC+1 — build 2-bit +1: N0=¬PC0, N1=PC0⊕PC1 · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "zero-detect") {
    placeComponent(binding, "C-INPUT", { x: 140, y: 180 }, { label: "B0" });
    placeComponent(binding, "C-INPUT", { x: 140, y: 280 }, { label: "B1" });
    placeComponent(binding, "C-LED", { x: 640, y: 220 }, { label: "Z" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Zero detect — Z=1 only when B1B0=00 (NOR of bits) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-NOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "imm-mux") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "REG" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 240 }, { label: "IMM" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 320 }, { label: "USEI" });
    placeComponent(binding, "C-LED", { x: 660, y: 230 }, { label: "B" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Imm mux — B=IMM when USEI=1 else REG (ALU srcB) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-MUX2");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "bin2gray") {
    placeComponent(binding, "C-INPUT", { x: 140, y: 180 }, { label: "B1" });
    placeComponent(binding, "C-INPUT", { x: 140, y: 280 }, { label: "B0" });
    placeComponent(binding, "C-LED", { x: 640, y: 160 }, { label: "G1" });
    placeComponent(binding, "C-LED", { x: 640, y: 280 }, { label: "G0" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Bin→Gray — G1=B1, G0=B1⊕B0 for safe async pointers · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "byte-we") {
    placeComponent(binding, "C-INPUT", { x: 140, y: 180 }, { label: "WE" });
    placeComponent(binding, "C-INPUT", { x: 140, y: 280 }, { label: "SEL" });
    placeComponent(binding, "C-LED", { x: 640, y: 220 }, { label: "WEout" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Byte WE — WEout=WE∧SEL qualifies store to one lane · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "aoi21") {
    placeComponent(binding, "C-INPUT", { x: 100, y: 140 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 220 }, { label: "B" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 300 }, { label: "C" });
    placeComponent(binding, "C-LED", { x: 680, y: 210 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("AOI21 — Y=¬(A∨(B∧C)) complex CMOS gate · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-NAND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "cmos-nor") {
    placeComponent(binding, "C-INPUT", { x: 200, y: 200 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 200, y: 280 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 560, y: 238 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "CMOS NOR — place NOR (parallel nMOS, series pMOS story) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-NOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "push-pull") {
    placeComponent(binding, "C-INPUT", { x: 160, y: 240 }, { label: "A" });
    placeComponent(binding, "C-LED", { x: 640, y: 240 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Push-pull buffer — two NOTs so Y=A with restored levels · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-NOT");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "lfsr3") {
    placeComponent(binding, "C-INPUT", { x: 100, y: 300 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 640, y: 140 }, { label: "Q2" });
    placeComponent(binding, "C-LED", { x: 640, y: 240 }, { label: "Q1" });
    placeComponent(binding, "C-LED", { x: 640, y: 340 }, { label: "Q0" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "LFSR3 — taps Q1⊕Q0 into DIN, shift on CLK (never all-zero lock) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-REGISTER");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "slt-bit") {
    placeComponent(binding, "C-INPUT", { x: 140, y: 180 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 140, y: 280 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 220 }, { label: "LT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "SLT bit — LT=1 when A<B unsigned ( ¬A ∧ B ) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "cdc-pulse") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 180 }, { label: "P_A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 300 }, { label: "CLK_B" });
    placeComponent(binding, "C-LED", { x: 680, y: 220 }, { label: "P_B" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "CDC pulse — stretch/sync: toggle toggle-flop in A, XOR edge in B · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-REGISTER");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pwm2") {
    placeComponent(binding, "C-INPUT", { x: 100, y: 160 }, { label: "D1" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 240 }, { label: "D0" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 340 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 700, y: 240 }, { label: "PWM" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "PWM2 — counter vs duty D1D0, PWM high while count < duty · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-REGISTER");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "od-and") {
    placeComponent(binding, "C-INPUT", { x: 140, y: 180 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 140, y: 280 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 220 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Open-drain AND — wired-AND story: Y low only if A and B allow · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "sign-ext") {
    placeComponent(binding, "C-INPUT", { x: 160, y: 240 }, { label: "S" });
    placeComponent(binding, "C-LED", { x: 640, y: 160 }, { label: "E1" });
    placeComponent(binding, "C-LED", { x: 640, y: 300 }, { label: "E0" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Sign extend — replicate sign S into E1E0 (both = S) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-NOT");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "rca2") {
    placeComponent(binding, "C-INPUT", { x: 80, y: 120 }, { label: "A0" });
    placeComponent(binding, "C-INPUT", { x: 80, y: 200 }, { label: "B0" });
    placeComponent(binding, "C-INPUT", { x: 80, y: 280 }, { label: "A1" });
    placeComponent(binding, "C-INPUT", { x: 80, y: 360 }, { label: "B1" });
    placeComponent(binding, "C-LED", { x: 720, y: 140 }, { label: "S0" });
    placeComponent(binding, "C-LED", { x: 720, y: 240 }, { label: "S1" });
    placeComponent(binding, "C-LED", { x: 720, y: 340 }, { label: "Cout" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "RCA2 — chain two full-adders: ripple Cout0 into Cin1 · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "rr-arb") {
    placeComponent(binding, "C-INPUT", { x: 100, y: 160 }, { label: "R0" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 240 }, { label: "R1" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 340 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 700, y: 160 }, { label: "G0" });
    placeComponent(binding, "C-LED", { x: 700, y: 280 }, { label: "G1" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "RR arbiter — last-grant state flips priority fairly on CLK · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-REGISTER");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "hazard-or") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "RAW" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 240 }, { label: "WAW" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 320 }, { label: "WAR" });
    placeComponent(binding, "C-LED", { x: 660, y: 230 }, { label: "HZ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Hazard OR — HZ = RAW ∨ WAW ∨ WAR pipeline stall request · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "edge-both") {
    placeComponent(binding, "C-INPUT", { x: 140, y: 180 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 140, y: 300 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 680, y: 220 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Both edges — Y pulses on rise or fall: A XOR prev(A) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-REGISTER");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "moore-out") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "S1" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "S0" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "OUT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Moore decode — OUT from state only (e.g. OUT=S1∧¬S0) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "xnor") {
    placeComponent(binding, "C-INPUT", { x: 200, y: 200 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 200, y: 280 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 560, y: 238 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "XNOR lab — place XNOR, wire A/B → LED Y (equality) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-XNOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "parity-even") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 240 }, { label: "B" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 320 }, { label: "C" });
    placeComponent(binding, "C-LED", { x: 640, y: 220 }, { label: "P" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Even parity — P=¬(A⊕B⊕C) so even ones light · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-XNOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mealy-out") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "S" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "X" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "Z" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Mealy out — Z from state and input (e.g. Z=S∧X) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "onehot-ok") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 140 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 220 }, { label: "B" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 300 }, { label: "C" });
    placeComponent(binding, "C-LED", { x: 660, y: 210 }, { label: "OK" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "One-hot OK — exactly one of A/B/C high (mutex legal) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "gray-inc") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 180 }, { label: "G1" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 280 }, { label: "G0" });
    placeComponent(binding, "C-LED", { x: 660, y: 160 }, { label: "N1" });
    placeComponent(binding, "C-LED", { x: 660, y: 280 }, { label: "N0" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Gray +1 — next Gray code from G1G0 (one-bit change) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "byp-mux") {
    placeComponent(binding, "C-INPUT", { x: 100, y: 140 }, { label: "RF" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 220 }, { label: "EX" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 300 }, { label: "FWD" });
    placeComponent(binding, "C-LED", { x: 660, y: 210 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Bypass mux — Y=EX when FWD else RF (forwarded operand) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-MUX2");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "gp-bit") {
    placeComponent(binding, "C-INPUT", { x: 140, y: 180 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 140, y: 280 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 160 }, { label: "G" });
    placeComponent(binding, "C-LED", { x: 640, y: 280 }, { label: "P" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "CLA GP — G=A∧B generate, P=A⊕B propagate · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "tag-valid") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "V" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "HIT" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Tag+valid — HIT=EQ∧V (line must be valid) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "dirty-bit") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "WE" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 240 }, { label: "HIT" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 320 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 660, y: 220 }, { label: "D" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Dirty bit — set D on store hit (WE∧HIT), holds until replace · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-REGISTER");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "wbuf-fire") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "FULL" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "ST" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "STALL" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Write buffer — STALL=ST∧FULL when buffer can't take store · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "stack-ptr") {
    placeComponent(binding, "C-INPUT", { x: 100, y: 140 }, { label: "SP0" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 220 }, { label: "SP1" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 300 }, { label: "PUSH" });
    placeComponent(binding, "C-LED", { x: 680, y: 160 }, { label: "N0" });
    placeComponent(binding, "C-LED", { x: 680, y: 280 }, { label: "N1" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Stack ptr — PUSH? SP-1 : SP+1 (2-bit wrap toy) · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-MUX2");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "branch-eq") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "EQ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "BEQ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "TAKE" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("Branch EQ — TAKE=BEQ∧EQ redirects PC · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "mux41") {
    placeComponent(binding, "C-INPUT", { x: 80, y: 100 }, { label: "D0" });
    placeComponent(binding, "C-INPUT", { x: 80, y: 180 }, { label: "D1" });
    placeComponent(binding, "C-INPUT", { x: 80, y: 260 }, { label: "D2" });
    placeComponent(binding, "C-INPUT", { x: 80, y: 340 }, { label: "D3" });
    placeComponent(binding, "C-INPUT", { x: 80, y: 420 }, { label: "S1" });
    placeComponent(binding, "C-INPUT", { x: 80, y: 500 }, { label: "S0" });
    placeComponent(binding, "C-LED", { x: 720, y: 280 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "MUX4 — tree of 2:1 muxes selects D0..D3 by S1S0 · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-MUX2");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "comp2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 140 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 240 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 140 }, { label: "GT" });
    placeComponent(binding, "C-LED", { x: 640, y: 260 }, { label: "EQ" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("Comparator — GT=A∧¬B, EQ=¬(A⊕B) · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "nor3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 240 }, { label: "B" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 320 }, { label: "C" });
    placeComponent(binding, "C-LED", { x: 640, y: 220 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(coachToastCopy("NOR3 — Y=¬(A∨B∨C) wide gate · Living Device", configuredLocale()));
    host.armPlaceType?.("C-NOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "pop2") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "B" });
    placeComponent(binding, "C-LED", { x: 640, y: 140 }, { label: "S0" });
    placeComponent(binding, "C-LED", { x: 640, y: 280 }, { label: "S1" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("Popcount2 — S1S0 = A+B as 2-bit sum · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-XOR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "skid") {
    placeComponent(binding, "C-INPUT", { x: 100, y: 140 }, { label: "V_I" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 220 }, { label: "R_O" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 300 }, { label: "FULL" });
    placeComponent(binding, "C-LED", { x: 660, y: 140 }, { label: "R_I" });
    placeComponent(binding, "C-LED", { x: 660, y: 280 }, { label: "V_O" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Skid buffer — accept when !FULL; present when FULL∨V_I · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-OR");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "credit") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "NZ" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 260 }, { label: "REQ" });
    placeComponent(binding, "C-LED", { x: 640, y: 200 }, { label: "GO" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Credit go — GO=REQ∧NZ when credits remain · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "gray-sync") {
    placeComponent(binding, "C-INPUT", { x: 100, y: 140 }, { label: "G0" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 220 }, { label: "G1" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 300 }, { label: "CLK" });
    placeComponent(binding, "C-LED", { x: 660, y: 160 }, { label: "S0" });
    placeComponent(binding, "C-LED", { x: 660, y: 280 }, { label: "S1" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy(
        "Gray sync — 2-FF sample of Gray ptr bits · Living Device",
        configuredLocale(),
      ),
    );
    host.armPlaceType?.("C-REGISTER");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "prio3") {
    placeComponent(binding, "C-INPUT", { x: 100, y: 120 }, { label: "R0" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 220 }, { label: "R1" });
    placeComponent(binding, "C-INPUT", { x: 100, y: 320 }, { label: "R2" });
    placeComponent(binding, "C-LED", { x: 680, y: 120 }, { label: "G0" });
    placeComponent(binding, "C-LED", { x: 680, y: 220 }, { label: "G1" });
    placeComponent(binding, "C-LED", { x: 680, y: 320 }, { label: "G2" });
    setSeededEmpty(true);
    setStatus(
      coachToastCopy("Prio3 — G0=R0, G1=R1∧¬R0, G2=R2∧¬R0∧¬R1 · Living Device", configuredLocale()),
    );
    host.armPlaceType?.("C-AND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  if (kind === "nand3") {
    placeComponent(binding, "C-INPUT", { x: 120, y: 160 }, { label: "A" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 240 }, { label: "B" });
    placeComponent(binding, "C-INPUT", { x: 120, y: 320 }, { label: "C" });
    placeComponent(binding, "C-LED", { x: 640, y: 220 }, { label: "Y" });
    setSeededEmpty(true);
    setStatus(coachToastCopy("NAND3 — Y=¬(A∧B∧C) wide gate · Living Device", configuredLocale()));
    host.armPlaceType?.("C-NAND");
    queueMicrotask(() => fitCircuitToView());
    refresh();
    return;
  }

  setStatus(
    coachToastCopy(
      "Unknown starter seed: {kind} — blank board · Living Device",
      configuredLocale(),
    ).replace("{kind}", String(kind)),
  );
  setSeededEmpty(true);
  queueMicrotask(() => fitCircuitToView());
  refresh();
}
