import type { StarterSeedHost } from "./starterSeeds";
import { configuredLocale, uiText as t } from "../lib/i18n";

type StarterSeedRuntime = typeof import("./starterSeeds");

let runtimePromise: Promise<StarterSeedRuntime> | undefined;

/**
 * Start loading the generated starter-board catalog.
 *
 * ProjectPage calls this as soon as a seeded workspace is requested, in
 * parallel with the editor chunk. Blank/free-play workspaces never pay for it.
 */
export function preloadStarterSeedRuntime(): Promise<StarterSeedRuntime> {
  runtimePromise ??= import("./starterSeeds").catch((error: unknown) => {
    runtimePromise = undefined;
    throw error;
  });
  return runtimePromise;
}

/** Reset remains fire-and-forget so existing synchronous host ports stay small. */
export function resetStarterSeedGuard(): void {
  void preloadStarterSeedRuntime()
    .then((runtime) => runtime.resetStarterSeedGuard())
    .catch(() => {
      // A later seed request retries the import and reports its own failure.
    });
}

/** Apply a requested board seed without retaining the catalog in the editor core. */
export async function applyStarterSeed(host: StarterSeedHost, kind: string): Promise<void> {
  try {
    const runtime = await preloadStarterSeedRuntime();
    runtime.applyStarterSeed(host, kind);
  } catch {
    host.setStatus(t("status.seedApplyFailed", configuredLocale()));
  }
}

export type { StarterSeedHost } from "./starterSeeds";
