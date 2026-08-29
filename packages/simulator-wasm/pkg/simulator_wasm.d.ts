/* tslint:disable */
/* eslint-disable */

export class PackedSimEngine {
  private constructor();
  free(): void;
  [Symbol.dispose](): void;
  static fromNetlistJson(json: string): PackedSimEngine;
  setInputJson(gate_id: string, value_json: string): void;
  settleJson(): string;
}

export class PackedTimedSimEngine {
  private constructor();
  free(): void;
  [Symbol.dispose](): void;
  static fromNetlistJson(json: string, default_delay_ps: bigint): PackedTimedSimEngine;
  scheduleInputJson(gate_id: string, value_json: string, time_ps: bigint): void;
  settleTimedJson(): string;
}

/**
 * Opaque engine handle for JS.
 */
export class SimEngine {
  free(): void;
  [Symbol.dispose](): void;
  /**
   * Causal why payload for a node, as JSON NodeExplanation.
   */
  explainNodeJson(node: string): string;
  static fromDemoAnd(): SimEngine;
  static fromDemoNot(): SimEngine;
  /**
   * Build engine from JSON netlist.
   */
  static fromNetlistJson(json: string): SimEngine;
  /**
   * Read node value as char string.
   */
  getNode(node: string): string;
  constructor();
  /**
   * Set input gate drive: value is '0'|'1'|'X'|'Z'
   */
  setInput(gate_id: string, value: string): void;
  /**
   * Settle delta cycles; returns JSON StepResult.
   */
  settle(): any;
  settleTimed(default_delay_ps: bigint): any;
  /**
   * All values as JSON object map.
   */
  valuesJson(): string;
}

/**
 * Helper: build AND netlist JSON for tests.
 */
export function demoAndNetlistJson(): string;

/**
 * Evaluate a single gate kind for pure JS unit tests without full engine.
 */
export function evalGate(kind: string, a: string, b: string): string;

export function init(): void;

export function simulationCapabilitiesJson(): string;

export function simulationCapabilitiesV2Json(): string;

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
  readonly memory: WebAssembly.Memory;
  readonly __wbg_packedsimengine_free: (a: number, b: number) => void;
  readonly __wbg_packedtimedsimengine_free: (a: number, b: number) => void;
  readonly __wbg_simengine_free: (a: number, b: number) => void;
  readonly demoAndNetlistJson: () => [number, number];
  readonly evalGate: (
    a: number,
    b: number,
    c: number,
    d: number,
    e: number,
    f: number,
  ) => [number, number];
  readonly packedsimengine_fromNetlistJson: (a: number, b: number) => [number, number, number];
  readonly packedsimengine_setInputJson: (
    a: number,
    b: number,
    c: number,
    d: number,
    e: number,
  ) => [number, number];
  readonly packedsimengine_settleJson: (a: number) => [number, number, number, number];
  readonly packedtimedsimengine_fromNetlistJson: (
    a: number,
    b: number,
    c: bigint,
  ) => [number, number, number];
  readonly packedtimedsimengine_scheduleInputJson: (
    a: number,
    b: number,
    c: number,
    d: number,
    e: number,
    f: bigint,
  ) => [number, number];
  readonly packedtimedsimengine_settleTimedJson: (a: number) => [number, number, number, number];
  readonly simengine_explainNodeJson: (
    a: number,
    b: number,
    c: number,
  ) => [number, number, number, number];
  readonly simengine_fromDemoAnd: () => number;
  readonly simengine_fromDemoNot: () => number;
  readonly simengine_fromNetlistJson: (a: number, b: number) => [number, number, number];
  readonly simengine_getNode: (a: number, b: number, c: number) => [number, number];
  readonly simengine_new_empty: () => number;
  readonly simengine_setInput: (
    a: number,
    b: number,
    c: number,
    d: number,
    e: number,
  ) => [number, number];
  readonly simengine_settle: (a: number) => [number, number, number];
  readonly simengine_settleTimed: (a: number, b: bigint) => [number, number, number];
  readonly simengine_valuesJson: (a: number) => [number, number, number, number];
  readonly simulationCapabilitiesJson: () => [number, number];
  readonly simulationCapabilitiesV2Json: () => [number, number];
  readonly init: () => void;
  readonly __wbindgen_malloc: (a: number, b: number) => number;
  readonly __wbindgen_realloc: (a: number, b: number, c: number, d: number) => number;
  readonly __wbindgen_free: (a: number, b: number, c: number) => void;
  readonly __wbindgen_exn_store: (a: number) => void;
  readonly __externref_table_alloc: () => number;
  readonly __wbindgen_externrefs: WebAssembly.Table;
  readonly __externref_table_dealloc: (a: number) => void;
  readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init(
  module_or_path?:
    { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>,
): Promise<InitOutput>;
