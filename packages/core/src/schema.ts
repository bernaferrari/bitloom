/** Root schema version for `circuit-project.json` and in-memory projects. */
export const PROJECT_SCHEMA_VERSION = 1 as const;

export type ProjectSchemaVersion = typeof PROJECT_SCHEMA_VERSION;

/** Supported roles for collaboration surfaces. */
export type Role = "viewer" | "editor" | "owner";

export const ROLES: readonly Role[] = ["viewer", "editor", "owner"] as const;

/** Four-state logic (simulator M2; typed here for shared contracts). */
export type LogicValue = "0" | "1" | "X" | "Z";

export const LOGIC_VALUES: readonly LogicValue[] = ["0", "1", "X", "Z"] as const;

export type Point = Readonly<{ x: number; y: number }>;

export type Rotation = 0 | 90 | 180 | 270;
