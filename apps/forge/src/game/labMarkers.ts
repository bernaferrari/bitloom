import type { Project } from "../model/types";

/**
 * Route markers belong to the original example snapshot. The first document
 * edit becomes a regular saved project, and Undo can restore the example.
 * Keep recognition independent of the code needed to build each machine.
 */
export const coreCounts = [2, 4, 8, 16, 32] as const;
export type CoreCount = (typeof coreCounts)[number];
export type StateCount = 5 | 10 | 20;
export const computerExamples = new WeakSet<Project>();
export const arrayExamples = new WeakMap<Project, CoreCount>();
export const designExamples = new WeakMap<Project, "design" | "hybrid">();
export const pipelineExamples = new WeakSet<Project>();
export const datapathExamples = new WeakSet<Project>();
export const mipsExamples = new WeakSet<Project>();
export const processors = new WeakSet<Project>();
export const junctionExamples = new WeakMap<Project, { count: StateCount; flat: boolean }>();
export const duoExamples = new WeakSet<Project>();
export const graphicsExamples = new WeakSet<Project>();
export const starExamples = new WeakSet<Project>();
export type RVExample = "riscv" | "rvdebug" | "rvstack";
export const rvExamples = new WeakMap<Project, RVExample | "rvgpu">();
