/* tslint:disable */
/* eslint-disable */
export const memory: WebAssembly.Memory;
export const __wbg_packedsimengine_free: (a: number, b: number) => void;
export const __wbg_packedtimedsimengine_free: (a: number, b: number) => void;
export const __wbg_simengine_free: (a: number, b: number) => void;
export const demoAndNetlistJson: () => [number, number];
export const evalGate: (
  a: number,
  b: number,
  c: number,
  d: number,
  e: number,
  f: number,
) => [number, number];
export const packedsimengine_fromNetlistJson: (a: number, b: number) => [number, number, number];
export const packedsimengine_setInputJson: (
  a: number,
  b: number,
  c: number,
  d: number,
  e: number,
) => [number, number];
export const packedsimengine_settleJson: (a: number) => [number, number, number, number];
export const packedtimedsimengine_fromNetlistJson: (
  a: number,
  b: number,
  c: bigint,
) => [number, number, number];
export const packedtimedsimengine_scheduleInputJson: (
  a: number,
  b: number,
  c: number,
  d: number,
  e: number,
  f: bigint,
) => [number, number];
export const packedtimedsimengine_settleTimedJson: (a: number) => [number, number, number, number];
export const simengine_explainNodeJson: (
  a: number,
  b: number,
  c: number,
) => [number, number, number, number];
export const simengine_fromDemoAnd: () => number;
export const simengine_fromDemoNot: () => number;
export const simengine_fromNetlistJson: (a: number, b: number) => [number, number, number];
export const simengine_getNode: (a: number, b: number, c: number) => [number, number];
export const simengine_new_empty: () => number;
export const simengine_setInput: (
  a: number,
  b: number,
  c: number,
  d: number,
  e: number,
) => [number, number];
export const simengine_settle: (a: number) => [number, number, number];
export const simengine_settleTimed: (a: number, b: bigint) => [number, number, number];
export const simengine_valuesJson: (a: number) => [number, number, number, number];
export const simulationCapabilitiesJson: () => [number, number];
export const simulationCapabilitiesV2Json: () => [number, number];
export const init: () => void;
export const __wbindgen_malloc: (a: number, b: number) => number;
export const __wbindgen_realloc: (a: number, b: number, c: number, d: number) => number;
export const __wbindgen_free: (a: number, b: number, c: number) => void;
export const __wbindgen_exn_store: (a: number) => void;
export const __externref_table_alloc: () => number;
export const __wbindgen_externrefs: WebAssembly.Table;
export const __externref_table_dealloc: (a: number) => void;
export const __wbindgen_start: () => void;
